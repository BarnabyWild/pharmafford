/**
 * Products routes
 * REST API endpoints for pharmaceutical products
 */

import { Hono } from 'hono';
import { z } from 'zod';
import {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  validateNDCCode,
} from '../services/products';
import type { Product, APIResponse } from '../../types/index';
import { ControlledSchedule, StorageRequirement, ProductCategory } from '../../types/index';

const products = new Hono();

// Zod schema for product validation
const ProductSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  ndcCode: z.string().min(10, 'NDC code must be at least 10 digits').refine(
    (code) => validateNDCCode(code),
    { message: 'Invalid NDC code format' }
  ),
  manufacturer: z.string().min(1, 'Manufacturer is required'),
  dosageForm: z.string().min(1, 'Dosage form is required'),
  strength: z.string().min(1, 'Strength is required'),
  unitPrice: z.number().positive('Unit price must be positive'),
  wholesalePrice: z.number().positive('Wholesale price must be positive'),
  controlledSchedule: z.nativeEnum(ControlledSchedule).default(ControlledSchedule.None),
  storageRequirement: z.nativeEnum(StorageRequirement).default(StorageRequirement.RoomTemp),
  status: z.enum(['active', 'inactive']).default('active'),
  category: z.nativeEnum(ProductCategory),
});

const ProductUpdateSchema = ProductSchema.partial();

/**
 * GET /products
 * Get all products with optional filtering
 * Query params: category, manufacturer, schedule
 */
products.get('/', (c) => {
  try {
    const category = c.req.query('category');
    const manufacturer = c.req.query('manufacturer');
    const schedule = c.req.query('schedule');

    const filters: any = {};
    if (category) filters.category = category;
    if (manufacturer) filters.manufacturer = manufacturer;
    if (schedule) filters.schedule = schedule;

    const productsList = getProducts(Object.keys(filters).length > 0 ? filters : undefined);

    const response: APIResponse<Product[]> = {
      status: 'success',
      data: productsList,
    };

    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: 'error',
      error: error instanceof Error ? error.message : 'Failed to fetch products',
    };
    return c.json(response, 500);
  }
});

/**
 * GET /products/:id
 * Get a single product by ID
 */
products.get('/:id', (c) => {
  try {
    const id = c.req.param('id');
    const product = getProduct(id);

    if (!product) {
      const response: APIResponse = {
        status: 'error',
        error: 'Product not found',
      };
      return c.json(response, 404);
    }

    const response: APIResponse<Product> = {
      status: 'success',
      data: product,
    };

    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: 'error',
      error: error instanceof Error ? error.message : 'Failed to fetch product',
    };
    return c.json(response, 500);
  }
});

/**
 * POST /products
 * Create a new product
 */
products.post('/', async (c) => {
  try {
    const body = await c.req.json();

    // Validate request body
    const validation = ProductSchema.safeParse(body);

    if (!validation.success) {
      const response: APIResponse = {
        status: 'error',
        error: validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', '),
      };
      return c.json(response, 400);
    }

    const product = createProduct(validation.data);

    const response: APIResponse<Product> = {
      status: 'success',
      data: product,
    };

    return c.json(response, 201);
  } catch (error) {
    const response: APIResponse = {
      status: 'error',
      error: error instanceof Error ? error.message : 'Failed to create product',
    };
    return c.json(response, 500);
  }
});

/**
 * PUT /products/:id
 * Update an existing product
 */
products.put('/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();

    // Validate request body
    const validation = ProductUpdateSchema.safeParse(body);

    if (!validation.success) {
      const response: APIResponse = {
        status: 'error',
        error: validation.error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', '),
      };
      return c.json(response, 400);
    }

    // Filter out undefined values to satisfy exactOptionalPropertyTypes
    const updateData = Object.fromEntries(
      Object.entries(validation.data).filter(([_, value]) => value !== undefined)
    ) as Partial<Product>;

    const product = updateProduct(id, updateData);

    if (!product) {
      const response: APIResponse = {
        status: 'error',
        error: 'Product not found',
      };
      return c.json(response, 404);
    }

    const response: APIResponse<Product> = {
      status: 'success',
      data: product,
    };

    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: 'error',
      error: error instanceof Error ? error.message : 'Failed to update product',
    };
    return c.json(response, 500);
  }
});

/**
 * DELETE /products/:id
 * Delete a product
 */
products.delete('/:id', (c) => {
  try {
    const id = c.req.param('id');
    const success = deleteProduct(id);

    if (!success) {
      const response: APIResponse = {
        status: 'error',
        error: 'Product not found',
      };
      return c.json(response, 404);
    }

    const response: APIResponse<{ deleted: boolean }> = {
      status: 'success',
      data: { deleted: true },
    };

    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: 'error',
      error: error instanceof Error ? error.message : 'Failed to delete product',
    };
    return c.json(response, 500);
  }
});

export default products;
