import React, { useEffect, useState } from 'react';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: string;
  trendDirection?: 'up' | 'down' | 'neutral';
  /** ↑ worse (e.g. more RED borrowers); ↓ worse when direction is down. Default: ↑ is green (positive KPI semantics). */
  trendSentiment?: 'default' | 'inverse' | 'amber';
  icon?: React.ElementType;
  accentColor?: string;
  className?: string;
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  subtitle,
  trend,
  trendDirection,
  trendSentiment = 'default',
  icon: Icon,
  accentColor = 'text-[#1E6FBF]',
  className,
}) => {
  const [displayValue, setDisplayValue] = useState<string | number>(0);

  useEffect(() => {
        if (typeof value === 'number') {
      let start = 0;
      const end = value;
      const duration = 800;
      const increment = end / (duration / 16);
      
      const timer = setInterval(() => {
        start += increment;
        if (start >= end) {
          clearInterval(timer);
          setDisplayValue(end);
        } else {
          setDisplayValue(Math.floor(start));
        }
      }, 16);
      
      return () => clearInterval(timer);
    } else if (typeof value === 'string' && value.endsWith('%')) {
      // Handle percentage strings like "4.2%"
      const numValue = parseFloat(value.replace('%', ''));
      if (!isNaN(numValue)) {
        let start = 0;
        const end = numValue;
        const duration = 800;
        const increment = end / (duration / 16);
        
        const timer = setInterval(() => {
          start += increment;
          if (start >= end) {
            clearInterval(timer);
            setDisplayValue(`${end.toFixed(1)}%`);
          } else {
            setDisplayValue(`${start.toFixed(1)}%`);
          }
        }, 16);
        
        return () => clearInterval(timer);
      } else {
        setDisplayValue(value);
      }
    } else {
      setDisplayValue(value);
    }
  }, [value]);

  return (
    <div className={twMerge(clsx('bg-white border border-[#E5E7EB] rounded-xl p-5 shadow-sm flex flex-col', className))}>
      <div className="flex justify-between items-start mb-2">
        <h3 className="text-sm font-medium text-gray-500">{title}</h3>
        {Icon && (
          <div className={clsx('p-2 rounded-lg bg-gray-50', accentColor)}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      
      <div className="mt-auto">
        <div className="flex items-baseline space-x-2">
          <span className="text-2xl font-bold font-mono text-gray-900">{displayValue}</span>
          {trend && (
            <div
              className={clsx(
                'flex items-center text-xs font-medium',
                trendSentiment === 'default' && trendDirection === 'up' && 'text-[#10B981]',
                trendSentiment === 'default' && trendDirection === 'down' && 'text-[#EF4444]',
                trendSentiment === 'inverse' && trendDirection === 'up' && 'text-[#EF4444]',
                trendSentiment === 'inverse' && trendDirection === 'down' && 'text-[#10B981]',
                trendSentiment === 'amber' && trendDirection === 'up' && 'text-amber-600',
                trendSentiment === 'amber' && trendDirection === 'down' && 'text-[#10B981]',
                trendDirection === 'neutral' && 'text-gray-500'
              )}
            >
              {trendDirection === 'up' && <ArrowUpRight className="w-3 h-3 mr-0.5" />}
              {trendDirection === 'down' && <ArrowDownRight className="w-3 h-3 mr-0.5" />}
              {trendDirection === 'neutral' && <Minus className="w-3 h-3 mr-0.5" />}
              {trend}
            </div>
          )}
        </div>
        {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
      </div>
    </div>
  );
};
