import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Info } from 'lucide-react';
import { clsx } from 'clsx';
import { useLimitReviews } from '../../hooks/useCLOData';
import { useBorrowerDetail } from '../../hooks/useEWSData';
import { ScoreGauge } from '../shared/ScoreGauge';
import { Skeleton } from '../shared/Skeleton';
import type { LimitReview } from '../../types/clo';

import { UtilizationChart } from './UtilizationChart';

const formatBDT = (value: number) => {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(value);
};

function firstSentence(text: string): string {
  const t = text.trim();
  if (!t) return '';
  const idx = t.search(/[.!?]\s/);
  if (idx === -1) return t;
  return t.slice(0, idx + 1);
}

function odToPercent(raw: number | undefined): number {
  if (raw === undefined || Number.isNaN(raw)) return 0;
  return raw > 1 ? Math.min(raw, 100) : raw * 100;
}

function confPanelPct(score: number | undefined): number {
  const v = Number(score ?? 0);
  if (v <= 0) return 0;
  return v <= 1 ? Math.round(v * 100) : Math.min(100, Math.round(v));
}

interface CandidatePanelProps {
  variant: 'step_up' | 'freeze';
  review: LimitReview | undefined;
  borrowerLoading: boolean;
  stressScore: number | undefined;
  odPct: number;
  utilizationHistory?: { month: string; utilization_pct: number }[];
}

const CandidatePanel: React.FC<CandidatePanelProps> = ({
  variant,
  review,
  borrowerLoading,
  stressScore,
  odPct,
  utilizationHistory = [],
}) => {
  const navigate = useNavigate();

  if (!review) {
    return null;
  }

  const cur = review.current_limit_bdt;
  const rec = review.recommended_limit;
  const changeAmt = rec - cur;
  const changePct = cur > 0 ? (changeAmt / cur) * 100 : 0;
  const isStep = variant === 'step_up';

  return (
    <div
      className={clsx(
        'flex-1 min-w-0 rounded-xl border bg-white p-5 shadow-sm',
        isStep ? 'border-l-4 border-l-emerald-500 border-gray-200' : 'border-l-4 border-l-red-500 border-gray-200'
      )}
    >
      <h3
        className={clsx(
          'text-sm font-bold mb-4 flex items-center gap-2',
          isStep ? 'text-[#10B981]' : 'text-[#EF4444]'
        )}
      >
        {isStep ? '⬆ Step-Up Candidate' : '🔴 Freeze Candidate'}
      </h3>

      <p className="text-base font-bold text-gray-900">{review.borrower_name}</p>
      <div className="flex flex-wrap items-center gap-2 mt-2 mb-4">
        {review.sector ? (
          <span className="px-2 py-0.5 bg-slate-100 text-xs font-medium text-gray-800 rounded border border-gray-200">
            {review.sector}
          </span>
        ) : null}
        <span className="text-xs text-gray-500">RM: {review.rm_name ?? '—'}</span>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-sm mb-2">
        <span className="font-mono text-gray-800">৳ {formatBDT(cur)}</span>
        <span className="text-gray-400">→</span>
        <span className="font-mono text-gray-900 font-semibold">৳ {formatBDT(rec)}</span>
      </div>

      {isStep ? (
        <p className="text-sm font-semibold text-emerald-600 font-mono mb-4">
          +৳ {formatBDT(changeAmt)} (+{changePct.toFixed(0)}%)
        </p>
      ) : (
        <p className="text-sm font-semibold text-red-500 font-mono mb-4">No increase (Freeze)</p>
      )}

      <div className="mb-4">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Confidence</span>
          <span className="font-mono">{confPanelPct(review.confidence_score)}%</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={clsx('h-full rounded-full', isStep ? 'bg-[#10B981]' : 'bg-[#EF4444]')}
            style={{ width: `${confPanelPct(review.confidence_score)}%` }}
          />
        </div>
      </div>

      <p className="text-xs text-gray-600 leading-relaxed mb-4 line-clamp-3">
        <span className="font-semibold text-gray-700">Key reason: </span>
        {firstSentence(review.rationale)}
      </p>

      <div className="mb-4">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>OD Utilization</span>
          <span className="font-mono">{odPct.toFixed(1)}%</span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-2">
          <div
            className="h-full bg-teal-500 rounded-full transition-all"
            style={{ width: `${Math.min(100, odPct)}%` }}
          />
        </div>
        <div className="h-[88px] w-full mt-2 min-h-[88px]">
          <UtilizationChart utilizationHistory={utilizationHistory} compact />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 mb-4">
        <span className="text-xs text-gray-500">Stress Score</span>
        {borrowerLoading || stressScore === undefined ? (
          <Skeleton className="h-14 w-[120px] rounded" />
        ) : (
          <ScoreGauge score={stressScore} size="sm" tone={isStep ? 'default' : 'danger'} />
        )}
      </div>

      <button
        type="button"
        onClick={() => navigate(`/clo/limits/${review.id}`)}
        className="w-full px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition-colors"
      >
        Review →
      </button>
    </div>
  );
};

const STEPUP_UTIL_FALLBACK = [
  { month: 'Jan', utilization_pct: 0.74 }, { month: 'Feb', utilization_pct: 0.77 },
  { month: 'Mar', utilization_pct: 0.79 }, { month: 'Apr', utilization_pct: 0.81 },
  { month: 'May', utilization_pct: 0.80 }, { month: 'Jun', utilization_pct: 0.82 },
];

const FREEZE_UTIL_FALLBACK = [
  { month: 'Jan', utilization_pct: 0.68 }, { month: 'Feb', utilization_pct: 0.74 },
  { month: 'Mar', utilization_pct: 0.81 }, { month: 'Apr', utilization_pct: 0.88 },
  { month: 'May', utilization_pct: 0.93 }, { month: 'Jun', utilization_pct: 0.97 },
];

export const ComparisonView: React.FC = () => {
  const { data: stepData, isLoading: stepLoading } = useLimitReviews({
    type: 'STEP_UP',
    status: 'PENDING',
    page: 1,
    limit: 1,
  });
  const { data: freezeData, isLoading: freezeLoading } = useLimitReviews({
    type: 'FREEZE',
    status: 'PENDING',
    page: 1,
    limit: 1,
  });

  const stepReview = stepData?.reviews?.[0] as LimitReview | undefined;
  const freezeReview = freezeData?.reviews?.[0] as LimitReview | undefined;

  const { data: stepBorrower, isLoading: stepBLoading } = useBorrowerDetail(stepReview?.borrower_id ?? '', {
    enabled: !!stepReview?.borrower_id,
  });
  const { data: freezeBorrower, isLoading: freezeBLoading } = useBorrowerDetail(freezeReview?.borrower_id ?? '', {
    enabled: !!freezeReview?.borrower_id,
  });

  const stepOd = odToPercent(stepBorrower?.behavioral_signals?.od_utilization);
  const freezeOd = odToPercent(freezeBorrower?.behavioral_signals?.od_utilization);

  const stepUpUtil = stepBorrower?.behavioral_signals?.utilization_history?.length > 0
    ? stepBorrower.behavioral_signals.utilization_history.slice(-6)
    : STEPUP_UTIL_FALLBACK.map(d => ({ ...d, utilization_pct: d.utilization_pct * 100 }));

  const freezeUtil = freezeBorrower?.behavioral_signals?.utilization_history?.length > 0
    ? freezeBorrower.behavioral_signals.utilization_history.slice(-6)
    : FREEZE_UTIL_FALLBACK.map(d => ({ ...d, utilization_pct: d.utilization_pct * 100 }));

  const loading = stepLoading || freezeLoading;

  return (
    <div className="bg-gray-50/80 border border-gray-200 rounded-xl p-5 md:p-6">
      <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">Side-by-side review</h2>
      {loading ? (
        <div className="flex gap-4">
          <Skeleton className="h-96 flex-1 rounded-xl" />
          <Skeleton className="w-12 h-96 shrink-0 rounded" />
          <Skeleton className="h-96 flex-1 rounded-xl" />
        </div>
      ) : (
        <div className="flex flex-col md:flex-row gap-0 md:gap-0 items-stretch">
          <div className="flex-1 min-w-0">
            {stepReview ? (
              <CandidatePanel
                variant="step_up"
                review={stepReview}
                borrowerLoading={stepBLoading}
                stressScore={stepBorrower?.stress_score ?? undefined}
                odPct={stepOd}
                utilizationHistory={stepUpUtil}
              />
            ) : (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 flex items-center gap-3 h-full min-h-[200px]">
                <CheckCircle className="text-emerald-500 w-5 h-5" />
                <div>
                  <p className="font-medium text-emerald-800">All step-up reviews complete</p>
                  <p className="text-xs text-emerald-600 mt-0.5">Next automated review cycle: 01 Jul 2025</p>
                </div>
              </div>
            )}
          </div>

          <div className="hidden md:flex flex-col items-center justify-center px-3 shrink-0 w-14 self-stretch">
            <div className="w-px flex-1 bg-gray-300 min-h-[80px]" />
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider py-2 bg-white px-1 border border-gray-200 rounded-full">
              vs
            </span>
            <div className="w-px flex-1 bg-gray-300 min-h-[80px]" />
          </div>

          <div className="flex md:hidden items-center justify-center py-2">
            <span className="text-xs font-bold text-gray-400 uppercase">vs</span>
          </div>

          <div className="flex-1 min-w-0">
            {freezeReview ? (
              <CandidatePanel
                variant="freeze"
                review={freezeReview}
                borrowerLoading={freezeBLoading}
                stressScore={freezeBorrower?.stress_score ?? undefined}
                odPct={freezeOd}
                utilizationHistory={freezeUtil}
              />
            ) : (
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-5 flex items-center gap-3 h-full min-h-[200px]">
                <Info className="text-blue-500 w-5 h-5" />
                <div>
                  <p className="font-medium text-blue-800">No freeze candidates at this time</p>
                  <p className="text-xs text-blue-600 mt-0.5">Portfolio freeze risk is currently low</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
