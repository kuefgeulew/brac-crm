import React, { useEffect, useState } from 'react';
import { clsx } from 'clsx';

interface ScoreGaugeProps {
  score: number;
  size?: 'sm' | 'lg';
  className?: string;
  tone?: 'default' | 'danger';
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({ score, size = 'lg', className, tone = 'default' }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Trigger animation on mount
    const timer = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(timer);
  }, []);

  const clampedScore = Math.min(Math.max(score, 0), 100);
  
  let color = '#10B981'; // GREEN
  let label = 'LOW RISK';
  if (tone === 'danger') {
    color = '#EF4444';
    label = 'HIGH RISK';
  } else if (clampedScore > 70) {
    color = '#EF4444'; // RED
    label = 'HIGH RISK';
  } else if (clampedScore >= 40) {
    color = '#F59E0B'; // AMBER
    label = 'MODERATE';
  }

  // Dimensions based on size
  const isSm = size === 'sm';
  const width = isSm ? 120 : 200;
  const height = isSm ? 72 : 120;
  
  // Center and radius
  const cx = width / 2;
  const cy = isSm ? 60 : 100;
  const radius = isSm ? 40 : 70;
  const strokeWidth = isSm ? 10 : 16;

  // Arc path
  const arcPath = `M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${cx + radius} ${cy}`;
  const circumference = Math.PI * radius;
  
  // Calculate offset for animation
  const targetOffset = circumference - (clampedScore / 100) * circumference;
  const strokeDashoffset = mounted ? targetOffset : circumference;

  // Tick marks (0, 25, 50, 75, 100)
  const ticks = [0, 25, 50, 75, 100].map(val => {
    const angle = Math.PI - (val / 100) * Math.PI;
    const innerR = radius - (isSm ? 3 : 5);
    const outerR = radius + (isSm ? 3 : 5);
    const x1 = cx + innerR * Math.cos(angle);
    const y1 = cy - innerR * Math.sin(angle);
    const x2 = cx + outerR * Math.cos(angle);
    const y2 = cy - outerR * Math.sin(angle);
    return { x1, y1, x2, y2, val };
  });

  return (
    <div className={clsx('relative flex flex-col items-center', className)} style={{ width, height }}>
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
        {/* Background Arc */}
        <path
          d={arcPath}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        
        {/* Tick Marks */}
        {ticks.map((tick, i) => (
          <line
            key={i}
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
            stroke="#9CA3AF"
            strokeWidth={isSm ? 1 : 2}
          />
        ))}

        {/* Value Arc */}
        <path
          d={arcPath}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          style={{ transition: 'stroke-dashoffset 1s ease-out' }}
        />

        {/* Scale Labels */}
        <text
          x={cx - radius - (isSm ? 10 : 15)}
          y={cy + (isSm ? 10 : 15)}
          textAnchor="middle"
          fill="#9CA3AF"
          fontSize={isSm ? 8 : 12}
          fontWeight="500"
        >
          0
        </text>
        <text
          x={cx + radius + (isSm ? 10 : 15)}
          y={cy + (isSm ? 10 : 15)}
          textAnchor="middle"
          fill="#9CA3AF"
          fontSize={isSm ? 8 : 12}
          fontWeight="500"
        >
          100
        </text>

        {/* Center Text */}
        <text
          x={cx}
          y={cy - (isSm ? 15 : 25)}
          textAnchor="middle"
          fill="#111827"
          fontSize={isSm ? 20 : 28}
          fontWeight="bold"
          className="font-mono"
        >
          {Number.isInteger(clampedScore) ? clampedScore : clampedScore.toFixed(1)}
        </text>
        <text
          x={cx}
          y={cy - (isSm ? 5 : 5)}
          textAnchor="middle"
          fill="#6B7280"
          fontSize={isSm ? 10 : 14}
        >
          / 100
        </text>
        
        {/* Zone Label */}
        <text
          x={cx}
          y={cy + (isSm ? 10 : 15)}
          textAnchor="middle"
          fill={color}
          fontSize={isSm ? 8 : 11}
          fontWeight="bold"
          letterSpacing="0.05em"
        >
          {label}
        </text>
      </svg>
    </div>
  );
};
