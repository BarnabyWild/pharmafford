/**
 * Main Hono server
 * Entry point for the pharmaceutical sales API
 */

import { Hono } from "hono";
import { cors } from "hono/cors";
import { initializeDatabase } from "./db/init";

// Import route handlers
import productsRouter from "./routes/products";
import customersRouter from "./routes/customers";
import ordersRouter from "./routes/orders";
import inventoryRouter from "./routes/inventory";
import dashboardRouter from "./routes/dashboard";
import semaglutideProductsRouter from "./routes/semaglutideProducts";
import semaglutideInventoryRouter from "./routes/semaglutideInventory";
import dosageCalculatorRouter from "./routes/dosageCalculator";
import complianceRouter from "./routes/complianceCheck";

// Initialize database
initializeDatabase();

// Initialize Hono app
const app = new Hono();

// CORS middleware - allow requests from frontend
app.use(
  "/*",
  cors({
    origin: "http://localhost:5173",
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// Health check endpoint
app.get("/health", (c) => {
  return c.json({ status: "ok" });
});

// Register API routes
app.route("/api/products", productsRouter);
app.route("/api/products/semaglutide", semaglutideProductsRouter);
app.route("/api/customers", customersRouter);
app.route("/api/orders", ordersRouter);
app.route("/api/inventory", inventoryRouter);
app.route("/api/inventory/semaglutide", semaglutideInventoryRouter);
app.route("/api/dashboard", dashboardRouter);
app.route("/api/dosage-calculator", dosageCalculatorRouter);
app.route("/api/compliance", complianceRouter);

// Error handling middleware
app.onError((err, c) => {
  console.error("Server error:", err);
  return c.json(
    {
      status: "error",
      error: err.message || "Internal server error",
    },
    500
  );
});

// 404 handler for unmatched routes
app.notFound((c) => {
  return c.json(
    {
      status: "error",
      error: "Route not found",
    },
    404
  );
});

// Start server
const port = 3000;

console.log(`🚀 Server starting on http://localhost:${port}`);
console.log(`📊 Health check available at http://localhost:${port}/health`);
console.log(`🔌 API endpoints available at http://localhost:${port}/api/*`);

export default {
  port,
  fetch: app.fetch,
};
