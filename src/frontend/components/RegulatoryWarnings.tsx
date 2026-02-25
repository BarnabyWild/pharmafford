/**
 * Regulatory Warnings Component
 * Displays compliance warnings, regulatory requirements, and controlled substance alerts
 */

import React from 'react';
import { AlertTriangle, AlertCircle, Info, ShieldAlert, Thermometer, FileText } from 'lucide-react';
import { ProductCategory, ControlledSchedule } from '../../types/index';

interface ComplianceWarning {
  severity: 'info' | 'warning' | 'critical';
  message: string;
  code: string;
}

interface RegulatoryWarningsProps {
  warnings: ComplianceWarning[];
  regulatoryNotes?: string[];
  category?: ProductCategory;
  controlledSchedule?: ControlledSchedule;
  requiresApproval?: boolean;
  compliant?: boolean;
  className?: string;
}

export const RegulatoryWarnings: React.FC<RegulatoryWarningsProps> = ({
  warnings,
  regulatoryNotes = [],
  category,
  controlledSchedule,
  requiresApproval = false,
  compliant = true,
  className = ''
}) => {
  // Don't render if there's nothing to show
  if (warnings.length === 0 && regulatoryNotes.length === 0 && !requiresApproval) {
    return null;
  }

  // Separate warnings by severity
  const criticalWarnings = warnings.filter(w => w.severity === 'critical');
  const regularWarnings = warnings.filter(w => w.severity === 'warning');
  const infoItems = warnings.filter(w => w.severity === 'info');

  const getSeverityStyles = (severity: 'info' | 'warning' | 'critical') => {
    switch (severity) {
      case 'critical':
        return {
          container: 'bg-red-50 border-red-200 text-red-900',
          icon: 'text-red-600',
          title: 'text-red-800'
        };
      case 'warning':
        return {
          container: 'bg-yellow-50 border-yellow-200 text-yellow-900',
          icon: 'text-yellow-600',
          title: 'text-yellow-800'
        };
      case 'info':
        return {
          container: 'bg-blue-50 border-blue-200 text-blue-900',
          icon: 'text-blue-600',
          title: 'text-blue-800'
        };
    }
  };

  const getSeverityIcon = (severity: 'info' | 'warning' | 'critical') => {
    switch (severity) {
      case 'critical':
        return <AlertTriangle className="w-5 h-5" />;
      case 'warning':
        return <AlertCircle className="w-5 h-5" />;
      case 'info':
        return <Info className="w-5 h-5" />;
    }
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Overall Compliance Status */}
      {!compliant && (
        <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-red-900 mb-1">Compliance Issues Detected</h3>
              <p className="text-sm text-red-800">
                This order has compliance issues that must be resolved before submission.
                {requiresApproval && " Manual approval will be required."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Approval Required Notice */}
      {compliant && requiresApproval && (
        <div className="bg-amber-50 border border-amber-300 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-amber-900 mb-1">Approval Required</h3>
              <p className="text-sm text-amber-800">
                This order contains prescription medications or controlled substances and requires approval before processing.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Critical Warnings */}
      {criticalWarnings.length > 0 && (
        <div className="space-y-2">
          {criticalWarnings.map((warning, index) => {
            const styles = getSeverityStyles('critical');
            return (
              <div
                key={`critical-${index}`}
                className={`border rounded-lg p-4 ${styles.container}`}
              >
                <div className="flex items-start gap-3">
                  <div className={styles.icon}>
                    {getSeverityIcon('critical')}
                  </div>
                  <div className="flex-1">
                    <h4 className={`font-semibold text-sm ${styles.title}`}>
                      Critical: {warning.code.replace(/_/g, ' ')}
                    </h4>
                    <p className="text-sm mt-1">{warning.message}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Regular Warnings */}
      {regularWarnings.length > 0 && (
        <div className="space-y-2">
          {regularWarnings.map((warning, index) => {
            const styles = getSeverityStyles('warning');
            return (
              <div
                key={`warning-${index}`}
                className={`border rounded-lg p-3 ${styles.container}`}
              >
                <div className="flex items-start gap-3">
                  <div className={styles.icon}>
                    {getSeverityIcon('warning')}
                  </div>
                  <div className="flex-1">
                    <h4 className={`font-semibold text-sm ${styles.title}`}>
                      Warning: {warning.code.replace(/_/g, ' ')}
                    </h4>
                    <p className="text-sm mt-1">{warning.message}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Product Category & Controlled Schedule Alert */}
      {(category === ProductCategory.Rx ||
        category === ProductCategory.Specialty ||
        (controlledSchedule && controlledSchedule !== ControlledSchedule.None)) && (
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-purple-900 mb-2">Regulatory Classification</h3>
              <div className="space-y-1 text-sm text-purple-800">
                {category && (
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Category:</span>
                    <span className="px-2 py-0.5 bg-purple-100 rounded text-purple-900 font-medium">
                      {category}
                    </span>
                  </div>
                )}
                {controlledSchedule && controlledSchedule !== ControlledSchedule.None && (
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Controlled Substance:</span>
                    <span className="px-2 py-0.5 bg-red-100 rounded text-red-900 font-medium">
                      Schedule {controlledSchedule}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Regulatory Notes */}
      {regulatoryNotes.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Thermometer className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-blue-900 mb-2">Regulatory Requirements</h3>
              <ul className="space-y-1.5 text-sm text-blue-800">
                {regulatoryNotes.map((note, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-blue-600 mt-1">•</span>
                    <span>{note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Info Items */}
      {infoItems.length > 0 && (
        <div className="space-y-2">
          {infoItems.map((info, index) => {
            const styles = getSeverityStyles('info');
            return (
              <div
                key={`info-${index}`}
                className={`border rounded-lg p-3 ${styles.container}`}
              >
                <div className="flex items-start gap-3">
                  <div className={styles.icon}>
                    {getSeverityIcon('info')}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">{info.message}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RegulatoryWarnings;
