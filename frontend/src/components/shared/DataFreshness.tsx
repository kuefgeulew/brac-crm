import React from 'react';
import { clsx } from 'clsx';
import { format, formatDistanceToNow } from 'date-fns';

export interface DataFreshnessProps {
  label?: string;
  fetchedAt?: Date | null;
  loading?: boolean;
  /** relative: "Updated: 2 min ago"; asOf: "{label}: 16 May 2026, 14:30" */
  variant?: 'relative' | 'asOf';
  /** When set, shows this line and ignores fetchedAt (e.g. static KB caption) */
  overrideText?: string;
  className?: string;
}

export const DataFreshness: React.FC<DataFreshnessProps> = ({
  label,
  fetchedAt,
  loading,
  variant = 'relative',
  overrideText,
  className,
}) => {
  if (overrideText) {
    return <p className={clsx('text-xs text-gray-400', className)}>{overrideText}</p>;
  }
  if (loading) {
    return (
      <p className={clsx('text-xs text-gray-400', className)}>
        Updating...
      </p>
    );
  }

  if (!fetchedAt || Number.isNaN(fetchedAt.getTime())) {
    return null;
  }

  if (variant === 'asOf') {
    const prefix = label || 'As of';
    return (
      <p className={clsx('text-xs text-gray-400', className)}>
        {prefix}: {format(fetchedAt, 'dd MMM yyyy, HH:mm')}
      </p>
    );
  }

  const dist = formatDistanceToNow(fetchedAt, { addSuffix: true });
  const text = label ? `${label} ${dist}` : `Updated: ${dist}`;

  return <p className={clsx('text-xs text-gray-400', className)}>{text}</p>;
};
