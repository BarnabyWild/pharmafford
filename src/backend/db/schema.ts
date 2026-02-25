/**
 * Database schema definitions for pharmaceutical sales application
 * SQLite CREATE TABLE statements
 */

export const schema = `
-- Products table: pharmaceutical products catalog
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  ndcCode TEXT UNIQUE NOT NULL,
  manufacturer TEXT NOT NULL,
  dosageForm TEXT NOT NULL,
  strength TEXT NOT NULL,
  unitPrice REAL NOT NULL,
  wholesalePrice REAL NOT NULL,
  controlledSchedule TEXT,
  storageRequirement TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  category TEXT NOT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Customers table: licensed pharmaceutical buyers
CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  deaNumber TEXT UNIQUE NOT NULL,
  licenseNumber TEXT NOT NULL,
  address TEXT NOT NULL,
  primaryContact TEXT NOT NULL,
  paymentTerms TEXT NOT NULL DEFAULT 'net30',
  creditLimit REAL NOT NULL DEFAULT 0,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Orders table: customer purchase orders
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  customerId TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  subtotal REAL NOT NULL DEFAULT 0,
  tax REAL NOT NULL DEFAULT 0,
  total REAL NOT NULL DEFAULT 0,
  requiresApproval INTEGER NOT NULL DEFAULT 0,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  approvedAt DATETIME,
  FOREIGN KEY (customerId) REFERENCES customers(id) ON DELETE RESTRICT
);

-- Order items table: line items for each order
CREATE TABLE IF NOT EXISTS orderItems (
  id TEXT PRIMARY KEY,
  orderId TEXT NOT NULL,
  productId TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  lotNumber TEXT NOT NULL,
  expirationDate DATE NOT NULL,
  unitPrice REAL NOT NULL,
  lineTotal REAL NOT NULL,
  FOREIGN KEY (orderId) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (productId) REFERENCES products(id) ON DELETE RESTRICT
);

-- Inventory table: stock tracking by lot
CREATE TABLE IF NOT EXISTS inventory (
  id TEXT PRIMARY KEY,
  productId TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0,
  lotNumber TEXT NOT NULL,
  expirationDate DATE NOT NULL,
  reorderPoint INTEGER NOT NULL DEFAULT 0,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (productId) REFERENCES products(id) ON DELETE RESTRICT,
  UNIQUE(productId, lotNumber)
);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_ndcCode ON products(ndcCode);
CREATE INDEX IF NOT EXISTS idx_customers_deaNumber ON customers(deaNumber);
CREATE INDEX IF NOT EXISTS idx_orders_customerId ON orders(customerId);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orderItems_orderId ON orderItems(orderId);
CREATE INDEX IF NOT EXISTS idx_orderItems_productId ON orderItems(productId);
CREATE INDEX IF NOT EXISTS idx_inventory_productId ON inventory(productId);
CREATE INDEX IF NOT EXISTS idx_inventory_expirationDate ON inventory(expirationDate);
`;
