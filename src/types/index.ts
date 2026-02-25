// Enums

export enum ProductCategory {
  OTC = 'OTC',
  Rx = 'Rx',
  Specialty = 'Specialty',
  Compounded = 'Compounded',
}

export enum ControlledSchedule {
  I = 'I',
  II = 'II',
  III = 'III',
  IV = 'IV',
  V = 'V',
  None = 'None',
}

export enum StorageRequirement {
  RoomTemp = 'RoomTemp',
  Refrigerated = 'Refrigerated',
  Frozen = 'Frozen',
}

export enum OrderStatus {
  Draft = 'Draft',
  Submitted = 'Submitted',
  Approved = 'Approved',
  Shipped = 'Shipped',
  Delivered = 'Delivered',
}

// Interfaces

export interface Product {
  id: string;
  name: string;
  ndcCode: string;
  manufacturer: string;
  dosageForm: string;
  strength: string;
  unitPrice: number;
  wholesalePrice: number;
  controlledSchedule: ControlledSchedule;
  storageRequirement: StorageRequirement;
  status: 'active' | 'inactive';
  category: ProductCategory;
  createdAt: Date;
  updatedAt: Date;
}

export interface Customer {
  id: string;
  name: string;
  deaNumber: string;
  licenseNumber: string;
  address: string;
  primaryContact: string;
  paymentTerms: 'Net30' | 'Net60' | 'Net90';
  creditLimit: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  quantity: number;
  lotNumber: string;
  expirationDate: Date;
  unitPrice: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  customerId: string;
  status: OrderStatus;
  lineItems: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  requiresApproval: boolean;
  createdAt: Date;
  updatedAt: Date;
  approvedAt?: Date;
}

export interface InventoryItem {
  id: string;
  productId: string;
  quantity: number;
  lotNumber: string;
  expirationDate: Date;
  reorderPoint: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface DashboardMetrics {
  totalRevenueMTD: number;
  totalRevenueYTD: number;
  pendingApprovals: number;
  lowStockAlerts: number;
  expiringInventoryCount: number;
  revenueByMonth: Array<{
    month: string;
    revenue: number;
  }>;
  topCustomers: Array<{
    id: string;
    name: string;
    revenue: number;
  }>;
}

export interface APIResponse<T = any> {
  status: 'success' | 'error';
  data?: T;
  error?: string;
}
