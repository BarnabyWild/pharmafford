/**
 * Database seed script with pharmaceutical sample data
 * Run this to populate the database with test data
 */

import { initializeDatabase, query } from './init';
import { createProduct } from '../services/products';
import { createCustomer } from '../services/customers';
import { createOrder } from '../services/orders';
import { addInventory } from '../services/inventory';
import {
  ProductCategory,
  ControlledSchedule,
  StorageRequirement,
  OrderStatus,
} from '../../types';

/**
 * Helper: Generate a valid DEA number
 * Format: 2 letters + 7 digits, where last digit is check digit
 */
function generateDEANumber(prefix: string): string {
  // Generate 6 random digits
  const d1 = Math.floor(Math.random() * 10);
  const d2 = Math.floor(Math.random() * 10);
  const d3 = Math.floor(Math.random() * 10);
  const d4 = Math.floor(Math.random() * 10);
  const d5 = Math.floor(Math.random() * 10);
  const d6 = Math.floor(Math.random() * 10);

  // Calculate check digit: (sum of 1st, 3rd, 5th) + 2*(sum of 2nd, 4th, 6th)
  const sum = (d1 + d3 + d5) + 2 * (d2 + d4 + d6);
  const checkDigit = sum % 10;

  return `${prefix}${d1}${d2}${d3}${d4}${d5}${d6}${checkDigit}`;
}

/**
 * Helper: Generate date in future
 */
function futureDate(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

/**
 * Main seed function
 */
export async function seedDatabase() {
  console.log('Starting database seeding...');

  // Check if database already has data
  const productCount = query<{ count: number }>(
    'SELECT COUNT(*) as count FROM products'
  )[0];

  if (!productCount) {
    console.error('Failed to query product count');
    return;
  }

  if (productCount.count > 0) {
    console.log('Database already has data. Skipping seed.');
    return;
  }

  console.log('Database is empty. Inserting sample data...');

  // 1. Insert 20 pharmaceutical products
  console.log('Creating 20 pharmaceutical products...');

  const products = [
    // OTC Products
    {
      name: 'Aspirin',
      ndcCode: '00123-4567-89',
      manufacturer: 'Bayer Healthcare',
      dosageForm: 'Tablet',
      strength: '325mg',
      unitPrice: 8.99,
      wholesalePrice: 5.39,
      controlledSchedule: ControlledSchedule.None,
      storageRequirement: StorageRequirement.RoomTemp,
      category: ProductCategory.OTC,
      status: 'active' as const,
    },
    {
      name: 'Ibuprofen',
      ndcCode: '00456-7890-12',
      manufacturer: 'Advil',
      dosageForm: 'Tablet',
      strength: '200mg',
      unitPrice: 12.49,
      wholesalePrice: 7.49,
      controlledSchedule: ControlledSchedule.None,
      storageRequirement: StorageRequirement.RoomTemp,
      category: ProductCategory.OTC,
      status: 'active' as const,
    },
    {
      name: 'Cetirizine HCl',
      ndcCode: '00789-0123-45',
      manufacturer: 'Zyrtec',
      dosageForm: 'Tablet',
      strength: '10mg',
      unitPrice: 18.99,
      wholesalePrice: 11.39,
      controlledSchedule: ControlledSchedule.None,
      storageRequirement: StorageRequirement.RoomTemp,
      category: ProductCategory.OTC,
      status: 'active' as const,
    },
    {
      name: 'Omeprazole',
      ndcCode: '01234-5678-90',
      manufacturer: 'Prilosec',
      dosageForm: 'Capsule',
      strength: '20mg',
      unitPrice: 24.99,
      wholesalePrice: 14.99,
      controlledSchedule: ControlledSchedule.None,
      storageRequirement: StorageRequirement.RoomTemp,
      category: ProductCategory.OTC,
      status: 'active' as const,
    },
    // Rx Products
    {
      name: 'Amoxicillin',
      ndcCode: '02345-6789-01',
      manufacturer: 'Sandoz',
      dosageForm: 'Capsule',
      strength: '500mg',
      unitPrice: 15.50,
      wholesalePrice: 10.85,
      controlledSchedule: ControlledSchedule.None,
      storageRequirement: StorageRequirement.RoomTemp,
      category: ProductCategory.Rx,
      status: 'active' as const,
    },
    {
      name: 'Lisinopril',
      ndcCode: '03456-7890-12',
      manufacturer: 'Prinivil',
      dosageForm: 'Tablet',
      strength: '10mg',
      unitPrice: 22.75,
      wholesalePrice: 15.93,
      controlledSchedule: ControlledSchedule.None,
      storageRequirement: StorageRequirement.RoomTemp,
      category: ProductCategory.Rx,
      status: 'active' as const,
    },
    {
      name: 'Metformin HCl',
      ndcCode: '04567-8901-23',
      manufacturer: 'Glucophage',
      dosageForm: 'Tablet',
      strength: '500mg',
      unitPrice: 18.25,
      wholesalePrice: 12.78,
      controlledSchedule: ControlledSchedule.None,
      storageRequirement: StorageRequirement.RoomTemp,
      category: ProductCategory.Rx,
      status: 'active' as const,
    },
    {
      name: 'Atorvastatin',
      ndcCode: '05678-9012-34',
      manufacturer: 'Lipitor',
      dosageForm: 'Tablet',
      strength: '20mg',
      unitPrice: 45.99,
      wholesalePrice: 27.59,
      controlledSchedule: ControlledSchedule.None,
      storageRequirement: StorageRequirement.RoomTemp,
      category: ProductCategory.Rx,
      status: 'active' as const,
    },
    {
      name: 'Levothyroxine Sodium',
      ndcCode: '06789-0123-45',
      manufacturer: 'Synthroid',
      dosageForm: 'Tablet',
      strength: '50mcg',
      unitPrice: 32.50,
      wholesalePrice: 22.75,
      controlledSchedule: ControlledSchedule.None,
      storageRequirement: StorageRequirement.RoomTemp,
      category: ProductCategory.Rx,
      status: 'active' as const,
    },
    {
      name: 'Hydrocodone/APAP',
      ndcCode: '07890-1234-56',
      manufacturer: 'Norco',
      dosageForm: 'Tablet',
      strength: '10mg/325mg',
      unitPrice: 65.00,
      wholesalePrice: 39.00,
      controlledSchedule: ControlledSchedule.II,
      storageRequirement: StorageRequirement.RoomTemp,
      category: ProductCategory.Rx,
      status: 'active' as const,
    },
    {
      name: 'Alprazolam',
      ndcCode: '08901-2345-67',
      manufacturer: 'Xanax',
      dosageForm: 'Tablet',
      strength: '0.5mg',
      unitPrice: 48.00,
      wholesalePrice: 28.80,
      controlledSchedule: ControlledSchedule.IV,
      storageRequirement: StorageRequirement.RoomTemp,
      category: ProductCategory.Rx,
      status: 'active' as const,
    },
    {
      name: 'Codeine Phosphate',
      ndcCode: '09012-3456-78',
      manufacturer: 'Various',
      dosageForm: 'Tablet',
      strength: '30mg',
      unitPrice: 55.00,
      wholesalePrice: 33.00,
      controlledSchedule: ControlledSchedule.III,
      storageRequirement: StorageRequirement.RoomTemp,
      category: ProductCategory.Rx,
      status: 'active' as const,
    },
    // Specialty Products
    {
      name: 'Dupilumab',
      ndcCode: '10123-4567-89',
      manufacturer: 'Dupixent',
      dosageForm: 'Injection',
      strength: '300mg/2mL',
      unitPrice: 485.00,
      wholesalePrice: 339.50,
      controlledSchedule: ControlledSchedule.None,
      storageRequirement: StorageRequirement.Refrigerated,
      category: ProductCategory.Specialty,
      status: 'active' as const,
    },
    {
      name: 'Ranibizumab',
      ndcCode: '11234-5678-90',
      manufacturer: 'Lucentis',
      dosageForm: 'Injection',
      strength: '10mg/mL',
      unitPrice: 425.00,
      wholesalePrice: 297.50,
      controlledSchedule: ControlledSchedule.None,
      storageRequirement: StorageRequirement.Refrigerated,
      category: ProductCategory.Specialty,
      status: 'active' as const,
    },
    {
      name: 'Adalimumab',
      ndcCode: '12345-6789-01',
      manufacturer: 'Humira',
      dosageForm: 'Injection',
      strength: '40mg/0.8mL',
      unitPrice: 495.00,
      wholesalePrice: 346.50,
      controlledSchedule: ControlledSchedule.None,
      storageRequirement: StorageRequirement.Refrigerated,
      category: ProductCategory.Specialty,
      status: 'active' as const,
    },
    // Compounded Products
    {
      name: 'Hydrocortisone Cream 2.5% Compounded',
      ndcCode: '13456-7890-12',
      manufacturer: 'Custom Compounding',
      dosageForm: 'Cream',
      strength: '2.5%',
      unitPrice: 35.00,
      wholesalePrice: 24.50,
      controlledSchedule: ControlledSchedule.None,
      storageRequirement: StorageRequirement.RoomTemp,
      category: ProductCategory.Compounded,
      status: 'active' as const,
    },
    {
      name: 'Ketamine Nasal Spray Compounded',
      ndcCode: '14567-8901-23',
      manufacturer: 'Custom Compounding',
      dosageForm: 'Nasal Spray',
      strength: '50mg/mL',
      unitPrice: 125.00,
      wholesalePrice: 75.00,
      controlledSchedule: ControlledSchedule.III,
      storageRequirement: StorageRequirement.Refrigerated,
      category: ProductCategory.Compounded,
      status: 'active' as const,
    },
    {
      name: 'Bioidentical Hormone Cream',
      ndcCode: '15678-9012-34',
      manufacturer: 'Custom Compounding',
      dosageForm: 'Cream',
      strength: 'Custom',
      unitPrice: 85.00,
      wholesalePrice: 51.00,
      controlledSchedule: ControlledSchedule.None,
      storageRequirement: StorageRequirement.Refrigerated,
      category: ProductCategory.Compounded,
      status: 'active' as const,
    },
    {
      name: 'Morphine Sulfate Suppository',
      ndcCode: '16789-0123-45',
      manufacturer: 'Custom Compounding',
      dosageForm: 'Suppository',
      strength: '30mg',
      unitPrice: 95.00,
      wholesalePrice: 57.00,
      controlledSchedule: ControlledSchedule.II,
      storageRequirement: StorageRequirement.Frozen,
      category: ProductCategory.Compounded,
      status: 'active' as const,
    },
    {
      name: 'Veterinary Pain Relief Compound',
      ndcCode: '17890-1234-56',
      manufacturer: 'Custom Compounding',
      dosageForm: 'Liquid',
      strength: 'Custom',
      unitPrice: 55.00,
      wholesalePrice: 33.00,
      controlledSchedule: ControlledSchedule.None,
      storageRequirement: StorageRequirement.RoomTemp,
      category: ProductCategory.Compounded,
      status: 'active' as const,
    },
  ];

  const createdProducts = products.map((product) => createProduct(product));
  console.log(`Created ${createdProducts.length} products`);

  // Validate all products were created successfully
  if (createdProducts.some((p) => !p) || createdProducts.length !== 20) {
    console.error('Failed to create all products');
    return;
  }

  // 2. Insert 5 customers
  console.log('Creating 5 customers...');

  const customers = [
    {
      name: 'CVS Pharmacy - Downtown',
      deaNumber: generateDEANumber('FC'),
      licenseNumber: 'PH-2025-001234',
      address: '123 Main St, Los Angeles, CA 90012',
      primaryContact: 'John Smith, PharmD - john.smith@cvs.com',
      paymentTerms: 'Net30' as const,
      creditLimit: 250000,
    },
    {
      name: 'Community Care Pharmacy',
      deaNumber: generateDEANumber('BC'),
      licenseNumber: 'PH-2025-005678',
      address: '456 Oak Ave, San Diego, CA 92101',
      primaryContact: 'Sarah Johnson, RPh - sarah@ccpharmacy.com',
      paymentTerms: 'Net60' as const,
      creditLimit: 75000,
    },
    {
      name: 'St. Mary\'s Medical Center',
      deaNumber: generateDEANumber('BM'),
      licenseNumber: 'HP-2025-001111',
      address: '789 Hospital Blvd, San Francisco, CA 94102',
      primaryContact: 'Dr. Michael Chen - m.chen@stmarys.org',
      paymentTerms: 'Net30' as const,
      creditLimit: 500000,
    },
    {
      name: 'Regional General Hospital',
      deaNumber: generateDEANumber('FR'),
      licenseNumber: 'HP-2025-002222',
      address: '321 Healthcare Way, Sacramento, CA 95814',
      primaryContact: 'Lisa Rodriguez, PharmD - l.rodriguez@rgh.org',
      paymentTerms: 'Net90' as const,
      creditLimit: 350000,
    },
    {
      name: 'Wellness Family Clinic',
      deaNumber: generateDEANumber('MC'),
      licenseNumber: 'CL-2025-003333',
      address: '654 Wellness Dr, Oakland, CA 94601',
      primaryContact: 'Dr. James Wilson - jwilson@wellnessclinic.com',
      paymentTerms: 'Net30' as const,
      creditLimit: 50000,
    },
  ];

  const createdCustomers = customers.map((customer) => createCustomer(customer));
  console.log(`Created ${createdCustomers.length} customers`);

  // Validate all customers were created successfully
  if (createdCustomers.some((c) => !c)) {
    console.error('Failed to create some customers');
    return;
  }

  // 3. Insert inventory records for products
  console.log('Creating inventory records...');

  const inventoryRecords = [
    // Products with good stock levels
    { productId: createdProducts[0]!.id, quantity: 500, lotNumber: 'LOT-2025-001', daysUntilExpiry: 730 },
    { productId: createdProducts[1]!.id, quantity: 750, lotNumber: 'LOT-2025-002', daysUntilExpiry: 700 },
    { productId: createdProducts[2]!.id, quantity: 300, lotNumber: 'LOT-2025-003', daysUntilExpiry: 650 },
    { productId: createdProducts[3]!.id, quantity: 450, lotNumber: 'LOT-2025-004', daysUntilExpiry: 720 },
    { productId: createdProducts[4]!.id, quantity: 600, lotNumber: 'LOT-2025-005', daysUntilExpiry: 365 },
    { productId: createdProducts[5]!.id, quantity: 800, lotNumber: 'LOT-2025-006', daysUntilExpiry: 540 },
    { productId: createdProducts[6]!.id, quantity: 1000, lotNumber: 'LOT-2025-007', daysUntilExpiry: 600 },
    { productId: createdProducts[7]!.id, quantity: 350, lotNumber: 'LOT-2025-008', daysUntilExpiry: 480 },
    { productId: createdProducts[8]!.id, quantity: 200, lotNumber: 'LOT-2025-009', daysUntilExpiry: 550 },

    // Controlled substances with lower quantities
    { productId: createdProducts[9]!.id, quantity: 100, lotNumber: 'LOT-2025-010', daysUntilExpiry: 365 },
    { productId: createdProducts[10]!.id, quantity: 75, lotNumber: 'LOT-2025-011', daysUntilExpiry: 400 },
    { productId: createdProducts[11]!.id, quantity: 50, lotNumber: 'LOT-2025-012', daysUntilExpiry: 420 },

    // Specialty products (refrigerated)
    { productId: createdProducts[12]!.id, quantity: 25, lotNumber: 'LOT-2025-013', daysUntilExpiry: 180 },
    { productId: createdProducts[13]!.id, quantity: 30, lotNumber: 'LOT-2025-014', daysUntilExpiry: 200 },
    { productId: createdProducts[14]!.id, quantity: 20, lotNumber: 'LOT-2025-015', daysUntilExpiry: 150 },

    // Compounded products - some expiring soon for alert testing
    { productId: createdProducts[15]!.id, quantity: 40, lotNumber: 'LOT-2025-016', daysUntilExpiry: 90 },
    { productId: createdProducts[16]!.id, quantity: 15, lotNumber: 'LOT-2025-017', daysUntilExpiry: 25 },
    { productId: createdProducts[17]!.id, quantity: 35, lotNumber: 'LOT-2025-018', daysUntilExpiry: 60 },
    { productId: createdProducts[18]!.id, quantity: 10, lotNumber: 'LOT-2025-019', daysUntilExpiry: 30 },
    { productId: createdProducts[19]!.id, quantity: 45, lotNumber: 'LOT-2025-020', daysUntilExpiry: 45 },
  ];

  inventoryRecords.forEach((record) => {
    addInventory(
      record.productId,
      record.quantity,
      record.lotNumber,
      futureDate(record.daysUntilExpiry)
    );
  });
  console.log(`Created ${inventoryRecords.length} inventory records`);

  // 4. Insert 10 orders
  console.log('Creating 10 orders...');

  // Order 1: Draft - CVS Pharmacy
  const order1 = createOrder(createdCustomers[0]!.id, [
    {
      productId: createdProducts[0]!.id,
      quantity: 50,
      lotNumber: 'LOT-2025-001',
      expirationDate: futureDate(730),
      unitPrice: createdProducts[0]!.unitPrice,
    },
    {
      productId: createdProducts[1]!.id,
      quantity: 75,
      lotNumber: 'LOT-2025-002',
      expirationDate: futureDate(700),
      unitPrice: createdProducts[1]!.unitPrice,
    },
  ]);
  console.log(`Created order 1: ${order1.id} (${order1.status})`);

  // Order 2: Submitted - Community Pharmacy
  const order2 = createOrder(createdCustomers[1]!.id, [
    {
      productId: createdProducts[4]!.id,
      quantity: 30,
      lotNumber: 'LOT-2025-005',
      expirationDate: futureDate(365),
      unitPrice: createdProducts[4]!.unitPrice,
    },
    {
      productId: createdProducts[5]!.id,
      quantity: 40,
      lotNumber: 'LOT-2025-006',
      expirationDate: futureDate(540),
      unitPrice: createdProducts[5]!.unitPrice,
    },
  ]);
  console.log(`Created order 2: ${order2.id} (${order2.status})`);

  // Order 3: Approved - Hospital with controlled substances
  const order3 = createOrder(createdCustomers[2]!.id, [
    {
      productId: createdProducts[9]!.id, // Hydrocodone - Schedule II
      quantity: 10,
      lotNumber: 'LOT-2025-010',
      expirationDate: futureDate(365),
      unitPrice: createdProducts[9]!.unitPrice,
    },
    {
      productId: createdProducts[10]!.id, // Alprazolam - Schedule IV
      quantity: 15,
      lotNumber: 'LOT-2025-011',
      expirationDate: futureDate(400),
      unitPrice: createdProducts[10]!.unitPrice,
    },
  ]);
  console.log(`Created order 3: ${order3.id} (${order3.status})`);

  // Order 4: Shipped - Regional Hospital
  const order4 = createOrder(createdCustomers[3]!.id, [
    {
      productId: createdProducts[6]!.id,
      quantity: 100,
      lotNumber: 'LOT-2025-007',
      expirationDate: futureDate(600),
      unitPrice: createdProducts[6]!.unitPrice,
    },
    {
      productId: createdProducts[7]!.id,
      quantity: 50,
      lotNumber: 'LOT-2025-008',
      expirationDate: futureDate(480),
      unitPrice: createdProducts[7]!.unitPrice,
    },
    {
      productId: createdProducts[8]!.id,
      quantity: 25,
      lotNumber: 'LOT-2025-009',
      expirationDate: futureDate(550),
      unitPrice: createdProducts[8]!.unitPrice,
    },
  ]);
  console.log(`Created order 4: ${order4.id} (${order4.status})`);

  // Order 5: Delivered - Wellness Clinic
  const order5 = createOrder(createdCustomers[4]!.id, [
    {
      productId: createdProducts[2]!.id,
      quantity: 20,
      lotNumber: 'LOT-2025-003',
      expirationDate: futureDate(650),
      unitPrice: createdProducts[2]!.unitPrice,
    },
    {
      productId: createdProducts[3]!.id,
      quantity: 15,
      lotNumber: 'LOT-2025-004',
      expirationDate: futureDate(720),
      unitPrice: createdProducts[3]!.unitPrice,
    },
  ]);
  console.log(`Created order 5: ${order5.id} (${order5.status})`);

  // Order 6: Draft - CVS with specialty products
  const order6 = createOrder(createdCustomers[0]!.id, [
    {
      productId: createdProducts[12]!.id, // Dupilumab
      quantity: 5,
      lotNumber: 'LOT-2025-013',
      expirationDate: futureDate(180),
      unitPrice: createdProducts[12]!.unitPrice,
    },
    {
      productId: createdProducts[13]!.id, // Ranibizumab
      quantity: 3,
      lotNumber: 'LOT-2025-014',
      expirationDate: futureDate(200),
      unitPrice: createdProducts[13]!.unitPrice,
    },
  ]);
  console.log(`Created order 6: ${order6.id} (${order6.status})`);

  // Order 7: Submitted - Hospital with compounded products
  const order7 = createOrder(createdCustomers[2]!.id, [
    {
      productId: createdProducts[15]!.id,
      quantity: 10,
      lotNumber: 'LOT-2025-016',
      expirationDate: futureDate(90),
      unitPrice: createdProducts[15]!.unitPrice,
    },
    {
      productId: createdProducts[18]!.id, // Morphine - Schedule II
      quantity: 5,
      lotNumber: 'LOT-2025-019',
      expirationDate: futureDate(30),
      unitPrice: createdProducts[18]!.unitPrice,
    },
  ]);
  console.log(`Created order 7: ${order7.id} (${order7.status})`);

  // Order 8: Approved - Regional Hospital large order
  const order8 = createOrder(createdCustomers[3]!.id, [
    {
      productId: createdProducts[0]!.id,
      quantity: 100,
      lotNumber: 'LOT-2025-001',
      expirationDate: futureDate(730),
      unitPrice: createdProducts[0]!.unitPrice,
    },
    {
      productId: createdProducts[1]!.id,
      quantity: 150,
      lotNumber: 'LOT-2025-002',
      expirationDate: futureDate(700),
      unitPrice: createdProducts[1]!.unitPrice,
    },
    {
      productId: createdProducts[4]!.id,
      quantity: 80,
      lotNumber: 'LOT-2025-005',
      expirationDate: futureDate(365),
      unitPrice: createdProducts[4]!.unitPrice,
    },
  ]);
  console.log(`Created order 8: ${order8.id} (${order8.status})`);

  // Order 9: Shipped - Community Pharmacy with controlled substances
  const order9 = createOrder(createdCustomers[1]!.id, [
    {
      productId: createdProducts[11]!.id, // Codeine - Schedule III
      quantity: 8,
      lotNumber: 'LOT-2025-012',
      expirationDate: futureDate(420),
      unitPrice: createdProducts[11]!.unitPrice,
    },
    {
      productId: createdProducts[16]!.id, // Ketamine compound - Schedule III
      quantity: 2,
      lotNumber: 'LOT-2025-017',
      expirationDate: futureDate(25),
      unitPrice: createdProducts[16]!.unitPrice,
    },
  ]);
  console.log(`Created order 9: ${order9.id} (${order9.status})`);

  // Order 10: Delivered - Wellness Clinic
  const order10 = createOrder(createdCustomers[4]!.id, [
    {
      productId: createdProducts[17]!.id,
      quantity: 5,
      lotNumber: 'LOT-2025-018',
      expirationDate: futureDate(60),
      unitPrice: createdProducts[17]!.unitPrice,
    },
    {
      productId: createdProducts[19]!.id,
      quantity: 10,
      lotNumber: 'LOT-2025-020',
      expirationDate: futureDate(45),
      unitPrice: createdProducts[19]!.unitPrice,
    },
  ]);
  console.log(`Created order 10: ${order10.id} (${order10.status})`);

  console.log('✅ Database seeding completed successfully!');
  console.log(`
Summary:
- Products: ${createdProducts.length}
- Customers: ${createdCustomers.length}
- Inventory records: ${inventoryRecords.length}
- Orders: 10
  `);
}

// Run seed if this file is executed directly
if (import.meta.main) {
  seedDatabase().catch((error) => {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  });
}
