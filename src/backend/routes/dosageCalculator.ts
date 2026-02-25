/**
 * Dosage Calculator API Routes
 * Endpoints for Semaglutide dosage escalation and cost calculations
 */

import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import {
  calculateTreatmentPlan,
  getStandardSchedule,
  validateCustomPhases,
  type CalculationRequest,
  type DosagePhase,
} from '../services/dosageCalculationService';

const dosageCalculatorRouter = new Hono();

// Validation schemas
const DosagePhaseSchema = z.object({
  weekStart: z.number().int().positive(),
  weekEnd: z.number().int().positive(),
  dosage: z.number().positive().max(5),
  frequency: z.literal('weekly'),
  totalWeeks: z.number().int().positive(),
});

const CalculationRequestSchema = z.object({
  treatmentWeeks: z.number().int().positive().max(104),
  pricePerMg: z.number().positive(),
  customPhases: z.array(DosagePhaseSchema).optional(),
});

/**
 * POST /api/dosage-calculator/calculate
 * Calculate treatment plan and cost estimates
 */
dosageCalculatorRouter.post(
  '/calculate',
  zValidator('json', CalculationRequestSchema),
  async (c) => {
    try {
      const request = c.req.valid('json') as CalculationRequest;

      // Validate custom phases if provided
      if (request.customPhases) {
        const validation = validateCustomPhases(request.customPhases);
        if (!validation.valid) {
          return c.json(
            {
              status: 'error',
              error: 'Invalid custom phases',
              details: validation.errors,
            },
            400
          );
        }
      }

      const treatmentPlan = calculateTreatmentPlan(request);

      return c.json({
        status: 'success',
        data: treatmentPlan,
      });
    } catch (error) {
      console.error('Dosage calculation error:', error);
      return c.json(
        {
          status: 'error',
          error:
            error instanceof Error
              ? error.message
              : 'Failed to calculate treatment plan',
        },
        500
      );
    }
  }
);

/**
 * GET /api/dosage-calculator/standard-schedule
 * Get standard Semaglutide titration schedule
 */
dosageCalculatorRouter.get('/standard-schedule', async (c) => {
  try {
    const schedule = getStandardSchedule();

    return c.json({
      status: 'success',
      data: schedule,
    });
  } catch (error) {
    console.error('Error fetching standard schedule:', error);
    return c.json(
      {
        status: 'error',
        error: 'Failed to retrieve standard schedule',
      },
      500
    );
  }
});

/**
 * POST /api/dosage-calculator/validate-phases
 * Validate custom dosage phases
 */
dosageCalculatorRouter.post(
  '/validate-phases',
  zValidator('json', z.object({ phases: z.array(DosagePhaseSchema) })),
  async (c) => {
    try {
      const { phases } = c.req.valid('json') as { phases: DosagePhase[] };
      const validation = validateCustomPhases(phases);

      return c.json({
        status: 'success',
        data: validation,
      });
    } catch (error) {
      console.error('Phase validation error:', error);
      return c.json(
        {
          status: 'error',
          error: 'Failed to validate phases',
        },
        500
      );
    }
  }
);

export default dosageCalculatorRouter;
