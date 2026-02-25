/**
 * ColdChainIndicator Component
 * Displays cold chain compliance status and temperature monitoring for biologics
 */

import { useEffect, useState } from 'react';
import { Thermometer, AlertCircle, CheckCircle, Clock } from 'lucide-react';

interface ColdChainComplianceReport {
  compliant: number;
  nonCompliant: number;
  totalItems: number;
  complianceRate: number;
  items: Array<{
    id: string;
    productName?: string;
    lotNumber: string;
    coldChainCompliant: boolean;
    lastTempCheck?: Date;
    currentTemp?: number;
    tempExcursions?: number;
  }>;
}

interface ColdChainIndicatorProps {
  inventoryId?: string;
  showDetails?: boolean;
  compact?: boolean;
}

export default function ColdChainIndicator({
  inventoryId,
  showDetails = true,
  compact = false
}: ColdChainIndicatorProps) {
  const [report, setReport] = useState<ColdChainComplianceReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchComplianceReport();

    // Auto-refresh every 5 minutes for real-time monitoring
    const interval = setInterval(fetchComplianceReport, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchComplianceReport = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:3000/api/inventory/semaglutide/cold-chain/compliance');
      const result = await response.json();

      if (result.status === 'success') {
        setReport(result.data);
      } else {
        setError(result.error || 'Failed to fetch compliance report');
      }
    } catch (err) {
      setError('Failed to connect to server');
    } finally {
      setLoading(false);
    }
  };

  const getComplianceColor = (rate: number) => {
    if (rate >= 98) return 'text-green-600';
    if (rate >= 95) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getComplianceBgColor = (rate: number) => {
    if (rate >= 98) return 'bg-green-50';
    if (rate >= 95) return 'bg-yellow-50';
    return 'bg-red-50';
  };

  const formatTemperature = (temp: number) => {
    return `${temp.toFixed(1)}°C (${(temp * 9/5 + 32).toFixed(1)}°F)`;
  };

  const formatTimeSince = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - new Date(date).getTime();
    const diffMins = Math.floor(diffMs / 60000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;

    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;

    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  };

  if (loading) {
    return (
      <div className={`bg-white rounded-lg shadow-md p-${compact ? '4' : '6'}`}>
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-1/3"></div>
          <div className="h-20 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`bg-white rounded-lg shadow-md p-${compact ? '4' : '6'}`}>
        <div className="flex items-center text-red-600">
          <AlertCircle className="w-5 h-5 mr-2" />
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!report) {
    return null;
  }

  if (compact) {
    const complianceColor = getComplianceColor(report.complianceRate);
    return (
      <div className="bg-white rounded-lg shadow-md p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <Thermometer className={`w-5 h-5 mr-2 ${complianceColor}`} />
            <div>
              <p className="text-sm font-medium text-gray-700">Cold Chain Compliance</p>
              <p className={`text-lg font-bold ${complianceColor}`}>
                {report.complianceRate.toFixed(1)}%
              </p>
            </div>
          </div>
          {report.complianceRate >= 98 ? (
            <CheckCircle className="w-6 h-6 text-green-600" />
          ) : (
            <AlertCircle className="w-6 h-6 text-orange-600" />
          )}
        </div>
      </div>
    );
  }

  const complianceColor = getComplianceColor(report.complianceRate);
  const bgColor = getComplianceBgColor(report.complianceRate);

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900 flex items-center">
          <Thermometer className="w-6 h-6 mr-2 text-blue-600" />
          Cold Chain Compliance
        </h3>
        <button
          onClick={fetchComplianceReport}
          className="text-sm text-blue-600 hover:text-blue-800 font-medium"
        >
          Refresh
        </button>
      </div>

      {/* Compliance Overview */}
      <div className={`${bgColor} rounded-lg p-6 mb-6`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-gray-600 mb-1">Overall Compliance Rate</p>
            <p className={`text-4xl font-bold ${complianceColor}`}>
              {report.complianceRate.toFixed(1)}%
            </p>
          </div>
          {report.complianceRate >= 98 ? (
            <CheckCircle className="w-12 h-12 text-green-600" />
          ) : (
            <AlertCircle className="w-12 h-12 text-orange-600" />
          )}
        </div>

        <div className="grid grid-cols-3 gap-4 mt-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{report.totalItems}</p>
            <p className="text-xs text-gray-600">Total Items</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{report.compliant}</p>
            <p className="text-xs text-gray-600">Compliant</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">{report.nonCompliant}</p>
            <p className="text-xs text-gray-600">Non-Compliant</p>
          </div>
        </div>
      </div>

      {/* Temperature Requirements Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <h4 className="font-semibold text-blue-900 mb-2 flex items-center">
          <Thermometer className="w-4 h-4 mr-2" />
          Semaglutide Storage Requirements
        </h4>
        <p className="text-sm text-blue-800">
          Must be stored refrigerated at 2-8°C (36-46°F). Do not freeze. Protect from light.
        </p>
        <p className="text-xs text-blue-700 mt-2">
          Temperature excursions may compromise product efficacy and patient safety.
        </p>
      </div>

      {/* Non-Compliant Items Details */}
      {showDetails && report.items.length > 0 && (
        <div>
          <h4 className="font-semibold text-gray-900 mb-4 flex items-center">
            <AlertCircle className="w-5 h-5 mr-2 text-orange-600" />
            Non-Compliant Items Requiring Attention
          </h4>
          <div className="space-y-3">
            {report.items.map((item) => (
              <div key={item.id} className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <AlertCircle className="w-4 h-4 mr-2 text-red-600" />
                      <span className="font-semibold text-gray-900">
                        {item.productName || 'Semaglutide'}
                      </span>
                      <span className="ml-2 text-sm text-gray-600">
                        Lot: {item.lotNumber}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-4 text-sm">
                      {item.currentTemp !== undefined && (
                        <div>
                          <span className="text-gray-600">Current Temp:</span>
                          <span className={`ml-2 font-medium ${
                            item.currentTemp >= 2 && item.currentTemp <= 8
                              ? 'text-green-600'
                              : 'text-red-600'
                          }`}>
                            {formatTemperature(item.currentTemp)}
                          </span>
                        </div>
                      )}

                      {item.lastTempCheck && (
                        <div>
                          <span className="text-gray-600">Last Check:</span>
                          <span className="ml-2 font-medium text-gray-900 flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            {formatTimeSince(item.lastTempCheck)}
                          </span>
                        </div>
                      )}

                      {item.tempExcursions !== undefined && item.tempExcursions > 0 && (
                        <div>
                          <span className="text-gray-600">Excursions:</span>
                          <span className="ml-2 font-medium text-red-600">
                            {item.tempExcursions}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-red-200">
                  <p className="text-xs text-red-700 font-medium">
                    ⚠️ Action Required: Verify product integrity and document temperature excursion.
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Compliant Message */}
      {showDetails && report.items.length === 0 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center text-green-800">
            <CheckCircle className="w-5 h-5 mr-2" />
            <p className="font-medium">All inventory items are cold chain compliant</p>
          </div>
          <p className="text-sm text-green-700 mt-2 ml-7">
            Temperature monitoring is active and all items are within acceptable range.
          </p>
        </div>
      )}
    </div>
  );
}
