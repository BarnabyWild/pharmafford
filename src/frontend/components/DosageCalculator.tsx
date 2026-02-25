/**
 * Dosage Calculator Component
 * Interactive UI for calculating Semaglutide dosage escalation and costs
 */

import React, { useState, useEffect } from 'react';
import {
  generateDosageSchedule,
  calculateTreatmentCost,
  generateWeeklyTimeline,
  formatDosage,
  formatCurrency,
  STANDARD_SEMAGLUTIDE_SCHEDULE,
  type TreatmentPlan,
} from '../utils/dosageCalculations';

interface DosageCalculatorProps {
  defaultWeeks?: number;
  defaultPricePerMg?: number;
}

export default function DosageCalculator({
  defaultWeeks = 20,
  defaultPricePerMg = 10.0,
}: DosageCalculatorProps) {
  const [treatmentWeeks, setTreatmentWeeks] = useState(defaultWeeks);
  const [pricePerMg, setPricePerMg] = useState(defaultPricePerMg);
  const [treatmentPlan, setTreatmentPlan] = useState<TreatmentPlan | null>(
    null
  );
  const [showTimeline, setShowTimeline] = useState(false);

  // Calculate treatment plan when inputs change
  useEffect(() => {
    if (treatmentWeeks > 0 && pricePerMg > 0) {
      const schedule = generateDosageSchedule(treatmentWeeks);
      const plan = calculateTreatmentCost(schedule, pricePerMg);
      setTreatmentPlan(plan);
    }
  }, [treatmentWeeks, pricePerMg]);

  const handleWeeksChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (value > 0 && value <= 104) {
      setTreatmentWeeks(value);
    }
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    if (value > 0) {
      setPricePerMg(value);
    }
  };

  const timeline = treatmentPlan
    ? generateWeeklyTimeline(treatmentPlan.schedule)
    : [];

  return (
    <div className="bg-white rounded-lg shadow-md p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        Semaglutide Dosage Escalation Calculator
      </h2>

      {/* Input Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div>
          <label
            htmlFor="treatmentWeeks"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Treatment Duration (weeks)
          </label>
          <input
            id="treatmentWeeks"
            type="number"
            min="1"
            max="104"
            value={treatmentWeeks}
            onChange={handleWeeksChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <p className="text-xs text-gray-500 mt-1">Maximum 104 weeks (2 years)</p>
        </div>

        <div>
          <label
            htmlFor="pricePerMg"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Price per mg ($)
          </label>
          <input
            id="pricePerMg"
            type="number"
            min="0.01"
            step="0.01"
            value={pricePerMg}
            onChange={handlePriceChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <p className="text-xs text-gray-500 mt-1">
            Cost per milligram of Semaglutide
          </p>
        </div>
      </div>

      {/* Standard Schedule Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <h3 className="text-sm font-semibold text-blue-800 mb-2">
          Standard Titration Schedule
        </h3>
        <div className="text-sm text-blue-700 space-y-1">
          {STANDARD_SEMAGLUTIDE_SCHEDULE.map((phase, index) => (
            <div key={index}>
              Weeks {phase.weekStart}-{phase.weekEnd}:{' '}
              <strong>{formatDosage(phase.dosage)}</strong> weekly
            </div>
          ))}
        </div>
      </div>

      {/* Cost Summary */}
      {treatmentPlan && (
        <div className="bg-gradient-to-r from-green-50 to-blue-50 border border-green-200 rounded-lg p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Treatment Summary
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-600">Total Duration</p>
              <p className="text-2xl font-bold text-gray-800">
                {treatmentPlan.totalDuration} weeks
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Dosage</p>
              <p className="text-2xl font-bold text-gray-800">
                {formatDosage(treatmentPlan.schedule.totalDosage)}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Estimated Total Cost</p>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(treatmentPlan.totalCost)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Phase Breakdown Table */}
      {treatmentPlan && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Phase-by-Phase Breakdown
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Phase
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Weeks
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Dosage/Week
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Cost/Week
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Phase Total
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {treatmentPlan.costEstimates.map((estimate, index) => {
                  const phase = treatmentPlan.schedule.phases[index];
                  return (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                        Phase {index + 1}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        {phase.weekStart}-{phase.weekEnd}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {formatDosage(estimate.dosagePerWeek)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {formatCurrency(estimate.costPerWeek)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-semibold text-gray-900">
                        {formatCurrency(estimate.totalCostForPhase)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-gray-50">
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-3 text-right text-sm font-semibold text-gray-900"
                  >
                    Total Cost:
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-bold text-green-600">
                    {formatCurrency(treatmentPlan.totalCost)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* Weekly Timeline Toggle */}
      {treatmentPlan && timeline.length > 0 && (
        <div>
          <button
            onClick={() => setShowTimeline(!showTimeline)}
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors mb-4"
          >
            {showTimeline ? 'Hide' : 'Show'} Week-by-Week Timeline
          </button>

          {showTimeline && (
            <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">
                Weekly Dosage Timeline
              </h4>
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
                {timeline.map((item) => (
                  <div
                    key={item.week}
                    className="bg-white border border-gray-200 rounded p-2 text-center"
                  >
                    <div className="text-xs text-gray-500 mb-1">
                      Week {item.week}
                    </div>
                    <div className="text-sm font-semibold text-gray-900">
                      {formatDosage(item.dosage)}
                    </div>
                    <div className="text-xs text-blue-600">
                      Phase {item.phase}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
