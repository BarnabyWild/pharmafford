/**
 * Semaglutide Inventory Routes
 * API endpoints for cold chain tracking and biologics inventory management
 */

import { Hono } from "hono";
import { APIResponse } from "../../types";
import {
  getSemaglutideInventory,
  getSemaglutideInventoryForProduct,
  getColdChainComplianceReport,
  getSemaglutideExpirationAlerts,
  getReorderRecommendations,
  checkSemaglutideAvailability,
  recordTemperatureCheck,
  SemaglutideInventoryItem,
} from "../services/semaglutideInventory";

const semaglutideInventory = new Hono();

/**
 * GET /semaglutide-inventory - Get all semaglutide inventory with cold chain data
 */
semaglutideInventory.get("/", (c) => {
  try {
    const productId = c.req.query("productId");

    let items: SemaglutideInventoryItem[];
    if (productId) {
      items = getSemaglutideInventoryForProduct(productId);
    } else {
      items = getSemaglutideInventory();
    }

    const response: APIResponse<SemaglutideInventoryItem[]> = {
      status: "success",
      data: items,
    };
    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to fetch semaglutide inventory",
    };
    return c.json(response, 500);
  }
});

/**
 * GET /semaglutide-inventory/cold-chain/compliance - Get cold chain compliance report
 */
semaglutideInventory.get("/cold-chain/compliance", (c) => {
  try {
    const report = getColdChainComplianceReport();

    const response: APIResponse<typeof report> = {
      status: "success",
      data: report,
    };
    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to fetch compliance report",
    };
    return c.json(response, 500);
  }
});

/**
 * GET /semaglutide-inventory/alerts/expiration - Get expiration alerts
 * Query param: daysThreshold (default 90) - days to look ahead for warnings
 */
semaglutideInventory.get("/alerts/expiration", (c) => {
  try {
    const daysParam = c.req.query("daysThreshold");
    const daysThreshold = daysParam ? parseInt(daysParam, 10) : 90;

    const alerts = getSemaglutideExpirationAlerts(daysThreshold);

    const response: APIResponse<typeof alerts> = {
      status: "success",
      data: alerts,
    };
    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to fetch expiration alerts",
    };
    return c.json(response, 500);
  }
});

/**
 * GET /semaglutide-inventory/reorder - Get reorder recommendations
 */
semaglutideInventory.get("/reorder", (c) => {
  try {
    const recommendations = getReorderRecommendations();

    const response: APIResponse<typeof recommendations> = {
      status: "success",
      data: recommendations,
    };
    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to fetch reorder recommendations",
    };
    return c.json(response, 500);
  }
});

/**
 * GET /semaglutide-inventory/availability/:productId - Check product availability
 */
semaglutideInventory.get("/availability/:productId", (c) => {
  try {
    const productId = c.req.param("productId");
    const availability = checkSemaglutideAvailability(productId);

    const response: APIResponse<typeof availability> = {
      status: "success",
      data: availability,
    };
    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to check availability",
    };
    return c.json(response, 500);
  }
});

/**
 * POST /semaglutide-inventory/cold-chain/temp-check - Record temperature check
 * Body: { inventoryId: string, temperature: number }
 */
semaglutideInventory.post("/cold-chain/temp-check", async (c) => {
  try {
    const body = await c.req.json();
    const { inventoryId, temperature } = body;

    if (!inventoryId || temperature === undefined) {
      const response: APIResponse = {
        status: "error",
        error: "Missing required fields: inventoryId, temperature",
      };
      return c.json(response, 400);
    }

    if (typeof temperature !== 'number') {
      const response: APIResponse = {
        status: "error",
        error: "Temperature must be a number",
      };
      return c.json(response, 400);
    }

    const record = recordTemperatureCheck(inventoryId, temperature);

    const response: APIResponse<typeof record> = {
      status: "success",
      data: record,
    };
    return c.json(response, 201);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to record temperature check",
    };
    return c.json(response, 500);
  }
});

export default semaglutideInventory;
