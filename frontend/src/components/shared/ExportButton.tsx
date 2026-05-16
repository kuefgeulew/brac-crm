import React from 'react';
import { FileSpreadsheet, FileDown, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface ExportButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'excel' | 'pdf';
  loading?: boolean;
  className?: string;
}

export const ExportButton: React.FC<ExportButtonProps> = ({
  label,
  onClick,
  variant = 'excel',
  loading = false,
  className,
}) => {
  const Icon = variant === 'excel' ? FileSpreadsheet : FileDown;

  return (
    <button
      onClick={onClick}
      disabled={loading}
      className={twMerge(
        clsx(
          'inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg border border-gray-300 bg-white text-gray-700 shadow-sm transition-colors',
          'hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#1E6FBF]',
          'disabled:opacity-50 disabled:cursor-not-allowed'
        ),
        className
      )}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 mr-2 animate-spin text-gray-400" />
      ) : (
        <Icon className={clsx('w-4 h-4 mr-2', variant === 'excel' ? 'text-green-600' : 'text-red-500')} />
      )}
      {label}
    </button>
  );
};
