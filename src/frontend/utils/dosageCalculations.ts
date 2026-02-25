/**
 * Dosage calculation utilities for Semaglutide titration schedule
 */

export interface DosagePhase {
  weekStart: number;
  weekEnd: number;
  dosage: number; // in mg
  frequency: 'weekly';
  totalWeeks: number;
}

export interface DosageSchedule {
  phases: DosagePhase[];
  totalWeeks: number;
  totalDosage: number; // cumulative mg over entire treatment
}

export interface CostEstimate {
  phaseWeeks: number;
  dosagePerWeek: number;
  totalDosageForPhase: number;
  costPerWeek: number;
  totalCostForPhase: number;
}

export interface TreatmentPlan {
  schedule: DosageSchedule;
  costEstimates: CostEstimate[];
  totalCost: number;
  totalDuration: number; // in weeks
}

/**
 * Standard Semaglutide titration schedule
 * 0.25mg weekly for 4 weeks → 0.5mg for 4 weeks → 1mg for 4 weeks →
 * 1.7mg for 4 weeks → 2.4mg maintenance
 */
export const STANDARD_SEMAGLUTIDE_SCHEDULE: DosagePhase[] = [
  { weekStart: 1, weekEnd: 4, dosage: 0.25, frequency: 'weekly', totalWeeks: 4 },
  { weekStart: 5, weekEnd: 8, dosage: 0.5, frequency: 'weekly', totalWeeks: 4 },
  { weekStart: 9, weekEnd: 12, dosage: 1.0, frequency: 'weekly', totalWeeks: 4 },
  { weekStart: 13, weekEnd: 16, dosage: 1.7, frequency: 'weekly', totalWeeks: 4 },
  { weekStart: 17, weekEnd: 20, dosage: 2.4, frequency: 'weekly', totalWeeks: 4 },
];

/**
 * Generate complete dosage schedule based on treatment duration
 */
export function generateDosageSchedule(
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
 * Calculate cost estimates for each phase and total treatment
 */
export function calculateTreatmentCost(
  schedule: DosageSchedule,
  pricePerMg: number
): TreatmentPlan {
  const costEstimates: CostEstimate[] = schedule.phases.map((phase) => {
    const totalDosageForPhase = phase.dosage * phase.totalWeeks;
    const costPerWeek = phase.dosage * pricePerMg;
    const totalCostForPhase = totalDosageForPhase * pricePerMg;

    return {
      phaseWeeks: phase.totalWeeks,
      dosagePerWeek: phase.dosage,
      totalDosageForPhase,
      costPerWeek,
      totalCostForPhase,
    };
  });

  const totalCost = costEstimates.reduce(
    (sum, estimate) => sum + estimate.totalCostForPhase,
    0
  );

  return {
    schedule,
    costEstimates,
    totalCost,
    totalDuration: schedule.totalWeeks,
  };
}

/**
 * Generate week-by-week timeline for display
 */
export function generateWeeklyTimeline(schedule: DosageSchedule): Array<{
  week: number;
  dosage: number;
  phase: number;
}> {
  const timeline: Array<{ week: number; dosage: number; phase: number }> = [];

  schedule.phases.forEach((phase, phaseIndex) => {
    for (let week = phase.weekStart; week <= phase.weekEnd; week++) {
      timeline.push({
        week,
        dosage: phase.dosage,
        phase: phaseIndex + 1,
      });
    }
  });

  return timeline;
}

/**
 * Calculate total cost for a specific treatment duration
 */
export function calculateTotalCost(
  treatmentWeeks: number,
  pricePerMg: number,
  customPhases?: DosagePhase[]
): number {
  const schedule = generateDosageSchedule(treatmentWeeks, customPhases);
  return schedule.totalDosage * pricePerMg;
}

/**
 * Format dosage for display
 */
export function formatDosage(dosage: number): string {
  return `${dosage.toFixed(2)}mg`;
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
