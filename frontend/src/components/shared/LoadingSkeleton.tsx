import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface LoadingSkeletonProps {
  rows?: number;
  height?: string;
  className?: string;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  rows = 1,
  height = 'h-4',
  className,
}) => {
  return (
    <div className="space-y-3 w-full">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className={twMerge(
            clsx(
              'w-full bg-gray-200 rounded animate-pulse',
              height,
              i === rows - 1 && rows > 1 ? 'w-2/3' : 'w-full'
            ),
            className
          )}
        />
      ))}
    </div>
  );
};
