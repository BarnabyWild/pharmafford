/**
 * Semaglutide Products Service
 * Handles data retrieval for all Semaglutide formulations
 */

import { query } from "../db/init";
import type { Product, StorageRequirement } from "../../types/index";

export interface SemaglutideProductFilters {
  strength?: string;
  manufacturer?: string;
  storageRequirement?: StorageRequirement;
  minPrice?: number;
  maxPrice?: number;
  status?: "active" | "inactive";
}

/**
 * Fetch all Semaglutide products from the database
 * @param filters Optional filters to narrow down results
 * @returns Array of Product objects
 */
export function getAllSemaglutideProducts(
  filters?: SemaglutideProductFilters
): Product[] {
  let sql = `
    SELECT
      id,
      name,
      ndcCode,
      manufacturer,
      dosageForm,
      strength,
      unitPrice,
      wholesalePrice,
      controlledSchedule,
      storageRequirement,
      status,
      category,
      createdAt,
      updatedAt
    FROM products
    WHERE (name LIKE '%semaglutide%' OR name LIKE '%Semaglutide%')
      AND status = 'active'
  `;

  const params: any[] = [];

  // Apply filters if provided
  if (filters?.strength) {
    sql += " AND strength = ?";
    params.push(filters.strength);
  }

  if (filters?.manufacturer) {
    sql += " AND manufacturer LIKE ?";
    params.push(`%${filters.manufacturer}%`);
  }

  if (filters?.storageRequirement) {
    sql += " AND storageRequirement = ?";
    params.push(filters.storageRequirement);
  }

  if (filters?.minPrice !== undefined) {
    sql += " AND unitPrice >= ?";
    params.push(filters.minPrice);
  }

  if (filters?.maxPrice !== undefined) {
    sql += " AND unitPrice <= ?";
    params.push(filters.maxPrice);
  }

  if (filters?.status) {
    // Override the default active status filter
    sql = sql.replace("AND status = 'active'", `AND status = '${filters.status}'`);
  }

  sql += " ORDER BY strength ASC, manufacturer ASC";

  const results = query<any>(sql, params);

  // Transform database results to Product objects
  return results.map((row) => ({
    id: row.id,
    name: row.name,
    ndcCode: row.ndcCode,
    manufacturer: row.manufacturer,
    dosageForm: row.dosageForm,
    strength: row.strength,
    unitPrice: row.unitPrice,
    wholesalePrice: row.wholesalePrice,
    controlledSchedule: row.controlledSchedule,
    storageRequirement: row.storageRequirement,
    status: row.status,
    category: row.category,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  }));
}

/**
 * Get unique strengths available for Semaglutide products
 * Useful for filter dropdown options
 */
export function getSemaglutideStrengths(): string[] {
  const sql = `
    SELECT DISTINCT strength
    FROM products
    WHERE (name LIKE '%semaglutide%' OR name LIKE '%Semaglutide%')
      AND status = 'active'
    ORDER BY strength ASC
  `;

  const results = query<{ strength: string }>(sql);
  return results.map((row) => row.strength);
}

/**
 * Get unique manufacturers for Semaglutide products
 * Useful for filter dropdown options
 */
export function getSemaglutideManufacturers(): string[] {
  const sql = `
    SELECT DISTINCT manufacturer
    FROM products
    WHERE (name LIKE '%semaglutide%' OR name LIKE '%Semaglutide%')
      AND status = 'active'
    ORDER BY manufacturer ASC
  `;

  const results = query<{ manufacturer: string }>(sql);
  return results.map((row) => row.manufacturer);
}

/**
 * Get metadata for Semaglutide products (aggregated info)
 * Includes count, price range, available strengths
 */
export function getSemaglutideMetadata() {
  const countSql = `
    SELECT COUNT(*) as count
    FROM products
    WHERE (name LIKE '%semaglutide%' OR name LIKE '%Semaglutide%')
      AND status = 'active'
  `;

  const priceSql = `
    SELECT
      MIN(unitPrice) as minPrice,
      MAX(unitPrice) as maxPrice,
      AVG(unitPrice) as avgPrice
    FROM products
    WHERE (name LIKE '%semaglutide%' OR name LIKE '%Semaglutide%')
      AND status = 'active'
  `;

  const countResult = query<{ count: number }>(countSql);
  const priceResult = query<{ minPrice: number; maxPrice: number; avgPrice: number }>(priceSql);

  const strengths = getSemaglutideStrengths();
  const manufacturers = getSemaglutideManufacturers();

  return {
    totalProducts: countResult[0]?.count || 0,
    priceRange: {
      min: priceResult[0]?.minPrice || 0,
      max: priceResult[0]?.maxPrice || 0,
      average: priceResult[0]?.avgPrice || 0,
    },
    availableStrengths: strengths,
    availableManufacturers: manufacturers,
  };
}
