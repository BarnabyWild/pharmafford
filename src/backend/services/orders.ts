/**
 * Orders service - business logic for order management
 * Handles order creation, validation, status updates, and inventory checks
 */

import { query, queryOne, execute, transaction } from "../db/init";
import {
  Order,
  OrderItem,
  OrderStatus,
  Customer,
} from "../../types";
import { randomUUID } from "crypto";

/**
 * Get all orders, optionally filtered by customer
 */
export function getOrders(customerId?: string): Order[] {
  let sql = `
    SELECT
      id, customerId, status, subtotal, tax, total,
      requiresApproval, createdAt, updatedAt, approvedAt
    FROM orders
  `;
  const params: any[] = [];

  if (customerId) {
    sql += " WHERE customerId = ?";
    params.push(customerId);
  }

  sql += " ORDER BY createdAt DESC";

  const orders = query<any>(sql, params);

  // Fetch line items for each order
  return orders.map((order) => ({
    ...order,
    createdAt: new Date(order.createdAt),
    updatedAt: new Date(order.updatedAt),
    approvedAt: order.approvedAt ? new Date(order.approvedAt) : undefined,
    requiresApproval: Boolean(order.requiresApproval),
    lineItems: getOrderItems(order.id),
  }));
}

/**
 * Get a single order by ID
 */
export function getOrder(id: string): Order {
  const order = queryOne<any>(
    `
    SELECT
      id, customerId, status, subtotal, tax, total,
      requiresApproval, createdAt, updatedAt, approvedAt
    FROM orders
    WHERE id = ?
  `,
    [id]
  );

  if (!order) {
    throw new Error(`Order ${id} not found`);
  }

  return {
    ...order,
    createdAt: new Date(order.createdAt),
    updatedAt: new Date(order.updatedAt),
    approvedAt: order.approvedAt ? new Date(order.approvedAt) : undefined,
    requiresApproval: Boolean(order.requiresApproval),
    lineItems: getOrderItems(order.id),
  };
}

/**
 * Get line items for an order
 */
function getOrderItems(orderId: string): OrderItem[] {
  const items = query<any>(
    `
    SELECT
      id, orderId, productId, quantity, lotNumber,
      expirationDate, unitPrice, lineTotal
    FROM orderItems
    WHERE orderId = ?
    ORDER BY id
  `,
    [orderId]
  );

  return items.map((item) => ({
    ...item,
    expirationDate: new Date(item.expirationDate),
  }));
}

/**
 * Validate that sufficient inventory exists for order line items
 */
export function validateOrderInventory(
  lineItems: OrderItem[]
): { valid: boolean; errors?: string[] } {
  const errors: string[] = [];

  for (const item of lineItems) {
    // Get available inventory for this product and lot
    const inventory = queryOne<{ quantity: number }>(
      `
      SELECT quantity
      FROM inventory
      WHERE productId = ? AND lotNumber = ?
    `,
      [item.productId, item.lotNumber]
    );

    if (!inventory) {
      errors.push(
        `No inventory found for product ${item.productId}, lot ${item.lotNumber}`
      );
      continue;
    }

    if (inventory.quantity < item.quantity) {
      errors.push(
        `Insufficient inventory for product ${item.productId}, lot ${item.lotNumber}. Available: ${inventory.quantity}, Requested: ${item.quantity}`
      );
    }
  }

  return errors.length > 0
    ? { valid: false, errors }
    : { valid: true };
}

/**
 * Create a new order
 * - Validates inventory sufficiency
 * - Auto-calculates subtotal, tax (10%), and total
 * - Sets requiresApproval if any item has controlled schedule
 */
export function createOrder(
  customerId: string,
  lineItems: Omit<OrderItem, "id" | "orderId" | "lineTotal">[]
): Order {
  // Validate customer exists
  const customer = queryOne<Customer>(
    "SELECT * FROM customers WHERE id = ?",
    [customerId]
  );

  if (!customer) {
    throw new Error(`Customer ${customerId} not found`);
  }

  // Create temporary line items with IDs for validation
  const tempLineItems: OrderItem[] = lineItems.map((item) => ({
    ...item,
    id: randomUUID(),
    orderId: "", // Will be set after order creation
    lineTotal: item.unitPrice * item.quantity,
  }));

  // Validate inventory
  const inventoryValidation = validateOrderInventory(tempLineItems);
  if (!inventoryValidation.valid) {
    throw new Error(
      `Inventory validation failed: ${inventoryValidation.errors?.join(", ")}`
    );
  }

  // Calculate order totals
  const subtotal = tempLineItems.reduce(
    (sum, item) => sum + item.lineTotal,
    0
  );
  const tax = subtotal * 0.1; // 10% tax
  const total = subtotal + tax;

  // Check if any items are controlled substances
  const productIds = tempLineItems.map((item) => item.productId);
  const placeholders = productIds.map(() => "?").join(",");
  const controlledProducts = query<{ controlledSchedule: string }>(
    `
    SELECT controlledSchedule
    FROM products
    WHERE id IN (${placeholders}) AND controlledSchedule != 'None'
  `,
    productIds
  );

  const requiresApproval = controlledProducts.length > 0;

  // Create order and items in a transaction
  return transaction(() => {
    const orderId = randomUUID();
    const now = new Date().toISOString();

    // Insert order
    execute(
      `
      INSERT INTO orders (
        id, customerId, status, subtotal, tax, total,
        requiresApproval, createdAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
      [
        orderId,
        customerId,
        OrderStatus.Draft,
        subtotal,
        tax,
        total,
        requiresApproval ? 1 : 0,
        now,
        now,
      ]
    );

    // Insert line items and update inventory
    for (const item of tempLineItems) {
      const itemId = randomUUID();
      execute(
        `
        INSERT INTO orderItems (
          id, orderId, productId, quantity, lotNumber,
          expirationDate, unitPrice, lineTotal
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
        [
          itemId,
          orderId,
          item.productId,
          item.quantity,
          item.lotNumber,
          item.expirationDate.toISOString(),
          item.unitPrice,
          item.lineTotal,
        ]
      );

      // Deduct from inventory
      execute(
        `
        UPDATE inventory
        SET quantity = quantity - ?, updatedAt = ?
        WHERE productId = ? AND lotNumber = ?
      `,
        [item.quantity, now, item.productId, item.lotNumber]
      );
    }

    // Return the created order
    return getOrder(orderId);
  });
}

/**
 * Update order status
 * - Validates DEA number for controlled substance orders being approved
 */
export function updateOrderStatus(
  id: string,
  newStatus: OrderStatus
): Order {
  const order = getOrder(id);

  // If approving an order with controlled substances, validate DEA number
  if (newStatus === OrderStatus.Approved && order.requiresApproval) {
    const customer = queryOne<Customer>(
      "SELECT * FROM customers WHERE id = ?",
      [order.customerId]
    );

    if (!customer) {
      throw new Error(`Customer ${order.customerId} not found`);
    }

    // Validate DEA number format (2 letters + 7 digits)
    const deaPattern = /^[A-Z]{2}\d{7}$/;
    if (!customer.deaNumber || !deaPattern.test(customer.deaNumber)) {
      throw new Error(
        `Customer ${customer.name} does not have a valid DEA number. Cannot approve order with controlled substances.`
      );
    }
  }

  const now = new Date().toISOString();
  const approvedAt =
    newStatus === OrderStatus.Approved ? now : order.approvedAt?.toISOString();

  execute(
    `
    UPDATE orders
    SET status = ?, updatedAt = ?, approvedAt = ?
    WHERE id = ?
  `,
    [newStatus, now, approvedAt, id]
  );

  return getOrder(id);
}
