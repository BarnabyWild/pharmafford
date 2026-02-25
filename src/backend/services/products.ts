/**
 * Products service layer
 * Database operations for pharmaceutical products
 */

import { query, queryOne, execute } from '../db/init';
import type { Product } from '../../types/index';

interface ProductFilters {
  category?: string;
  manufacturer?: string;
  schedule?: string;
}

/**
 * Get all products with optional filtering
 */
export function getProducts(filters?: ProductFilters): Product[] {
  let sql = 'SELECT * FROM products WHERE 1=1';
  const params: any[] = [];

  if (filters?.category) {
    sql += ' AND category = ?';
    params.push(filters.category);
  }

  if (filters?.manufacturer) {
    sql += ' AND manufacturer = ?';
    params.push(filters.manufacturer);
  }

  if (filters?.schedule) {
    sql += ' AND controlledSchedule = ?';
    params.push(filters.schedule);
  }

  sql += ' ORDER BY name ASC';

  const rows = query<any>(sql, params);
  return rows.map(rowToProduct);
}

/**
 * Get a single product by ID
 */
export function getProduct(id: string): Product | null {
  const sql = 'SELECT * FROM products WHERE id = ?';
  const row = queryOne<any>(sql, [id]);

  if (!row) {
    return null;
  }

  return rowToProduct(row);
}

/**
 * Create a new product
 */
export function createProduct(data: Partial<Product>): Product {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  const sql = `
    INSERT INTO products (
      id, name, ndcCode, manufacturer, dosageForm, strength,
      unitPrice, wholesalePrice, controlledSchedule, storageRequirement,
      status, category, createdAt, updatedAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const params = [
    id,
    data.name || '',
    data.ndcCode || '',
    data.manufacturer || '',
    data.dosageForm || '',
    data.strength || '',
    data.unitPrice || 0,
    data.wholesalePrice || 0,
    data.controlledSchedule || 'None',
    data.storageRequirement || 'RoomTemp',
    data.status || 'active',
    data.category || 'OTC',
    now,
    now,
  ];

  execute(sql, params);

  // Return the created product
  return getProduct(id)!;
}

/**
 * Update an existing product
 */
export function updateProduct(id: string, data: Partial<Product>): Product | null {
  const existing = getProduct(id);
  if (!existing) {
    return null;
  }

  const now = new Date().toISOString();
  const fields: string[] = [];
  const params: any[] = [];

  // Build dynamic UPDATE query based on provided fields
  if (data.name !== undefined) {
    fields.push('name = ?');
    params.push(data.name);
  }
  if (data.ndcCode !== undefined) {
    fields.push('ndcCode = ?');
    params.push(data.ndcCode);
  }
  if (data.manufacturer !== undefined) {
    fields.push('manufacturer = ?');
    params.push(data.manufacturer);
  }
  if (data.dosageForm !== undefined) {
    fields.push('dosageForm = ?');
    params.push(data.dosageForm);
  }
  if (data.strength !== undefined) {
    fields.push('strength = ?');
    params.push(data.strength);
  }
  if (data.unitPrice !== undefined) {
    fields.push('unitPrice = ?');
    params.push(data.unitPrice);
  }
  if (data.wholesalePrice !== undefined) {
    fields.push('wholesalePrice = ?');
    params.push(data.wholesalePrice);
  }
  if (data.controlledSchedule !== undefined) {
    fields.push('controlledSchedule = ?');
    params.push(data.controlledSchedule);
  }
  if (data.storageRequirement !== undefined) {
    fields.push('storageRequirement = ?');
    params.push(data.storageRequirement);
  }
  if (data.status !== undefined) {
    fields.push('status = ?');
    params.push(data.status);
  }
  if (data.category !== undefined) {
    fields.push('category = ?');
    params.push(data.category);
  }

  // Always update updatedAt
  fields.push('updatedAt = ?');
  params.push(now);

  if (fields.length === 1) {
    // Only updatedAt, no actual changes
    return existing;
  }

  params.push(id);
  const sql = `UPDATE products SET ${fields.join(', ')} WHERE id = ?`;

  execute(sql, params);

  return getProduct(id);
}

/**
 * Delete a product by ID
 */
export function deleteProduct(id: string): boolean {
  const sql = 'DELETE FROM products WHERE id = ?';
  const changes = execute(sql, [id]);
  return changes > 0;
}

/**
 * Validate NDC code format
 * NDC codes are 10 or 11 digits, often formatted as 5-4-2 or 5-4-1
 */
export function validateNDCCode(ndcCode: string): boolean {
  if (!ndcCode) {
    return false;
  }

  // Remove hyphens and spaces
  const cleaned = ndcCode.replace(/[-\s]/g, '');

  // Check if it's 10 or 11 digits
  if (!/^\d{10,11}$/.test(cleaned)) {
    return false;
  }

  return true;
}

/**
 * Convert database row to Product object
 */
function rowToProduct(row: any): Product {
  return {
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
  };
}
