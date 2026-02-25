/**
 * Inventory service: business logic for stock management
 */

import { query, queryOne, execute, transaction } from "../db/init";
import { InventoryItem, OrderItem } from "../../types";
import { randomUUID } from "crypto";

/**
 * Get all inventory items
 */
export function getInventory(): InventoryItem[] {
  const items = query<any>(
    `SELECT * FROM inventory ORDER BY expirationDate ASC`
  );

  return items.map((item) => ({
    ...item,
    expirationDate: new Date(item.expirationDate),
    createdAt: new Date(item.createdAt),
    updatedAt: new Date(item.updatedAt),
  }));
}

/**
 * Get inventory items for a specific product
 */
export function getInventoryForProduct(productId: string): InventoryItem[] {
  const items = query<any>(
    `SELECT * FROM inventory WHERE productId = ? ORDER BY expirationDate ASC`,
    [productId]
  );

  return items.map((item) => ({
    ...item,
    expirationDate: new Date(item.expirationDate),
    createdAt: new Date(item.createdAt),
    updatedAt: new Date(item.updatedAt),
  }));
}

/**
 * Get low stock alerts (items where quantity < reorderPoint)
 */
export function getLowStockAlerts(threshold?: number): InventoryItem[] {
  let sql: string;
  let params: any[];

  if (threshold !== undefined) {
    sql = `SELECT * FROM inventory WHERE quantity < ? ORDER BY quantity ASC`;
    params = [threshold];
  } else {
    sql = `SELECT * FROM inventory WHERE quantity < reorderPoint ORDER BY quantity ASC`;
    params = [];
  }

  const items = query<any>(sql, params);

  return items.map((item) => ({
    ...item,
    expirationDate: new Date(item.expirationDate),
    createdAt: new Date(item.createdAt),
    updatedAt: new Date(item.updatedAt),
  }));
}

/**
 * Get inventory items expiring within N days
 */
export function getExpiringInventory(daysUntilExpiration: number = 90): InventoryItem[] {
  const today = new Date();
  const expirationThreshold = new Date(today);
  expirationThreshold.setDate(today.getDate() + daysUntilExpiration);

  const items = query<any>(
    `SELECT * FROM inventory
     WHERE expirationDate <= ?
     ORDER BY expirationDate ASC`,
    [expirationThreshold.toISOString().split('T')[0]]
  );

  return items.map((item) => ({
    ...item,
    expirationDate: new Date(item.expirationDate),
    createdAt: new Date(item.createdAt),
    updatedAt: new Date(item.updatedAt),
  }));
}

/**
 * Update inventory quantities after order approval
 * Decrements quantities based on order line items
 */
export function updateInventoryAfterOrder(lineItems: OrderItem[]): void {
  transaction(() => {
    for (const item of lineItems) {
      // Find inventory item by productId and lotNumber
      const inventoryItem = queryOne<any>(
        `SELECT * FROM inventory WHERE productId = ? AND lotNumber = ?`,
        [item.productId, item.lotNumber]
      );

      if (!inventoryItem) {
        throw new Error(
          `Inventory item not found for product ${item.productId}, lot ${item.lotNumber}`
        );
      }

      if (inventoryItem.quantity < item.quantity) {
        throw new Error(
          `Insufficient inventory for product ${item.productId}, lot ${item.lotNumber}. Available: ${inventoryItem.quantity}, Required: ${item.quantity}`
        );
      }

      // Decrement quantity
      execute(
        `UPDATE inventory
         SET quantity = quantity - ?,
             updatedAt = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [item.quantity, inventoryItem.id]
      );
    }
  });
}

/**
 * Add new inventory (or update existing if same productId + lotNumber)
 */
export function addInventory(
  productId: string,
  quantity: number,
  lotNumber: string,
  expirationDate: Date
): InventoryItem {
  // Check if inventory item already exists for this product + lot combination
  const existing = queryOne<any>(
    `SELECT * FROM inventory WHERE productId = ? AND lotNumber = ?`,
    [productId, lotNumber]
  );

  if (existing) {
    // Update existing inventory
    execute(
      `UPDATE inventory
       SET quantity = quantity + ?,
           expirationDate = ?,
           updatedAt = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [quantity, expirationDate.toISOString().split('T')[0], existing.id]
    );

    const updated = queryOne<any>(
      `SELECT * FROM inventory WHERE id = ?`,
      [existing.id]
    );

    return {
      ...updated!,
      expirationDate: new Date(updated!.expirationDate),
      createdAt: new Date(updated!.createdAt),
      updatedAt: new Date(updated!.updatedAt),
    };
  } else {
    // Create new inventory item
    const id = randomUUID();
    execute(
      `INSERT INTO inventory (id, productId, quantity, lotNumber, expirationDate, reorderPoint)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id, productId, quantity, lotNumber, expirationDate.toISOString().split('T')[0], 0]
    );

    const created = queryOne<any>(
      `SELECT * FROM inventory WHERE id = ?`,
      [id]
    );

    return {
      ...created!,
      expirationDate: new Date(created!.expirationDate),
      createdAt: new Date(created!.createdAt),
      updatedAt: new Date(created!.updatedAt),
    };
  }
}
