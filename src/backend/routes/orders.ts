/**
 * Orders routes - HTTP endpoints for order management
 * Handles order listing, creation, retrieval, and status updates
 */

import { Hono } from "hono";
import {
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
} from "../services/orders";
import { APIResponse, OrderStatus } from "../../types";

const orders = new Hono();

/**
 * GET /orders
 * List all orders, optionally filtered by customerId query parameter
 */
orders.get("/", (c) => {
  try {
    const customerId = c.req.query("customerId");
    const ordersList = getOrders(customerId);

    const response: APIResponse = {
      status: "success",
      data: ordersList,
    };
    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to fetch orders",
    };
    return c.json(response, 500);
  }
});

/**
 * GET /orders/:id
 * Get a single order by ID
 */
orders.get("/:id", (c) => {
  try {
    const id = c.req.param("id");
    const order = getOrder(id);

    const response: APIResponse = {
      status: "success",
      data: order,
    };
    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to fetch order",
    };
    return c.json(response, 404);
  }
});

/**
 * POST /orders
 * Create a new order
 * Body: { customerId: string, lineItems: OrderItem[] }
 */
orders.post("/", async (c) => {
  try {
    const body = await c.req.json();
    const { customerId, lineItems } = body;

    if (!customerId || !lineItems || !Array.isArray(lineItems)) {
      const response: APIResponse = {
        status: "error",
        error: "Invalid request body. Required: customerId, lineItems[]",
      };
      return c.json(response, 400);
    }

    // Validate line items structure
    for (const item of lineItems) {
      if (
        !item.productId ||
        !item.quantity ||
        !item.lotNumber ||
        !item.expirationDate ||
        !item.unitPrice
      ) {
        const response: APIResponse = {
          status: "error",
          error:
            "Invalid line item. Required: productId, quantity, lotNumber, expirationDate, unitPrice",
        };
        return c.json(response, 400);
      }
    }

    // Convert expirationDate strings to Date objects
    const processedLineItems = lineItems.map((item: any) => ({
      ...item,
      expirationDate: new Date(item.expirationDate),
    }));

    const order = createOrder(customerId, processedLineItems);

    const response: APIResponse = {
      status: "success",
      data: order,
    };
    return c.json(response, 201);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to create order",
    };
    return c.json(response, 500);
  }
});

/**
 * PATCH /orders/:id/status
 * Update order status
 * Body: { status: OrderStatus }
 */
orders.patch("/:id/status", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const { status } = body;

    if (!status) {
      const response: APIResponse = {
        status: "error",
        error: "Invalid request body. Required: status",
      };
      return c.json(response, 400);
    }

    // Validate status is a valid OrderStatus enum value
    if (!Object.values(OrderStatus).includes(status)) {
      const response: APIResponse = {
        status: "error",
        error: `Invalid status. Must be one of: ${Object.values(OrderStatus).join(", ")}`,
      };
      return c.json(response, 400);
    }

    const order = updateOrderStatus(id, status as OrderStatus);

    const response: APIResponse = {
      status: "success",
      data: order,
    };
    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error:
        error instanceof Error ? error.message : "Failed to update order status",
    };
    return c.json(response, 500);
  }
});

export default orders;
