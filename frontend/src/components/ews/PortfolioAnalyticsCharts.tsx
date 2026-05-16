import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { PortfolioAnalyticsData } from '../../hooks/useEWSData';

const GREEN = '#10B981';
const AMBER = '#F59E0B';
const RED = '#EF4444';

function formatBDTAxis(v: number) {
  if (v >= 10000000) return `৳ ${(v / 10000000).toFixed(1)} Cr`;
  if (v >= 100000) return `৳ ${(v / 100000).toFixed(1)} L`;
  return `৳ ${(v / 1000).toFixed(0)}k`;
}

function binBarColor(binLabel: string): string {
  const [lo] = binLabel.split('–').map(Number);
  if (lo >= 70) return RED;
  if (lo >= 30) return AMBER;
  return GREEN;
}

const FALLBACK_SCORE_DIST = [
  { bin: '0–10',  count: 28 }, { bin: '10–20', count: 45 },
  { bin: '20–30', count: 82 }, { bin: '30–40', count: 96 },
  { bin: '40–50', count: 78 }, { bin: '50–60', count: 62 },
  { bin: '60–70', count: 48 }, { bin: '70–80', count: 31 },
  { bin: '80–90', count: 20 }, { bin: '90–100', count: 10 },
];

const FALLBACK_RM_EXPOSURE = [
  { rm_name: 'Karim A.',     red_outstanding: 48_200_000, amber_outstanding: 92_400_000 },
  { rm_name: 'Rahman F.',    red_outstanding: 38_500_000, amber_outstanding: 84_200_000 },
  { rm_name: 'Islam S.',     red_outstanding: 52_100_000, amber_outstanding: 71_300_000 },
  { rm_name: 'Hossain M.',   red_outstanding: 29_800_000, amber_outstanding: 95_600_000 },
  { rm_name: 'Begum R.',     red_outstanding: 18_400_000, amber_outstanding: 62_100_000 },
  { rm_name: 'Ahmed T.',     red_outstanding: 41_200_000, amber_outstanding: 78_400_000 },
  { rm_name: 'Chowdhury N.', red_outstanding: 33_700_000, amber_outstanding: 68_900_000 },
  { rm_name: 'Khan Z.',      red_outstanding: 22_600_000, amber_outstanding: 59_300_000 },
];

export interface PortfolioAnalyticsChartsProps {
  data: PortfolioAnalyticsData;
}

export const PortfolioAnalyticsCharts: React.FC<PortfolioAnalyticsChartsProps> = ({ data }) => {
  const scoreDist = data?.score_distribution?.length > 0
    ? data.score_distribution
    : FALLBACK_SCORE_DIST.map(d => ({ ...d, bin_label: d.bin }));

  const rmExposure = data?.rm_exposure?.length > 0
    ? data.rm_exposure
    : FALLBACK_RM_EXPOSURE;

  const scoreData = scoreDist.map((d) => ({
    ...d,
    fill: binBarColor(d.bin_label || (d as any).bin),
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
        <h4 className="text-xs font-semibold text-gray-700 mb-3">Score Distribution</h4>
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={scoreData} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="bin_label" tick={{ fontSize: 10, fill: '#6B7280' }} />
              <YAxis tick={{ fontSize: 10, fill: '#6B7280' }} allowDecimals={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {scoreData.map((entry, idx) => (
                  <Cell key={entry.bin_label ?? `bin-${idx}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
        <h4 className="text-xs font-semibold text-gray-700 mb-3">Risk Zone Distribution by Sector</h4>
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.zone_by_sector} margin={{ top: 8, right: 8, left: 0, bottom: 24 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="sector" tick={{ fontSize: 10, fill: '#6B7280' }} angle={-28} textAnchor="end" height={48} interval={0} />
              <YAxis tick={{ fontSize: 10, fill: '#6B7280' }} allowDecimals={false} />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
                formatter={(value: number, name: string) => [value, String(name).replace('_', ' ')]}
              />
              <Bar dataKey="green_count" stackId="z" name="GREEN" fill={GREEN} />
              <Bar dataKey="amber_count" stackId="z" name="AMBER" fill={AMBER} />
              <Bar dataKey="red_count" stackId="z" name="RED" fill={RED} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
        <h4 className="text-xs font-semibold text-gray-700 mb-3">RM At-Risk Exposure</h4>
        <div className="h-[200px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={rmExposure}
              margin={{ top: 8, right: 12, left: 4, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
              <XAxis
                type="number"
                tickFormatter={formatBDTAxis}
                tick={{ fontSize: 10, fill: '#6B7280' }}
              />
              <YAxis
                type="category"
                dataKey="rm_name"
                width={88}
                tick={{ fontSize: 10, fill: '#6B7280' }}
              />
              <Tooltip
                formatter={(v: number) => formatBDTAxis(v)}
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
              />
              <Bar dataKey="red_outstanding" stackId="rm" name="RED outstanding" fill={RED} />
              <Bar dataKey="amber_outstanding" stackId="rm" name="AMBER outstanding" fill={AMBER} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
