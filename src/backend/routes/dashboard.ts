/**
 * Dashboard routes
 * Provides API endpoints for dashboard metrics and analytics
 */

import { Hono } from "hono";
import {
  getDashboardMetrics,
  getRevenueByMonth,
  getTopCustomers,
} from "../services/dashboard";
import type { APIResponse, DashboardMetrics } from "../../types";

const dashboard = new Hono();

/**
 * GET /metrics
 * Returns comprehensive dashboard metrics
 */
dashboard.get("/metrics", (c) => {
  try {
    const metrics = getDashboardMetrics();
    const response: APIResponse<DashboardMetrics> = {
      status: "success",
      data: metrics,
    };
    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to fetch metrics",
    };
    return c.json(response, 500);
  }
});

/**
 * GET /revenue-by-month
 * Returns revenue aggregated by month for the last 12 months
 */
dashboard.get("/revenue-by-month", (c) => {
  try {
    const revenueData = getRevenueByMonth();
    const response: APIResponse<Array<{ month: string; revenue: number }>> = {
      status: "success",
      data: revenueData,
    };
    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error:
        error instanceof Error ? error.message : "Failed to fetch revenue data",
    };
    return c.json(response, 500);
  }
});

/**
 * GET /top-customers
 * Returns top customers by revenue
 * Query params:
 *   - limit: number of customers to return (default: 10)
 */
dashboard.get("/top-customers", (c) => {
  try {
    const limitParam = c.req.query("limit");
    const limit = limitParam ? parseInt(limitParam, 10) : 10;

    const customers = getTopCustomers(limit);
    const response: APIResponse<
      Array<{ id: string; name: string; revenue: number }>
    > = {
      status: "success",
      data: customers,
    };
    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error:
        error instanceof Error
          ? error.message
          : "Failed to fetch top customers",
    };
    return c.json(response, 500);
  }
});

export default dashboard;
