/**
 * Customer routes
 * RESTful API endpoints for customer management
 */

import { Hono } from "hono";
import type { APIResponse, Customer } from "../../types";
import {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  validateDEANumber,
} from "../services/customers";

const customers = new Hono();

/**
 * GET /customers
 * Get all customers
 */
customers.get("/", (c) => {
  try {
    const data = getCustomers();
    const response: APIResponse<Customer[]> = {
      status: "success",
      data,
    };
    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to fetch customers",
    };
    return c.json(response, 500);
  }
});

/**
 * GET /customers/:id
 * Get a single customer by ID
 */
customers.get("/:id", (c) => {
  try {
    const id = c.req.param("id");
    const data = getCustomer(id);
    const response: APIResponse<Customer> = {
      status: "success",
      data,
    };
    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to fetch customer",
    };
    return c.json(response, 404);
  }
});

/**
 * POST /customers
 * Create a new customer
 * Validates DEA number format and uniqueness, and ensures license number exists
 */
customers.post("/", async (c) => {
  try {
    const body = await c.req.json();

    // Validate DEA number
    if (!body.deaNumber) {
      const response: APIResponse = {
        status: "error",
        error: "DEA number is required",
      };
      return c.json(response, 400);
    }

    if (!validateDEANumber(body.deaNumber)) {
      const response: APIResponse = {
        status: "error",
        error: "Invalid DEA number format or DEA number already exists",
      };
      return c.json(response, 400);
    }

    // Validate license number exists
    if (!body.licenseNumber) {
      const response: APIResponse = {
        status: "error",
        error: "License number is required",
      };
      return c.json(response, 400);
    }

    const data = createCustomer(body);
    const response: APIResponse<Customer> = {
      status: "success",
      data,
    };
    return c.json(response, 201);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to create customer",
    };
    return c.json(response, 400);
  }
});

/**
 * PUT /customers/:id
 * Update an existing customer
 */
customers.put("/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();

    // If DEA number is being updated, validate it
    if (body.deaNumber) {
      // Get the current customer to check if DEA is changing
      try {
        const current = getCustomer(id);
        if (body.deaNumber !== current.deaNumber && !validateDEANumber(body.deaNumber)) {
          const response: APIResponse = {
            status: "error",
            error: "Invalid DEA number format or DEA number already exists",
          };
          return c.json(response, 400);
        }
      } catch (error) {
        const response: APIResponse = {
          status: "error",
          error: "Customer not found",
        };
        return c.json(response, 404);
      }
    }

    const data = updateCustomer(id, body);
    const response: APIResponse<Customer> = {
      status: "success",
      data,
    };
    return c.json(response);
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to update customer",
    };
    return c.json(response, 400);
  }
});

/**
 * DELETE /customers/:id
 * Delete a customer
 */
customers.delete("/:id", (c) => {
  try {
    const id = c.req.param("id");
    const success = deleteCustomer(id);
    if (success) {
      const response: APIResponse<{ deleted: boolean }> = {
        status: "success",
        data: { deleted: true },
      };
      return c.json(response);
    } else {
      const response: APIResponse = {
        status: "error",
        error: "Customer not found",
      };
      return c.json(response, 404);
    }
  } catch (error) {
    const response: APIResponse = {
      status: "error",
      error: error instanceof Error ? error.message : "Failed to delete customer",
    };
    return c.json(response, 500);
  }
});

export default customers;
