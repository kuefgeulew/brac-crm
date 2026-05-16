import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import { TrafficLight } from '../shared/TrafficLight';

interface ScoreHistoryItem {
  date: string;
  score: number;
  zone: string;
}

interface StressScoreHistoryProps {
  data: ScoreHistoryItem[];
}

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: { payload: { date: string; score: number; zone: string } }[] }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white border border-gray-200 p-3 rounded-lg shadow-lg">
        <p className="text-sm font-medium text-gray-500 mb-2">{data.date}</p>
        <div className="flex items-center space-x-3">
          <span className="text-2xl font-mono font-bold text-gray-900">{Math.round(data.score)}</span>
          <TrafficLight zone={data.zone as 'GREEN' | 'AMBER' | 'RED'} size="sm" />
        </div>
      </div>
    );
  }
  return null;
};

export const StressScoreHistory: React.FC<StressScoreHistoryProps> = ({ data }) => {
  // Format dates to short month (e.g., "Jan", "Feb")
  const formattedData = data.map((item) => {
    const d = new Date(item.date);
    return {
      ...item,
      displayDate: d.toLocaleDateString('en-US', { month: 'short' }),
    };
  });

  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={formattedData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EF4444" />
              <stop offset="30%" stopColor="#EF4444" />
              <stop offset="30%" stopColor="#F59E0B" />
              <stop offset="60%" stopColor="#F59E0B" />
              <stop offset="60%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
          <XAxis
            dataKey="displayDate"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#6B7280' }}
            dy={10}
          />
          <YAxis
            domain={[0, 100]}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#6B7280', fontFamily: 'DM Mono' }}
            ticks={[0, 20, 40, 60, 80, 100]}
          />
          <Tooltip content={<CustomTooltip />} />
          
          <ReferenceLine y={70} stroke="#EF4444" strokeDasharray="3 3" label={{ position: 'insideTopRight', value: 'RED threshold (70)', fill: '#EF4444', fontSize: 10 }} />
          <ReferenceLine y={40} stroke="#F59E0B" strokeDasharray="3 3" label={{ position: 'insideTopRight', value: 'AMBER threshold (40)', fill: '#F59E0B', fontSize: 10 }} />
          
          <Line
            type="monotone"
            dataKey="score"
            stroke="url(#scoreGradient)"
            strokeWidth={3}
            dot={{ r: 4, fill: '#fff', strokeWidth: 2 }}
            activeDot={{ r: 6, fill: '#1E6FBF', stroke: '#fff', strokeWidth: 2 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
