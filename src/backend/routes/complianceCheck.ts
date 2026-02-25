/**
 * Compliance Check API Routes
 * Endpoints for regulatory compliance verification
 */

import { Hono } from "hono";
import { complianceService } from "../services/complianceService";
import type { APIResponse } from "../../types/index";

const complianceRouter = new Hono();

/**
 * POST /api/compliance/check-order
 * Check compliance for an order before submission
 */
complianceRouter.post("/check-order", async (c) => {
  try {
    const body = await c.req.json();
    const { customerId, orderItems } = body;

    // Validation
    if (!customerId || !orderItems || !Array.isArray(orderItems)) {
      return c.json<APIResponse>({
        status: "error",
        error: "Missing required fields: customerId and orderItems are required"
      }, 400);
    }

    if (orderItems.length === 0) {
      return c.json<APIResponse>({
        status: "error",
        error: "Order must contain at least one item"
      }, 400);
    }

    // Validate orderItems structure
    for (const item of orderItems) {
      if (!item.productId || typeof item.quantity !== "number" || item.quantity <= 0) {
        return c.json<APIResponse>({
          status: "error",
          error: "Each order item must have productId and positive quantity"
        }, 400);
      }
    }

    // Perform compliance check
    const result = await complianceService.checkOrderCompliance({
      customerId,
      orderItems
    });

    return c.json<APIResponse>({
      status: "success",
      data: result
    });

  } catch (error) {
    console.error("Compliance check error:", error);
    return c.json<APIResponse>({
      status: "error",
      error: error instanceof Error ? error.message : "Failed to check compliance"
    }, 500);
  }
});

/**
 * GET /api/compliance/product/:productId
 * Get regulatory information for a specific product
 */
complianceRouter.get("/product/:productId", async (c) => {
  try {
    const productId = c.req.param("productId");

    if (!productId) {
      return c.json<APIResponse>({
        status: "error",
        error: "Product ID is required"
      }, 400);
    }

    const info = await complianceService.getProductRegulatoryInfo(productId);

    return c.json<APIResponse>({
      status: "success",
      data: info
    });

  } catch (error) {
    console.error("Product regulatory info error:", error);

    if (error instanceof Error && error.message === "Product not found") {
      return c.json<APIResponse>({
        status: "error",
        error: "Product not found"
      }, 404);
    }

    return c.json<APIResponse>({
      status: "error",
      error: error instanceof Error ? error.message : "Failed to get product regulatory info"
    }, 500);
  }
});

/**
 * GET /api/compliance/regulations
 * Get general regulatory information and guidelines
 */
complianceRouter.get("/regulations", (c) => {
  const regulations = {
    semaglutide: {
      classification: "Prescription (Rx)",
      drugClass: "GLP-1 Receptor Agonist",
      storage: "Refrigerate at 2°C to 8°C (36°F to 46°F)",
      handling: [
        "Store in original carton to protect from light",
        "Do not freeze",
        "If refrigeration not available, may be stored at room temperature (up to 30°C/86°F) for up to 56 days",
        "Discard if frozen"
      ],
      prescribing: [
        "Requires valid prescriber authorization",
        "Patient monitoring required during titration",
        "Risk of thyroid C-cell tumors (black box warning)",
        "Contraindicated in patients with personal or family history of medullary thyroid carcinoma",
        "Start at low dose and escalate per protocol"
      ],
      distribution: [
        "DEA registration required for purchase",
        "Valid state pharmacy or medical license required",
        "Maintain records for 3 years minimum",
        "Report suspicious orders to state board"
      ]
    },
    controlledSubstances: {
      scheduleI: "No accepted medical use, highest abuse potential",
      scheduleII: "High abuse potential, severe dependence risk",
      scheduleIII: "Moderate to low abuse potential",
      scheduleIV: "Low abuse potential",
      scheduleV: "Lowest abuse potential"
    },
    prescriptionRequirements: [
      "Valid DEA number required",
      "Active state license verification",
      "Prescription must be written by authorized prescriber",
      "Electronic or written prescription required (varies by state)",
      "Maintain chain of custody documentation"
    ]
  };

  return c.json<APIResponse>({
    status: "success",
    data: regulations
  });
});

export default complianceRouter;
