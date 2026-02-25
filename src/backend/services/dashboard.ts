/**
 * Dashboard metrics service
 * Provides aggregated metrics for dashboard display
 */

import { query, queryOne } from "../db/init";
import type { DashboardMetrics } from "../../types";

/**
 * Get comprehensive dashboard metrics
 * Includes revenue, pending approvals, inventory alerts
 */
export function getDashboardMetrics(): DashboardMetrics {
  // Get current date components
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1; // 1-12

  // Calculate MTD revenue: sum of order totals where createdAt is current month
  const mtdResult = queryOne<{ revenue: number }>(
    `SELECT COALESCE(SUM(total), 0) as revenue
     FROM orders
     WHERE strftime('%Y', createdAt) = ?
     AND strftime('%m', createdAt) = ?`,
    [currentYear.toString(), currentMonth.toString().padStart(2, '0')]
  );
  const totalRevenueMTD = mtdResult?.revenue || 0;

  // Calculate YTD revenue: sum where year is current year
  const ytdResult = queryOne<{ revenue: number }>(
    `SELECT COALESCE(SUM(total), 0) as revenue
     FROM orders
     WHERE strftime('%Y', createdAt) = ?`,
    [currentYear.toString()]
  );
  const totalRevenueYTD = ytdResult?.revenue || 0;

  // Count pending approvals: status is Submitted and requiresApproval is true
  const approvalsResult = queryOne<{ count: number }>(
    `SELECT COUNT(*) as count
     FROM orders
     WHERE status = 'Submitted'
     AND requiresApproval = 1`
  );
  const pendingApprovals = approvalsResult?.count || 0;

  // Count low stock alerts: inventory items below reorderPoint
  const lowStockResult = queryOne<{ count: number }>(
    `SELECT COUNT(*) as count
     FROM inventory
     WHERE quantity < reorderPoint`
  );
  const lowStockAlerts = lowStockResult?.count || 0;

  // Count expiring inventory: expires within 90 days
  const expiringDate = new Date();
  expiringDate.setDate(expiringDate.getDate() + 90);
  const expiringResult = queryOne<{ count: number }>(
    `SELECT COUNT(*) as count
     FROM inventory
     WHERE date(expirationDate) <= date(?)`,
    [expiringDate.toISOString().split('T')[0]]
  );
  const expiringInventoryCount = expiringResult?.count || 0;

  // Get revenue by month and top customers using separate functions
  const revenueByMonth = getRevenueByMonth();
  const topCustomers = getTopCustomers();

  return {
    totalRevenueMTD,
    totalRevenueYTD,
    pendingApprovals,
    lowStockAlerts,
    expiringInventoryCount,
    revenueByMonth,
    topCustomers,
  };
}

/**
 * Get revenue aggregated by month for the last 12 months
 * Returns array of {month, revenue} sorted chronologically
 */
export function getRevenueByMonth(): Array<{ month: string; revenue: number }> {
  const results = query<{ month: string; revenue: number }>(
    `SELECT
      strftime('%Y-%m', createdAt) as month,
      COALESCE(SUM(total), 0) as revenue
     FROM orders
     WHERE createdAt >= date('now', '-12 months')
     GROUP BY strftime('%Y-%m', createdAt)
     ORDER BY month ASC`
  );

  return results;
}

/**
 * Get top customers by revenue
 * Returns array of {id, name, revenue} sorted by revenue descending
 */
export function getTopCustomers(
  limit: number = 10
): Array<{ id: string; name: string; revenue: number }> {
  const results = query<{ id: string; name: string; revenue: number }>(
    `SELECT
      c.id,
      c.name,
      COALESCE(SUM(o.total), 0) as revenue
     FROM customers c
     LEFT JOIN orders o ON c.id = o.customerId
     GROUP BY c.id, c.name
     ORDER BY revenue DESC
     LIMIT ?`,
    [limit]
  );

  return results;
}
