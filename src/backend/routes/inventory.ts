/**
 * Inventory routes: REST API endpoints for inventory management
 */

import { Hono } from "hono";
import { APIResponse, InventoryItem } from "../../types";
import {
  getInventory,
  getInventoryForProduct,
  getLowStockAlerts,
  getExpiringInventory,
  addInventory,
} from "../services/inventory";
import { execute } from "../db/init";

const inventory = new Hono();

/**
 * GET /inventory - Get all inventory or filter by productId
 */
inventory.get("/", (c) => {
  try {
    const productId = c.req.query("productId");

    let items: InventoryItem[];
    if (productId) {
      items = getInventoryForProduct(productId);
    } else {
      items = getInventory();
    }

    const response: APIResponse<InventoryItem[]> = {
      status: "success",
      data: items,
    };
    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to fetch inventory",
    };
    return c.json(response, 500);
  }
});

/**
 * GET /inventory/alerts/low-stock - Get low stock alerts
 */
inventory.get("/alerts/low-stock", (c) => {
  try {
    const threshold = c.req.query("threshold");
    const thresholdNum = threshold ? parseInt(threshold, 10) : undefined;

    const items = getLowStockAlerts(thresholdNum);

    const response: APIResponse<InventoryItem[]> = {
      status: "success",
      data: items,
    };
    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to fetch low stock alerts",
    };
    return c.json(response, 500);
  }
});

/**
 * GET /inventory/alerts/expiring - Get expiring inventory
 */
inventory.get("/alerts/expiring", (c) => {
  try {
    const daysParam = c.req.query("daysUntilExpiration");
    const daysUntilExpiration = daysParam ? parseInt(daysParam, 10) : 90;

    const items = getExpiringInventory(daysUntilExpiration);

    const response: APIResponse<InventoryItem[]> = {
      status: "success",
      data: items,
    };
    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to fetch expiring inventory",
    };
    return c.json(response, 500);
  }
});

/**
 * POST /inventory - Add new inventory
 */
inventory.post("/", async (c) => {
  try {
    const body = await c.req.json();
    const { productId, quantity, lotNumber, expirationDate } = body;

    // Validate required fields
    if (!productId || !quantity || !lotNumber || !expirationDate) {
      const response: APIResponse = {
        status: "error",
        error: "Missing required fields: productId, quantity, lotNumber, expirationDate",
      };
      return c.json(response, 400);
    }

    const expDate = new Date(expirationDate);
    if (isNaN(expDate.getTime())) {
      const response: APIResponse = {
        status: "error",
        error: "Invalid expiration date format",
      };
      return c.json(response, 400);
    }

    const item = addInventory(productId, quantity, lotNumber, expDate);

    const response: APIResponse<InventoryItem> = {
      status: "success",
      data: item,
    };
    return c.json(response, 201);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to add inventory",
    };
    return c.json(response, 500);
  }
});

/**
 * PATCH /inventory/:id - Update inventory quantity or reorder point
 */
inventory.patch("/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const { quantity, reorderPoint } = body;

    // Validate at least one field is provided
    if (quantity === undefined && reorderPoint === undefined) {
      const response: APIResponse = {
        status: "error",
        error: "At least one field required: quantity or reorderPoint",
      };
      return c.json(response, 400);
    }

    // Build dynamic update query
    const updates: string[] = [];
    const params: any[] = [];

    if (quantity !== undefined) {
      updates.push("quantity = ?");
      params.push(quantity);
    }

    if (reorderPoint !== undefined) {
      updates.push("reorderPoint = ?");
      params.push(reorderPoint);
    }

    updates.push("updatedAt = CURRENT_TIMESTAMP");
    params.push(id);

    const sql = `UPDATE inventory SET ${updates.join(", ")} WHERE id = ?`;
    const changes = execute(sql, params);

    if (changes === 0) {
      const response: APIResponse = {
        status: "error",
        error: "Inventory item not found",
      };
      return c.json(response, 404);
    }

    const response: APIResponse = {
      status: "success",
      data: { message: "Inventory updated successfully" },
    };
    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to update inventory",
    };
    return c.json(response, 500);
  }
});

export default inventory;
