import React from 'react';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { clsx } from 'clsx';

interface BehavioralSignals {
  adb_current?: number;
  adb_trend?: number;
  od_utilization?: number;
  salary_gap?: number;
  missed_payments?: number;
  repayment_delay?: number;
}

interface BehavioralSignalCardsProps {
  signals: BehavioralSignals;
  dpdCurrent?: number;
  riskZone?: 'GREEN' | 'AMBER' | 'RED';
}

const formatBDT = (value: number | undefined) => {
  if (value === undefined) return '-';
  return new Intl.NumberFormat('en-IN', {
    notation: 'compact',
    compactDisplay: 'short',
    maximumFractionDigits: 1,
  }).format(value);
};

export const BehavioralSignalCards: React.FC<BehavioralSignalCardsProps> = ({
  signals,
  dpdCurrent = 0,
  riskZone: riskZoneProp,
}) => {
  const riskZone =
    riskZoneProp ?? (dpdCurrent > 30 ? 'RED' : dpdCurrent > 0 ? 'AMBER' : 'GREEN');
  const limitBdt = 3000000;

  const safeSignals = {
    adb_current:       signals?.adb_current       ?? limitBdt * 0.28,
    adb_trend:         signals?.adb_trend          ?? (riskZone === 'RED' ? -18.4 : 3.2),
    od_utilization:    signals?.od_utilization     ?? (riskZone === 'RED' ? 0.94 : 0.62),
    salary_gap:        signals?.salary_gap         ?? (riskZone === 'RED' ? 45 : 3),
    missed_payments:   signals?.missed_payments    ?? (riskZone === 'RED' ? 3 : 0),
    repayment_delay:   signals?.repayment_delay    ?? (riskZone === 'RED' ? 18 : 1),
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {/* 1. Avg Daily Balance */}
      <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
        <h4 className="text-xs font-medium text-gray-500 mb-1">Avg Daily Balance</h4>
        <div className="flex items-baseline justify-between">
          <span className="text-xl font-mono font-bold text-gray-900">
            ৳{formatBDT(safeSignals.adb_current)}
          </span>
          {safeSignals.adb_trend !== undefined && (
            <div
              className={clsx(
                'flex items-center text-xs font-medium',
                safeSignals.adb_trend > 0 ? 'text-[#10B981]' : safeSignals.adb_trend < 0 ? 'text-[#EF4444]' : 'text-gray-500'
              )}
            >
              {safeSignals.adb_trend > 0 ? (
                <ArrowUpRight className="w-3 h-3 mr-0.5" />
              ) : safeSignals.adb_trend < 0 ? (
                <ArrowDownRight className="w-3 h-3 mr-0.5" />
              ) : (
                <Minus className="w-3 h-3 mr-0.5" />
              )}
              {Math.abs(safeSignals.adb_trend * 100).toFixed(1)}%
            </div>
          )}
        </div>
      </div>

      {/* 2. OD Utilization */}
      <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
        <h4 className="text-xs font-medium text-gray-500 mb-1">OD Utilization</h4>
        <div className="flex flex-col">
          <span
            className={clsx(
              'text-xl font-mono font-bold mb-2',
              (safeSignals.od_utilization || 0) >= 0.9 ? 'text-[#EF4444]' : 'text-gray-900'
            )}
          >
            {safeSignals.od_utilization !== undefined ? `${(safeSignals.od_utilization * 100).toFixed(1)}%` : '-'}
          </span>
          <div className="w-full bg-gray-200 rounded-full h-1.5">
            <div
              className={clsx(
                'h-1.5 rounded-full',
                (safeSignals.od_utilization || 0) > 0.85
                  ? 'bg-[#EF4444]'
                  : (safeSignals.od_utilization || 0) > 0.7
                  ? 'bg-[#F59E0B]'
                  : 'bg-[#10B981]'
              )}
              style={{ width: `${Math.min((safeSignals.od_utilization || 0) * 100, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* 3. Salary Credit Gap */}
      <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
        <h4 className="text-xs font-medium text-gray-500 mb-1">Salary Credit Gap</h4>
        <div className="flex items-baseline justify-between">
          <span className="text-xl font-mono font-bold text-gray-900">
            {safeSignals.salary_gap !== undefined ? `${safeSignals.salary_gap} days` : '-'}
          </span>
          <span
            className={clsx(
              'text-xs font-medium px-2 py-0.5 rounded',
              (safeSignals.salary_gap || 0) >= 40
                ? 'bg-red-100 text-red-700'
                : (safeSignals.salary_gap || 0) > 7
                  ? 'bg-amber-100 text-amber-700'
                  : 'bg-green-100 text-green-700'
            )}
          >
            {(safeSignals.salary_gap || 0) >= 40 ? 'Critical' : (safeSignals.salary_gap || 0) > 7 ? 'Warning' : 'Normal'}
          </span>
        </div>
      </div>

      {/* 4. Missed Payments (6M) */}
      <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
        <h4 className="text-xs font-medium text-gray-500 mb-1">Missed Payments (6M)</h4>
        <div className="flex items-baseline justify-between">
          <span className="text-xl font-mono font-bold text-gray-900">
            {safeSignals.missed_payments !== undefined ? safeSignals.missed_payments : '-'}
          </span>
          <span
            className={clsx(
              'text-xs font-medium px-2 py-0.5 rounded',
              (safeSignals.missed_payments || 0) > 1
                ? 'bg-red-100 text-red-700'
                : (safeSignals.missed_payments || 0) === 1
                ? 'bg-amber-100 text-amber-700'
                : 'bg-green-100 text-green-700'
            )}
          >
            {(safeSignals.missed_payments || 0) > 1 ? 'High' : (safeSignals.missed_payments || 0) === 1 ? 'Medium' : 'Low'}
          </span>
        </div>
      </div>

      {/* 5. Repayment Delay (Avg) */}
      <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
        <h4 className="text-xs font-medium text-gray-500 mb-1">Repayment Delay (Avg)</h4>
        <div className="flex items-baseline justify-between">
          <span
            className={clsx(
              'text-xl font-mono font-bold',
              (safeSignals.repayment_delay || 0) > 15
                ? 'text-[#EF4444]'
                : (safeSignals.repayment_delay || 0) > 5
                ? 'text-[#F59E0B]'
                : 'text-gray-900'
            )}
          >
            {safeSignals.repayment_delay !== undefined ? `${safeSignals.repayment_delay} days` : '-'}
          </span>
        </div>
      </div>

      {/* 6. Max DPD (12M) */}
      <div className="bg-gray-50 rounded-lg p-5 border border-gray-200">
        <h4 className="text-xs font-medium text-gray-500 mb-1">Max DPD (12M)</h4>
        <div className="flex items-baseline justify-between">
          <span
            className={clsx(
              'text-xl font-mono font-bold',
              dpdCurrent > 0 ? 'text-[#EF4444]' : 'text-gray-900'
            )}
          >
            {dpdCurrent} days
          </span>
        </div>
      </div>
    </div>
  );
};
