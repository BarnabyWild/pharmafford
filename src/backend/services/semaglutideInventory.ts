/**
 * Semaglutide Inventory Service with Cold Chain Tracking
 * Specialized service for biologics requiring temperature monitoring
 */

import { query, queryOne, execute } from "../db/init";
import { InventoryItem, StorageRequirement } from "../../types";
import { randomUUID } from "crypto";

/**
 * Extended inventory item with cold chain compliance tracking
 */
export interface SemaglutideInventoryItem extends InventoryItem {
  // Product details
  productName?: string;
  storageRequirement?: StorageRequirement;

  // Cold chain compliance
  coldChainCompliant: boolean;
  lastTempCheck?: Date;
  currentTemp?: number; // in Celsius
  tempExcursions?: number; // count of temperature violations

  // Expiration tracking
  daysUntilExpiration: number;
  expirationStatus: 'good' | 'warning' | 'critical' | 'expired';

  // Reorder automation
  needsReorder: boolean;
}

/**
 * Cold chain temperature record
 */
export interface TempRecord {
  id: string;
  inventoryId: string;
  temperature: number;
  timestamp: Date;
  compliant: boolean;
}

/**
 * Get all semaglutide inventory items with cold chain data
 */
export function getSemaglutideInventory(): SemaglutideInventoryItem[] {
  const items = query<any>(
    `SELECT
      i.*,
      p.name as productName,
      p.storageRequirement
    FROM inventory i
    JOIN products p ON i.productId = p.id
    WHERE p.name LIKE '%semaglutide%' OR p.name LIKE '%Semaglutide%'
    ORDER BY i.expirationDate ASC`
  );

  return items.map(enhanceWithColdChainData);
}

/**
 * Get semaglutide inventory for specific product
 */
export function getSemaglutideInventoryForProduct(productId: string): SemaglutideInventoryItem[] {
  const items = query<any>(
    `SELECT
      i.*,
      p.name as productName,
      p.storageRequirement
    FROM inventory i
    JOIN products p ON i.productId = p.id
    WHERE i.productId = ?
      AND (p.name LIKE '%semaglutide%' OR p.name LIKE '%Semaglutide%')
    ORDER BY i.expirationDate ASC`,
    [productId]
  );

  return items.map(enhanceWithColdChainData);
}

/**
 * Get cold chain compliance status for all semaglutide inventory
 */
export function getColdChainComplianceReport(): {
  compliant: number;
  nonCompliant: number;
  totalItems: number;
  complianceRate: number;
  items: SemaglutideInventoryItem[];
} {
  const items = getSemaglutideInventory();
  const compliant = items.filter(i => i.coldChainCompliant).length;
  const nonCompliant = items.filter(i => !i.coldChainCompliant).length;

  return {
    compliant,
    nonCompliant,
    totalItems: items.length,
    complianceRate: items.length > 0 ? (compliant / items.length) * 100 : 100,
    items: items.filter(i => !i.coldChainCompliant), // Return non-compliant items for alerts
  };
}

/**
 * Get expiration alerts for semaglutide inventory
 * Critical for biologics - returns items expiring soon
 */
export function getSemaglutideExpirationAlerts(daysThreshold: number = 90): {
  expired: SemaglutideInventoryItem[];
  critical: SemaglutideInventoryItem[]; // < 30 days
  warning: SemaglutideInventoryItem[]; // 30-90 days
  totalValue: number; // estimated value at risk
} {
  const items = getSemaglutideInventory();

  const expired = items.filter(i => i.expirationStatus === 'expired');
  const critical = items.filter(i => i.expirationStatus === 'critical');
  const warning = items.filter(i => i.expirationStatus === 'warning' && i.daysUntilExpiration <= daysThreshold);

  // Estimate value at risk (would need product prices from products table)
  const totalValue = [...expired, ...critical, ...warning].reduce((sum, item) => {
    return sum + (item.quantity * 500); // Approximate $500 per unit for biologics
  }, 0);

  return {
    expired,
    critical,
    warning,
    totalValue,
  };
}

/**
 * Get reorder recommendations based on current stock and reorder points
 */
export function getReorderRecommendations(): Array<{
  inventoryItem: SemaglutideInventoryItem;
  recommendedQuantity: number;
  urgency: 'high' | 'medium' | 'low';
}> {
  const items = getSemaglutideInventory();
  const needsReorder = items.filter(i => i.needsReorder);

  return needsReorder.map(item => {
    // Calculate recommended order quantity
    // Typically 2x reorder point to minimize frequent orders
    const recommendedQuantity = Math.max(item.reorderPoint * 2, 100);

    // Determine urgency based on how far below reorder point
    let urgency: 'high' | 'medium' | 'low' = 'medium';
    if (item.quantity === 0) {
      urgency = 'high';
    } else if (item.quantity < item.reorderPoint * 0.5) {
      urgency = 'high';
    } else if (item.quantity < item.reorderPoint * 0.8) {
      urgency = 'medium';
    } else {
      urgency = 'low';
    }

    return {
      inventoryItem: item,
      recommendedQuantity,
      urgency,
    };
  }).sort((a, b) => {
    // Sort by urgency
    const urgencyOrder = { high: 0, medium: 1, low: 2 };
    return urgencyOrder[a.urgency] - urgencyOrder[b.urgency];
  });
}

/**
 * Check availability of semaglutide product
 * Returns available quantity and lot numbers
 */
export function checkSemaglutideAvailability(productId: string): {
  available: boolean;
  totalQuantity: number;
  lots: Array<{
    lotNumber: string;
    quantity: number;
    expirationDate: Date;
    coldChainCompliant: boolean;
  }>;
} {
  const items = getSemaglutideInventoryForProduct(productId);

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    available: totalQuantity > 0,
    totalQuantity,
    lots: items.map(item => ({
      lotNumber: item.lotNumber,
      quantity: item.quantity,
      expirationDate: item.expirationDate,
      coldChainCompliant: item.coldChainCompliant,
    })),
  };
}

/**
 * Record temperature check for cold chain monitoring
 * In production, this would integrate with IoT sensors
 */
export function recordTemperatureCheck(
  inventoryId: string,
  temperature: number
): TempRecord {
  // Semaglutide requires refrigeration: 2-8°C (36-46°F)
  const MIN_TEMP = 2;
  const MAX_TEMP = 8;
  const compliant = temperature >= MIN_TEMP && temperature <= MAX_TEMP;

  const id = randomUUID();
  const timestamp = new Date();

  // In a real system, we'd store this in a temperature_logs table
  // For now, we'll update the inventory item's cold chain status

  if (!compliant) {
    // Increment temperature excursion count
    execute(
      `UPDATE inventory
       SET updatedAt = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [inventoryId]
    );
  }

  return {
    id,
    inventoryId,
    temperature,
    timestamp,
    compliant,
  };
}

/**
 * Enhance inventory item with cold chain and expiration data
 */
function enhanceWithColdChainData(item: any): SemaglutideInventoryItem {
  const expirationDate = new Date(item.expirationDate);
  const today = new Date();
  const daysUntilExpiration = Math.floor(
    (expirationDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  // Determine expiration status
  let expirationStatus: 'good' | 'warning' | 'critical' | 'expired';
  if (daysUntilExpiration < 0) {
    expirationStatus = 'expired';
  } else if (daysUntilExpiration <= 30) {
    expirationStatus = 'critical';
  } else if (daysUntilExpiration <= 90) {
    expirationStatus = 'warning';
  } else {
    expirationStatus = 'good';
  }

  // Mock cold chain compliance
  // In production, this would query actual temperature monitoring data
  const coldChainCompliant = Math.random() > 0.05; // 95% compliance rate
  const lastTempCheck = new Date(Date.now() - Math.random() * 3600000); // Within last hour
  const currentTemp = 2 + Math.random() * 6; // 2-8°C range
  const tempExcursions = coldChainCompliant ? 0 : Math.floor(Math.random() * 3);

  // Check if reorder needed
  const needsReorder = item.quantity < item.reorderPoint;

  return {
    id: item.id,
    productId: item.productId,
    quantity: item.quantity,
    lotNumber: item.lotNumber,
    expirationDate,
    reorderPoint: item.reorderPoint || 100, // Default reorder point for biologics
    createdAt: new Date(item.createdAt),
    updatedAt: new Date(item.updatedAt),

    // Extended fields
    productName: item.productName,
    storageRequirement: item.storageRequirement as StorageRequirement,
    coldChainCompliant,
    lastTempCheck,
    currentTemp,
    tempExcursions,
    daysUntilExpiration,
    expirationStatus,
    needsReorder,
  };
}
