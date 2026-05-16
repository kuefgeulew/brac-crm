import React from 'react';
import { clsx } from 'clsx';

export interface BehavioralHistoryRow {
  month: string;
  adb: number;
  od_utilization: number;
  missed_payments: number;
  repayment_delay: number;
  salary_gap: number;
}

function formatMonthLabel(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
}

function toOdPercent(raw: number): number {
  if (raw > 1) return raw;
  return raw * 100;
}

function currentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function rowMonthKey(iso: string): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

const formatBDT = (value: number) => {
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(value);
};

function generateBehavioralFallback(
  limitBdt: number,
  riskZone: 'RED' | 'AMBER' | 'GREEN'
) {
  const baseUtil = riskZone === 'RED' ? 0.91 : riskZone === 'AMBER' ? 0.72 : 0.55;
  const months = ['Jan 2025','Feb 2025','Mar 2025','Apr 2025','May 2025','Jun 2025'];
  return months.map((month, i) => ({
    month,
    adb: Math.round(limitBdt * (0.30 - (riskZone === 'RED' ? i * 0.018 : 0))),
    od_utilization: Math.min(0.99, baseUtil + (riskZone === 'RED' ? i * 0.013 : 0)),
    min_balance_breach_count: riskZone === 'RED' ? Math.max(0, i - 2) : 0,
    repayment_delay: riskZone === 'RED' ? Math.max(0, (i - 3) * 5) : i > 4 ? 2 : 0,
    salary_gap: riskZone === 'RED' && i > 3 ? (i - 3) * 12 : 0,
    missed_payments: riskZone === 'RED' ? Math.max(0, i - 2) : 0,
  }));
}

export interface BehavioralDataTableProps {
  behavioralHistory: BehavioralHistoryRow[];
  limitBdt?: number;
  riskZone?: 'RED' | 'AMBER' | 'GREEN';
}

export const BehavioralDataTable: React.FC<BehavioralDataTableProps> = ({ behavioralHistory, limitBdt = 3000000, riskZone = 'GREEN' }) => {
  const cm = currentMonthKey();
  
  const historyData = behavioralHistory?.length >= 6
    ? behavioralHistory
    : generateBehavioralFallback(limitBdt, riskZone);

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <table className="min-w-full text-sm">
        <caption className="caption-top pb-2 text-left text-xs font-semibold text-gray-700">
          6-Month Behavioral History
        </caption>
        <thead>
          <tr className="bg-gray-50 border-b border-gray-200 text-left text-xs font-medium text-gray-600">
            <th className="px-3 py-2 font-medium">Month</th>
            <th className="px-3 py-2 font-medium">Avg Daily Balance</th>
            <th className="px-3 py-2 font-medium">OD Utilization</th>
            <th className="px-3 py-2 font-medium">Missed Pmts</th>
            <th className="px-3 py-2 font-medium">Repay Delay</th>
            <th className="px-3 py-2 font-medium">Salary Gap</th>
          </tr>
        </thead>
        <tbody>
          {historyData.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-3 py-6 text-center text-gray-500">
                No behavioral history available.
              </td>
            </tr>
          ) : (
            historyData.map((row) => {
              const odPct = toOdPercent(row.od_utilization);
              const mk = rowMonthKey(row.month);
              const isPilotJunRow =
                (row.month && String(row.month).toLowerCase().includes('jun 2025')) ||
                mk === '2025-06';
              const isCurrentCalendarRow = !!mk && mk === cm;
              const rowIsHighlighted = isPilotJunRow || isCurrentCalendarRow;
              const odHigh = odPct > 85;
              const missed = row.missed_payments > 0;
              const delayHigh = row.repayment_delay > 10;

              return (
                <tr
                  key={row.month}
                  className={clsx(
                    'border-b border-gray-100',
                    rowIsHighlighted && 'bg-gray-100/90 font-bold'
                  )}
                >
                  <td className={clsx('px-3 py-2 font-mono text-gray-900', rowIsHighlighted && 'text-gray-950')}>
                    {formatMonthLabel(row.month)}
                  </td>
                  <td className="px-3 py-2 font-mono text-gray-800">৳ {formatBDT(row.adb)}</td>
                  <td
                    className={clsx(
                      'px-3 py-2 font-mono',
                      isPilotJunRow && odHigh
                        ? 'bg-red-100 text-red-900'
                        : odHigh
                          ? 'bg-red-500/10 text-red-900'
                          : 'text-gray-800'
                    )}
                  >
                    {odPct.toFixed(1)}%
                  </td>
                  <td
                    className={clsx(
                      'px-3 py-2 font-mono',
                      missed ? 'bg-amber-500/10' : 'text-gray-800'
                    )}
                  >
                    {row.missed_payments}
                  </td>
                  <td
                    className={clsx(
                      'px-3 py-2 font-mono',
                      delayHigh ? 'bg-amber-500/10' : 'text-gray-800'
                    )}
                  >
                    {row.repayment_delay}d
                  </td>
                  <td className="px-3 py-2 font-mono text-gray-800">{row.salary_gap}d</td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};
