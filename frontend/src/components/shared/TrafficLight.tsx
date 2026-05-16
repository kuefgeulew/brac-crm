import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface TrafficLightProps {
  zone: 'GREEN' | 'AMBER' | 'RED';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const TrafficLight: React.FC<TrafficLightProps> = ({ zone, size = 'md', className }) => {
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 space-x-1.5',
    md: 'text-sm px-3 py-1 space-x-2',
    lg: 'text-base px-4 py-1.5 space-x-2.5',
  };

  const dotSizeClasses = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-2.5 h-2.5',
  };

  const colorClasses = {
    GREEN: 'bg-[#10B981]/10 text-[#10B981]',
    AMBER: 'bg-[#F59E0B]/10 text-[#F59E0B]',
    RED: 'bg-[#EF4444]/10 text-[#EF4444]',
  };

  const dotColorClasses = {
    GREEN: 'bg-[#10B981]',
    AMBER: 'bg-[#F59E0B]',
    RED: 'bg-[#EF4444]',
  };

  return (
    <div
      className={twMerge(
        clsx(
          'inline-flex items-center rounded-full font-medium',
          sizeClasses[size],
          colorClasses[zone]
        ),
        className
      )}
    >
      <div className={clsx('rounded-full', dotSizeClasses[size], dotColorClasses[zone])} />
      <span>{zone}</span>
    </div>
  );
};
