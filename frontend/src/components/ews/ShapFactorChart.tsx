import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

interface ShapFactorItem {
  factor: string;
  label: string;
  value: number;
  direction: string;
  context?: string;
}

interface ShapFactorChartProps {
  factors: ShapFactorItem[];
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const isPositive = data.direction === 'positive';
    return (
      <div className="bg-white border border-gray-200 p-3 rounded-lg shadow-lg max-w-xs">
        <p className="text-sm font-bold text-gray-900 mb-1">{data.label}</p>
        {data.context && <p className="text-xs text-gray-500 mb-2 italic">{data.context}</p>}
        <p className="text-xs text-gray-600 mb-2">Internal feature: <code className="bg-gray-100 px-1 rounded">{data.factor}</code></p>
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">Impact on Stress Score:</span>
          <span className={`text-sm font-mono font-bold ${isPositive ? 'text-[#EF4444]' : 'text-[#00B4D8]'}`}>
            {isPositive ? '+' : ''}{(data.value * 100).toFixed(1)}%
          </span>
        </div>
      </div>
    );
  }
  return null;
};

const CustomYAxisTick = (props: any) => {
  const { x, y, payload, data } = props;
  const factor = data.find((d: any) => d.label === payload.value);
  
  return (
    <g transform={`translate(${x},${y})`}>
      <text x={0} y={-4} dy={0} textAnchor="end" fill="#374151" fontSize={11} fontWeight={500}>
        {payload.value}
      </text>
      {factor?.context && (
        <text x={0} y={10} dy={0} textAnchor="end" fill="#6B7280" fontSize={10}>
          {factor.context}
        </text>
      )}
    </g>
  );
};

const INLINE_LABELS: Record<string, string> = {
  od_utilization_current:  'OD Utilization (Current)',
  adb_3m_trend:            'Avg Daily Balance Trend (3M)',
  salary_credit_gap:       'Salary Credit Gap (Days)',
  missed_payment_count_6m: 'Missed Payments (6M)',
  repayment_delay_avg:     'Avg Repayment Delay',
  dpd_history_max_12m:     'Max DPD (12 Months)',
  credit_turnover_trend:   'Credit Turnover Trend',
  od_utilization_trend:    'OD Utilization Trend',
  card_spend_velocity_3m:  'Card Spend Velocity',
  adb_3m_avg:              'Avg Daily Balance (3M)',
  inward_outward_ratio:    'Inward/Outward Cash Ratio',
  repayment_consistency:   'Repayment Consistency',
  facility_tenure_months:  'Facility Tenure (Months)',
  product_count:           'Products Held',
};

const displayLabel = (factor: {factor: string, label: string}) =>
  factor.label && factor.label !== factor.factor
    ? factor.label
    : (INLINE_LABELS[factor.factor] ?? factor.factor);

const generateContext = (shapValue: number): string => {
  const dir = shapValue > 0 ? 'Increasing' : 'Reducing';
  const pts = (Math.abs(shapValue) * 100).toFixed(1);
  return `${dir} stress score by ${pts} points`;
};

export const ShapFactorChart: React.FC<ShapFactorChartProps> = ({ factors }) => {
  // Sort by absolute value to show most impactful first
  const sortedFactors = [...factors].sort((a, b) => Math.abs(b.value) - Math.abs(a.value)).slice(0, 3).map(f => ({
    ...f,
    label: displayLabel(f as any),
    context: f.context ?? generateContext(f.value)
  }));

  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          layout="vertical"
          data={sortedFactors}
          margin={{ top: 10, right: 30, left: 10, bottom: 0 }}
          barSize={24}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
          <XAxis 
            type="number" 
            axisLine={false} 
            tickLine={false}
            tick={{ fontSize: 12, fill: '#6B7280', fontFamily: 'DM Mono' }}
            tickFormatter={(val) => `${(val * 100).toFixed(0)}%`}
          />
          <YAxis 
            dataKey="label" 
            type="category" 
            axisLine={false} 
            tickLine={false}
            width={160}
            tick={(props) => <CustomYAxisTick {...props} data={sortedFactors} />}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#F3F4F6' }} />
          <Bar dataKey="value" radius={[0, 4, 4, 0]}>
            {sortedFactors.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.direction === 'positive' ? '#EF4444' : '#00B4D8'} 
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
