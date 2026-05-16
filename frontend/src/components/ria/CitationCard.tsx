import React from 'react';
import { BookOpen, CheckCircle2, Tag } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface CitationCardProps {
  source: string;
  citationRef: string;
  confidence: number;
  className?: string;
}

function pct01(confidence: number): number {
  if (confidence > 1) return confidence / 100;
  return confidence;
}

export const CitationCard: React.FC<CitationCardProps> = ({
  source,
  citationRef,
  confidence,
  className,
}) => {
  const p = pct01(confidence);
  const pctRounded = Math.round(p * 100);
  const barColor = p > 0.7 ? 'bg-emerald-500' : p >= 0.4 ? 'bg-amber-500' : 'bg-red-500';

  return (
    <div
      className={twMerge(
        clsx('border border-gray-200 rounded-xl p-3 bg-gray-50 text-xs', className)
      )}
    >
      <div className="flex items-center gap-1.5 text-emerald-600 font-medium mb-2">
        <CheckCircle2 className="w-3.5 h-3.5" />
        <span>SOURCE VERIFIED</span>
      </div>

      <div className="flex items-start gap-2 mb-2">
        <BookOpen className="w-3.5 h-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-gray-400 uppercase tracking-wide mb-0.5">Source</p>
          <p className="text-gray-700 font-medium leading-snug">{source}</p>
        </div>
      </div>

      <div className="flex items-start gap-2 mb-2">
        <Tag className="w-3.5 h-3.5 text-gray-400 mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-gray-400 uppercase tracking-wide mb-0.5">Reference</p>
          <p className="text-navy-800 font-mono text-xs">{citationRef}</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex-1 h-1 rounded-full bg-gray-200 overflow-hidden mr-2">
          <div
            className={clsx('h-1 rounded-full transition-all', barColor)}
            style={{ width: `${pctRounded}%` }}
          />
        </div>
        <span className="text-gray-500 font-mono">{pctRounded}%</span>
      </div>
    </div>
  );
};
