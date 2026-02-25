/**
 * Semaglutide Products API Routes
 * Endpoints for fetching Semaglutide formulations
 */

import { Hono } from "hono";
import type { APIResponse } from "../../types/index";
import {
  getAllSemaglutideProducts,
  getSemaglutideMetadata,
  type SemaglutideProductFilters,
} from "../services/semaglutideProductsService";

const router = new Hono();

/**
 * GET /api/products/semaglutide
 * Fetch all Semaglutide products with optional filters
 * Query params:
 *   - strength: Filter by specific strength (e.g., "0.5mg", "1mg")
 *   - manufacturer: Filter by manufacturer name (partial match)
 *   - storageRequirement: Filter by storage requirement (RoomTemp, Refrigerated, Frozen)
 *   - minPrice: Minimum unit price
 *   - maxPrice: Maximum unit price
 *   - status: Product status (active, inactive) - defaults to "active"
 */
router.get("/", (c) => {
  try {
    const { strength, manufacturer, storageRequirement, minPrice, maxPrice, status } =
      c.req.query();

    // Build filters object from query params
    const filters: SemaglutideProductFilters = {};

    if (strength) filters.strength = strength;
    if (manufacturer) filters.manufacturer = manufacturer;
    if (storageRequirement) {
      filters.storageRequirement = storageRequirement as any;
    }
    if (minPrice) filters.minPrice = parseFloat(minPrice);
    if (maxPrice) filters.maxPrice = parseFloat(maxPrice);
    if (status) filters.status = status as "active" | "inactive";

    const products = getAllSemaglutideProducts(filters);

    const response: APIResponse = {
      status: "success",
      data: products,
    };

    return c.json(response);
  } catch (error) {
    console.error("Error fetching Semaglutide products:", error);

    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to fetch Semaglutide products",
    };

    return c.json(response, 500);
  }
});

/**
 * GET /api/products/semaglutide/metadata
 * Fetch aggregated metadata for Semaglutide products
 * Returns:
 *   - Total product count
 *   - Price range (min, max, average)
 *   - Available strengths
 *   - Available manufacturers
 */
router.get("/metadata", (c) => {
  try {
    const metadata = getSemaglutideMetadata();

    const response: APIResponse = {
      status: "success",
      data: metadata,
    };

    return c.json(response);
  } catch (error) {
    console.error("Error fetching Semaglutide metadata:", error);

    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to fetch Semaglutide metadata",
    };

    return c.json(response, 500);
  }
});

export default router;
