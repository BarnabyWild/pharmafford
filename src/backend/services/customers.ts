/**
 * Customer service layer
 * Handles all business logic for customer management
 */

import { query, queryOne, execute } from "../db/init";
import type { Customer } from "../../types";

/**
 * Get all customers
 */
export function getCustomers(): Customer[] {
  const sql = `
    SELECT id, name, deaNumber, licenseNumber, address, primaryContact,
           paymentTerms, creditLimit, createdAt, updatedAt
    FROM customers
    ORDER BY name ASC
  `;
  const rows = query<any>(sql);
  return rows.map((row) => ({
    ...row,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  }));
}

/**
 * Get a single customer by ID
 */
export function getCustomer(id: string): Customer {
  const sql = `
    SELECT id, name, deaNumber, licenseNumber, address, primaryContact,
           paymentTerms, creditLimit, createdAt, updatedAt
    FROM customers
    WHERE id = ?
  `;
  const row = queryOne<any>(sql, [id]);
  if (!row) {
    throw new Error(`Customer with id ${id} not found`);
  }
  return {
    ...row,
    createdAt: new Date(row.createdAt),
    updatedAt: new Date(row.updatedAt),
  };
}

/**
 * Create a new customer
 */
export function createCustomer(data: Partial<Customer>): Customer {
  // Validate required fields
  if (!data.name || !data.deaNumber || !data.licenseNumber || !data.address || !data.primaryContact) {
    throw new Error("Missing required fields: name, deaNumber, licenseNumber, address, primaryContact");
  }

  // Validate DEA number
  if (!validateDEANumber(data.deaNumber)) {
    throw new Error("Invalid DEA number format or DEA number already exists");
  }

  // Generate ID
  const id = crypto.randomUUID();
  const now = new Date().toISOString();

  // Set defaults
  const paymentTerms = data.paymentTerms || "Net30";
  const creditLimit = data.creditLimit ?? 0;

  const sql = `
    INSERT INTO customers (id, name, deaNumber, licenseNumber, address, primaryContact, paymentTerms, creditLimit, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  execute(sql, [
    id,
    data.name,
    data.deaNumber,
    data.licenseNumber,
    data.address,
    data.primaryContact,
    paymentTerms,
    creditLimit,
    now,
    now,
  ]);

  return getCustomer(id);
}

/**
 * Update an existing customer
 */
export function updateCustomer(id: string, data: Partial<Customer>): Customer {
  // Check if customer exists
  const existing = getCustomer(id);

  // If DEA number is being changed, validate it
  if (data.deaNumber && data.deaNumber !== existing.deaNumber) {
    if (!validateDEANumber(data.deaNumber)) {
      throw new Error("Invalid DEA number format or DEA number already exists");
    }
  }

  const now = new Date().toISOString();

  // Build dynamic update query
  const updates: string[] = [];
  const params: any[] = [];

  if (data.name !== undefined) {
    updates.push("name = ?");
    params.push(data.name);
  }
  if (data.deaNumber !== undefined) {
    updates.push("deaNumber = ?");
    params.push(data.deaNumber);
  }
  if (data.licenseNumber !== undefined) {
    updates.push("licenseNumber = ?");
    params.push(data.licenseNumber);
  }
  if (data.address !== undefined) {
    updates.push("address = ?");
    params.push(data.address);
  }
  if (data.primaryContact !== undefined) {
    updates.push("primaryContact = ?");
    params.push(data.primaryContact);
  }
  if (data.paymentTerms !== undefined) {
    updates.push("paymentTerms = ?");
    params.push(data.paymentTerms);
  }
  if (data.creditLimit !== undefined) {
    updates.push("creditLimit = ?");
    params.push(data.creditLimit);
  }

  if (updates.length === 0) {
    return existing;
  }

  updates.push("updatedAt = ?");
  params.push(now);
  params.push(id);

  const sql = `UPDATE customers SET ${updates.join(", ")} WHERE id = ?`;
  execute(sql, params);

  return getCustomer(id);
}

/**
 * Delete a customer
 */
export function deleteCustomer(id: string): boolean {
  const sql = `DELETE FROM customers WHERE id = ?`;
  const changes = execute(sql, [id]);
  return changes > 0;
}

/**
 * Validate DEA number format and check uniqueness
 * DEA format: 2 letters + 7 digits (e.g., AB1234563)
 * The last digit is a check digit calculated from the previous 6 digits
 */
export function validateDEANumber(deaNumber: string): boolean {
  // Check basic format: 2 letters + 7 digits
  const deaRegex = /^[A-Z]{2}\d{7}$/;
  if (!deaRegex.test(deaNumber)) {
    return false;
  }

  // Validate check digit
  const digits = deaNumber.slice(2); // Get the 7 digits
  const d1 = parseInt(digits[0]!);
  const d2 = parseInt(digits[1]!);
  const d3 = parseInt(digits[2]!);
  const d4 = parseInt(digits[3]!);
  const d5 = parseInt(digits[4]!);
  const d6 = parseInt(digits[5]!);
  const checkDigit = parseInt(digits[6]!);

  // Check digit calculation: (sum of 1st, 3rd, 5th) + 2*(sum of 2nd, 4th, 6th), last digit of result
  const sum = (d1 + d3 + d5) + 2 * (d2 + d4 + d6);
  const calculatedCheckDigit = sum % 10;

  if (calculatedCheckDigit !== checkDigit) {
    return false;
  }

  // Check uniqueness in database
  const sql = `SELECT COUNT(*) as count FROM customers WHERE deaNumber = ?`;
  const result = queryOne<{ count: number }>(sql, [deaNumber]);
  return result ? result.count === 0 : true;
}
