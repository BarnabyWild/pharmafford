/**
 * Dosage Calculation Service
 * Business logic for Semaglutide dosage escalation and cost calculations
 */

export interface DosagePhase {
  weekStart: number;
  weekEnd: number;
  dosage: number;
  frequency: 'weekly';
  totalWeeks: number;
}

export interface DosageSchedule {
  phases: DosagePhase[];
  totalWeeks: number;
  totalDosage: number;
}

export interface CostBreakdown {
  phaseNumber: number;
  weekRange: string;
  dosagePerWeek: number;
  weeksInPhase: number;
  totalDosageForPhase: number;
  costPerWeek: number;
  totalCostForPhase: number;
}

export interface TreatmentPlan {
  schedule: DosageSchedule;
  costBreakdown: CostBreakdown[];
  totalCost: number;
  totalDuration: number;
  pricePerMg: number;
  generatedAt: string;
}

export interface CalculationRequest {
  treatmentWeeks: number;
  pricePerMg: number;
  customPhases?: DosagePhase[];
}

// Standard Semaglutide titration schedule
const STANDARD_SEMAGLUTIDE_SCHEDULE: DosagePhase[] = [
  { weekStart: 1, weekEnd: 4, dosage: 0.25, frequency: 'weekly', totalWeeks: 4 },
  { weekStart: 5, weekEnd: 8, dosage: 0.5, frequency: 'weekly', totalWeeks: 4 },
  { weekStart: 9, weekEnd: 12, dosage: 1.0, frequency: 'weekly', totalWeeks: 4 },
  { weekStart: 13, weekEnd: 16, dosage: 1.7, frequency: 'weekly', totalWeeks: 4 },
  { weekStart: 17, weekEnd: 20, dosage: 2.4, frequency: 'weekly', totalWeeks: 4 },
];

/**
 * Generate dosage schedule based on treatment duration
 */
function generateDosageSchedule(
  treatmentWeeks: number,
  customPhases?: DosagePhase[]
): DosageSchedule {
  const phases = customPhases || STANDARD_SEMAGLUTIDE_SCHEDULE;
  const schedulePhases: DosagePhase[] = [];
  let totalDosage = 0;
  let currentWeek = 1;

  for (const phase of phases) {
    if (currentWeek > treatmentWeeks) break;

    const weeksInPhase = Math.min(
      phase.totalWeeks,
      treatmentWeeks - currentWeek + 1
    );

    const actualPhase: DosagePhase = {
      weekStart: currentWeek,
      weekEnd: currentWeek + weeksInPhase - 1,
      dosage: phase.dosage,
      frequency: phase.frequency,
      totalWeeks: weeksInPhase,
    };

    schedulePhases.push(actualPhase);
    totalDosage += phase.dosage * weeksInPhase;
    currentWeek += weeksInPhase;

    if (currentWeek > treatmentWeeks) break;
  }

  return {
    phases: schedulePhases,
    totalWeeks: treatmentWeeks,
    totalDosage,
  };
}

/**
 * Calculate complete treatment plan with cost breakdown
 */
export function calculateTreatmentPlan(
  request: CalculationRequest
): TreatmentPlan {
  const { treatmentWeeks, pricePerMg, customPhases } = request;

  // Validate inputs
  if (treatmentWeeks <= 0) {
    throw new Error('Treatment weeks must be greater than 0');
  }
  if (pricePerMg <= 0) {
    throw new Error('Price per mg must be greater than 0');
  }
  if (treatmentWeeks > 104) {
    throw new Error('Treatment weeks cannot exceed 2 years (104 weeks)');
  }

  // Generate dosage schedule
  const schedule = generateDosageSchedule(treatmentWeeks, customPhases);

  // Calculate cost breakdown for each phase
  const costBreakdown: CostBreakdown[] = schedule.phases.map((phase, index) => {
    const totalDosageForPhase = phase.dosage * phase.totalWeeks;
    const costPerWeek = phase.dosage * pricePerMg;
    const totalCostForPhase = totalDosageForPhase * pricePerMg;

    return {
      phaseNumber: index + 1,
      weekRange: `${phase.weekStart}-${phase.weekEnd}`,
      dosagePerWeek: phase.dosage,
      weeksInPhase: phase.totalWeeks,
      totalDosageForPhase,
      costPerWeek,
      totalCostForPhase,
    };
  });

  const totalCost = costBreakdown.reduce(
    (sum, breakdown) => sum + breakdown.totalCostForPhase,
    0
  );

  return {
    schedule,
    costBreakdown,
    totalCost,
    totalDuration: schedule.totalWeeks,
    pricePerMg,
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Get standard Semaglutide schedule information
 */
export function getStandardSchedule(): {
  phases: DosagePhase[];
  description: string;
} {
  return {
    phases: STANDARD_SEMAGLUTIDE_SCHEDULE,
    description:
      'Standard Semaglutide titration: 0.25mg (4 weeks) → 0.5mg (4 weeks) → 1.0mg (4 weeks) → 1.7mg (4 weeks) → 2.4mg maintenance',
  };
}

/**
 * Validate custom dosage phases
 */
export function validateCustomPhases(phases: DosagePhase[]): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!Array.isArray(phases) || phases.length === 0) {
    errors.push('Phases must be a non-empty array');
    return { valid: false, errors };
  }

  phases.forEach((phase, index) => {
    if (phase.dosage <= 0) {
      errors.push(`Phase ${index + 1}: dosage must be greater than 0`);
    }
    if (phase.dosage > 5) {
      errors.push(
        `Phase ${index + 1}: dosage exceeds safe maximum (5mg) for Semaglutide`
      );
    }
    if (phase.totalWeeks <= 0) {
      errors.push(`Phase ${index + 1}: totalWeeks must be greater than 0`);
    }
    if (phase.frequency !== 'weekly') {
      errors.push(`Phase ${index + 1}: only weekly frequency is supported`);
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}
