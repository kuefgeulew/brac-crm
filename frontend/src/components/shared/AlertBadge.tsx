import React from 'react';

interface AlertBadgeProps {
  count: number;
  size?: 'sm' | 'md';
}

export const AlertBadge: React.FC<AlertBadgeProps> = ({ count, size = 'sm' }) => {
  if (count <= 0) return null;

  const displayCount = count > 99 ? '99+' : count;
  const sizeClasses = size === 'sm' 
    ? 'w-4 h-4 text-[10px]' 
    : 'w-5 h-5 text-[12px]';

  return (
    <div className={`absolute -top-1 -right-1 flex items-center justify-center bg-red-500 text-white font-bold rounded-full ${sizeClasses}`}>
      {displayCount}
    </div>
  );
};
