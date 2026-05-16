import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceArea,
  ResponsiveContainer,
} from 'recharts';
import { clsx } from 'clsx';

export interface UtilizationChartProps {
  utilizationHistory: Array<{ month: string; utilization_pct: number }>;
  /** Smaller chart for CLO comparison cards (~6 months) */
  compact?: boolean;
}

const GREEN = '#10B981';
const AMBER = '#F59E0B';
const RED = '#EF4444';
const TEAL = '#0D9488';

/** Values may arrive as ratios (0–1) from API or percentages (0–100). */
function toChartPct(raw: number): number {
  if (Number.isNaN(raw) || raw === undefined) return 0;
  let v = raw;
  if (v <= 1.5 && v >= -0.01) v *= 100;
  return Math.min(100, Math.max(0, v));
}

function dotColor(v: number) {
  if (v > 85) return RED;
  if (v > 75) return AMBER;
  return TEAL;
}

export const UtilizationChart: React.FC<UtilizationChartProps> = ({ utilizationHistory, compact = false }) => {
  const normalized = utilizationHistory.map((d) => ({
    ...d,
    utilization_pct: toChartPct(d.utilization_pct),
  }));

  const { x0, x1, lineColor } = useMemo(() => {
    if (!normalized.length) {
      return { x0: undefined as string | undefined, x1: undefined as string | undefined, lineColor: TEAL };
    }
    const x0Inner = normalized[0].month;
    const x1Inner = normalized[normalized.length - 1].month;
    const last = normalized[normalized.length - 1].utilization_pct;
    const lineColorInner = last > 85 ? RED : last > 75 ? AMBER : TEAL;
    return { x0: x0Inner, x1: x1Inner, lineColor: lineColorInner };
  }, [normalized]);

  if (!normalized.length) {
    return (
      <div
        className={clsx(
          'w-full flex items-center justify-center text-xs text-gray-400',
          compact ? 'h-[88px]' : 'h-[180px]'
        )}
      >
        No utilization data
      </div>
    );
  }

  const outerH = compact ? 'h-[88px]' : 'h-[180px]';

  return (
    <div className={clsx('w-full flex gap-1', outerH)}>
      <div className="flex-1 min-w-0 h-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={normalized} margin={{ top: 10, right: 4, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
            {x0 !== undefined && x1 !== undefined && (
              <>
                <ReferenceArea x1={x0} x2={x1} y1={0} y2={75} fill={GREEN} fillOpacity={0.05} strokeOpacity={0} />
                <ReferenceArea x1={x0} x2={x1} y1={75} y2={85} fill={AMBER} fillOpacity={0.05} strokeOpacity={0} />
                <ReferenceArea x1={x0} x2={x1} y1={85} y2={100} fill={RED} fillOpacity={0.05} strokeOpacity={0} />
              </>
            )}
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: '#6B7280' }}
              dy={5}
            />
            <YAxis
              domain={[0, 100]}
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: '#6B7280' }}
              tickFormatter={(val) => `${val}%`}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const row = payload[0].payload as { month: string; utilization_pct: number };
                  return (
                    <div className="bg-white border border-gray-200 shadow-md rounded p-2 text-xs">
                      <p className="font-semibold text-gray-900 mb-1">{row.month}</p>
                      <p className="font-mono font-medium" style={{ color: dotColor(row.utilization_pct) }}>
                        {row.utilization_pct}% utilization
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Line
              type="monotone"
              dataKey="utilization_pct"
              stroke={lineColor}
              strokeWidth={2}
              dot={(props: Record<string, unknown>) => {
                const cx = props.cx as number | undefined;
                const cy = props.cy as number | undefined;
                const payload = props.payload as { utilization_pct: number } | undefined;
                if (cx == null || cy == null || !payload) return <g />;
                const fill = dotColor(payload.utilization_pct);
                return <circle cx={cx} cy={cy} r={4} fill={fill} stroke="#fff" strokeWidth={1} />;
              }}
              activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div
        className={clsx(
          'shrink-0 flex flex-col justify-between py-2 px-1 border-l border-gray-100 text-[9px] text-gray-600 leading-tight',
          compact ? 'w-[54px]' : 'w-[72px]'
        )}
      >
        <span className="font-semibold text-emerald-700/90 pl-0.5">Healthy</span>
        <span className="font-semibold text-amber-600/90 pl-0.5 text-center">Monitor</span>
        <span className="font-semibold text-red-600/90 pl-0.5">Freeze Zone</span>
      </div>
    </div>
  );
};
