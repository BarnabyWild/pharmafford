/**
 * Database initialization and connection management
 * Uses bun:sqlite for SQLite database operations
 */

import { Database } from "bun:sqlite";
import { schema } from "./schema";

// Database file path
const DB_PATH = "./db.sqlite";

// Initialize database connection
export const db = new Database(DB_PATH, { create: true });

// Enable foreign key constraints
db.run("PRAGMA foreign_keys = ON");

// Enable WAL mode for better concurrent access
db.run("PRAGMA journal_mode = WAL");

// Initialize schema (create tables if they don't exist)
export function initializeDatabase(): void {
  try {
    db.exec(schema);
    console.log("Database initialized successfully");
  } catch (error) {
    console.error("Failed to initialize database:", error);
    throw error;
  }
}

// Utility function: Execute a prepared query
export function query<T = any>(sql: string, params: any[] = []): T[] {
  try {
    const stmt = db.prepare(sql);
    return stmt.all(...params) as T[];
  } catch (error) {
    console.error("Query failed:", sql, params, error);
    throw error;
  }
}

// Utility function: Execute a single row query
export function queryOne<T = any>(sql: string, params: any[] = []): T | null {
  try {
    const stmt = db.prepare(sql);
    return (stmt.get(...params) as T) || null;
  } catch (error) {
    console.error("QueryOne failed:", sql, params, error);
    throw error;
  }
}

// Utility function: Execute an insert/update/delete statement
export function execute(sql: string, params: any[] = []): number {
  try {
    const stmt = db.prepare(sql);
    const result = stmt.run(...params);
    return result.changes;
  } catch (error) {
    console.error("Execute failed:", sql, params, error);
    throw error;
  }
}

// Utility function: Begin a transaction
export function transaction<T>(callback: () => T): T {
  try {
    db.run("BEGIN TRANSACTION");
    const result = callback();
    db.run("COMMIT");
    return result;
  } catch (error) {
    db.run("ROLLBACK");
    console.error("Transaction failed:", error);
    throw error;
  }
}

// Utility function: Close database connection
export function closeDatabase(): void {
  db.close();
  console.log("Database connection closed");
}

// Initialize database on module load
initializeDatabase();

// Export the database instance for direct access if needed
export default db;
