/**
 * Compliance Service
 * Handles regulatory compliance checks for pharmaceutical orders
 */

import { Database } from "bun:sqlite";
import { ProductCategory, ControlledSchedule, type Product, type Order, type Customer } from "../../types/index";

interface ComplianceCheckResult {
  compliant: boolean;
  warnings: ComplianceWarning[];
  requiresApproval: boolean;
  category: ProductCategory;
  regulatoryNotes: string[];
}

interface ComplianceWarning {
  severity: "info" | "warning" | "critical";
  message: string;
  code: string;
}

interface OrderComplianceCheck {
  customerId: string;
  orderItems: Array<{
    productId: string;
    quantity: number;
  }>;
}

export class ComplianceService {
  private db: Database;

  // Compliance thresholds
  private readonly MAX_SEMAGLUTIDE_QUANTITY_PER_ORDER = 100; // vials
  private readonly MAX_ORDERS_PER_MONTH = 10;
  private readonly SUSPICIOUS_QUANTITY_THRESHOLD = 50; // vials
  private readonly ORDER_FREQUENCY_WINDOW_DAYS = 30;

  constructor(dbPath: string = "./db.sqlite") {
    this.db = new Database(dbPath);
  }

  /**
   * Check if a product is Semaglutide
   */
  private isSemaglutide(product: Product): boolean {
    const semaglutidePatterns = [
      /semaglutide/i,
      /ozempic/i,
      /wegovy/i,
      /rybelsus/i,
    ];

    return semaglutidePatterns.some(pattern =>
      pattern.test(product.name) || pattern.test(product.manufacturer)
    );
  }

  /**
   * Categorize product and determine if it's prescription-only
   */
  categorizeMedication(product: Product): ProductCategory {
    if (this.isSemaglutide(product)) {
      return ProductCategory.Rx;
    }
    return product.category;
  }

  /**
   * Get customer's recent order history for frequency analysis
   */
  private getRecentOrders(customerId: string, productId: string, days: number): any[] {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const query = `
      SELECT o.id, o.createdAt, oi.quantity, oi.productId
      FROM orders o
      JOIN orderItems oi ON o.id = oi.orderId
      WHERE o.customerId = ?
        AND oi.productId = ?
        AND o.createdAt >= ?
        AND o.status != 'Draft'
      ORDER BY o.createdAt DESC
    `;

    return this.db.query(query).all(customerId, productId, cutoffDate.toISOString());
  }

  /**
   * Validate order quantity for suspicious patterns
   */
  private validateQuantity(product: Product, quantity: number): ComplianceWarning[] {
    const warnings: ComplianceWarning[] = [];

    if (this.isSemaglutide(product)) {
      if (quantity > this.MAX_SEMAGLUTIDE_QUANTITY_PER_ORDER) {
        warnings.push({
          severity: "critical",
          message: `Order quantity (${quantity}) exceeds maximum allowed per order (${this.MAX_SEMAGLUTIDE_QUANTITY_PER_ORDER}) for Semaglutide products`,
          code: "EXCESSIVE_QUANTITY"
        });
      } else if (quantity > this.SUSPICIOUS_QUANTITY_THRESHOLD) {
        warnings.push({
          severity: "warning",
          message: `Order quantity (${quantity}) is unusually high and may require additional verification`,
          code: "SUSPICIOUS_QUANTITY"
        });
      }
    }

    return warnings;
  }

  /**
   * Validate order frequency for suspicious patterns
   */
  private validateFrequency(
    customerId: string,
    productId: string,
    product: Product
  ): ComplianceWarning[] {
    const warnings: ComplianceWarning[] = [];

    if (this.isSemaglutide(product)) {
      const recentOrders = this.getRecentOrders(
        customerId,
        productId,
        this.ORDER_FREQUENCY_WINDOW_DAYS
      );

      if (recentOrders.length >= this.MAX_ORDERS_PER_MONTH) {
        warnings.push({
          severity: "critical",
          message: `Customer has placed ${recentOrders.length} orders for this product in the last ${this.ORDER_FREQUENCY_WINDOW_DAYS} days, exceeding typical prescribing patterns`,
          code: "EXCESSIVE_FREQUENCY"
        });
      }

      // Check for rapid successive orders (within 7 days)
      if (recentOrders.length > 0) {
        const lastOrder = new Date(recentOrders[0].createdAt);
        const daysSinceLastOrder = (Date.now() - lastOrder.getTime()) / (1000 * 60 * 60 * 24);

        if (daysSinceLastOrder < 7) {
          warnings.push({
            severity: "warning",
            message: `Customer placed an order for this product ${Math.round(daysSinceLastOrder)} days ago. Verify prescribing authorization.`,
            code: "RAPID_REORDER"
          });
        }
      }
    }

    return warnings;
  }

  /**
   * Validate customer licensing for prescription medications
   */
  private validateCustomerLicense(customer: Customer, product: Product): ComplianceWarning[] {
    const warnings: ComplianceWarning[] = [];

    if (product.category === ProductCategory.Rx || this.isSemaglutide(product)) {
      if (!customer.deaNumber || customer.deaNumber.trim() === "") {
        warnings.push({
          severity: "critical",
          message: "Customer does not have a valid DEA number on file. Prescription medications require DEA registration.",
          code: "MISSING_DEA"
        });
      }

      if (!customer.licenseNumber || customer.licenseNumber.trim() === "") {
        warnings.push({
          severity: "critical",
          message: "Customer does not have a valid license number on file.",
          code: "MISSING_LICENSE"
        });
      }
    }

    return warnings;
  }

  /**
   * Check compliance for a complete order
   */
  async checkOrderCompliance(orderCheck: OrderComplianceCheck): Promise<ComplianceCheckResult> {
    const warnings: ComplianceWarning[] = [];
    let requiresApproval = false;
    let highestCategory = ProductCategory.OTC;
    const regulatoryNotes: string[] = [];

    // Get customer details
    const customer = this.db.query("SELECT * FROM customers WHERE id = ?").get(orderCheck.customerId) as Customer;

    if (!customer) {
      return {
        compliant: false,
        warnings: [{
          severity: "critical",
          message: "Customer not found",
          code: "INVALID_CUSTOMER"
        }],
        requiresApproval: true,
        category: ProductCategory.OTC,
        regulatoryNotes: []
      };
    }

    // Check each product in the order
    for (const item of orderCheck.orderItems) {
      const product = this.db.query("SELECT * FROM products WHERE id = ?").get(item.productId) as Product;

      if (!product) {
        warnings.push({
          severity: "critical",
          message: `Product ${item.productId} not found`,
          code: "INVALID_PRODUCT"
        });
        continue;
      }

      // Categorize product
      const category = this.categorizeMedication(product);
      if (category === ProductCategory.Rx || category === ProductCategory.Specialty) {
        highestCategory = category;
      }

      // Check if this is Semaglutide
      if (this.isSemaglutide(product)) {
        regulatoryNotes.push(
          "Semaglutide is a GLP-1 receptor agonist classified as a prescription medication (Rx)",
          "Requires valid prescriber authorization and patient monitoring",
          "Storage: Refrigerate at 2°C to 8°C (36°F to 46°F)",
          "DEA registration required for purchase"
        );

        // Validate quantity
        warnings.push(...this.validateQuantity(product, item.quantity));

        // Validate frequency
        warnings.push(...this.validateFrequency(orderCheck.customerId, item.productId, product));

        // Validate customer licensing
        warnings.push(...this.validateCustomerLicense(customer, product));
      }

      // Check controlled substance scheduling
      if (product.controlledSchedule !== ControlledSchedule.None) {
        warnings.push({
          severity: "info",
          message: `Product is a Schedule ${product.controlledSchedule} controlled substance. Additional documentation required.`,
          code: "CONTROLLED_SUBSTANCE"
        });
        regulatoryNotes.push(`Controlled Substance Schedule ${product.controlledSchedule}`);
        requiresApproval = true;
      }
    }

    // Determine if order requires approval
    const criticalWarnings = warnings.filter(w => w.severity === "critical");
    if (criticalWarnings.length > 0 || highestCategory === ProductCategory.Rx) {
      requiresApproval = true;
    }

    return {
      compliant: criticalWarnings.length === 0,
      warnings,
      requiresApproval,
      category: highestCategory,
      regulatoryNotes: [...new Set(regulatoryNotes)] // Remove duplicates
    };
  }

  /**
   * Get regulatory information for a specific product
   */
  async getProductRegulatoryInfo(productId: string): Promise<{
    category: ProductCategory;
    isSemaglutide: boolean;
    controlledSchedule: ControlledSchedule;
    regulatoryNotes: string[];
  }> {
    const product = this.db.query("SELECT * FROM products WHERE id = ?").get(productId) as Product;

    if (!product) {
      throw new Error("Product not found");
    }

    const category = this.categorizeMedication(product);
    const isSemaglutide = this.isSemaglutide(product);
    const regulatoryNotes: string[] = [];

    if (isSemaglutide) {
      regulatoryNotes.push(
        "Prescription-only medication (Rx)",
        "GLP-1 receptor agonist for type 2 diabetes and weight management",
        "Requires cold chain storage (2°C to 8°C)",
        "DEA registration required",
        "Patient monitoring and titration protocol required"
      );
    }

    if (product.controlledSchedule !== ControlledSchedule.None) {
      regulatoryNotes.push(`Controlled Substance Schedule ${product.controlledSchedule}`);
    }

    if (category === ProductCategory.Rx) {
      regulatoryNotes.push("Valid prescription required for dispensing");
    }

    return {
      category,
      isSemaglutide,
      controlledSchedule: product.controlledSchedule,
      regulatoryNotes
    };
  }
}

// Export singleton instance
export const complianceService = new ComplianceService();
