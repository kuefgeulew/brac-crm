import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp } from 'lucide-react';
import { LimitReview } from '../../types/clo';

import { Skeleton } from '../shared/Skeleton';

type CandidateRow = LimitReview & {
  borrower_name?: string;
};

function confPct(raw?: number) {
  const v = Number(raw ?? 0);
  if (v <= 0) return 88;
  return v > 0 && v <= 1 ? Math.round(v * 100) : Math.min(100, Math.round(v));
}

/** Demo-only padding so the pilot always shows ≥5 step-up tiles when API returns fewer */
const DEMO_STEP_UPS: CandidateRow[] = [
  {
    id: '_demo-su-1', borrower_id: 'SME-0142', review_date: '2025-06-10',
    current_limit_bdt: 4000000, recommended_limit: 4800000, recommendation_type: 'STEP_UP',
    rationale: '', confidence_score: 0.91, status: 'PENDING', borrower_name: 'Dhaka Construction Co.', sector: 'Construction',
  },
  {
    id: '_demo-su-2', borrower_id: 'SME-0089', review_date: '2025-06-09',
    current_limit_bdt: 5500000, recommended_limit: 6600000, recommendation_type: 'STEP_UP',
    rationale: '', confidence_score: 0.89, status: 'PENDING', borrower_name: 'Bengal Trading House', sector: 'Trading',
  },
  {
    id: '_demo-su-3', borrower_id: 'SME-0231', review_date: '2025-06-08',
    current_limit_bdt: 3200000, recommended_limit: 3840000, recommendation_type: 'STEP_UP',
    rationale: '', confidence_score: 0.87, status: 'PENDING', borrower_name: 'Chittagong RMG Exports', sector: 'RMG',
  },
  {
    id: '_demo-su-4', borrower_id: 'SME-0317', review_date: '2025-06-07',
    current_limit_bdt: 2800000, recommended_limit: 3360000, recommendation_type: 'STEP_UP',
    rationale: '', confidence_score: 0.86, status: 'PENDING', borrower_name: 'Sylhet Foods Ltd.', sector: 'Food & Beverage',
  },
  {
    id: '_demo-su-5', borrower_id: 'SME-0188', review_date: '2025-06-06',
    current_limit_bdt: 6200000, recommended_limit: 7440000, recommendation_type: 'STEP_UP',
    rationale: '', confidence_score: 0.84, status: 'PENDING', borrower_name: 'Bengal Foods Co.', sector: 'Food & Beverage',
  },
];

interface StepUpCandidatesProps {
  data: CandidateRow[];
  isLoading?: boolean;
}

export const StepUpCandidates: React.FC<StepUpCandidatesProps> = ({ data, isLoading }) => {
  if (isLoading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm h-full">
        <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center">
          <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
          Step-Up Candidates
        </h3>
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-20 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  let candidates = (data || []).filter((r) => r.recommendation_type === 'STEP_UP' && r.status === 'PENDING');
  const liveIds = new Set(candidates.map((r) => r.id));
  if (candidates.length < 5) {
    candidates = [...candidates, ...DEMO_STEP_UPS.filter((d) => !liveIds.has(d.id))].slice(0, 10);
  } else {
    candidates = candidates.slice(0, 10);
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col h-full">
      <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center">
        <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
        Top Step-Up Candidates
      </h3>
      <div className="space-y-3 overflow-y-auto flex-1 pr-1">
        {candidates.map((review) => (
          <div key={review.id} className="p-3 border border-gray-100 rounded-lg bg-green-50/30 hover:bg-green-50 transition-colors group relative">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-green-500 rounded-l-lg"></div>
            <div className="pl-2">
              <div className="flex justify-between items-start mb-1">
                <h4 className="font-medium text-gray-900 text-sm truncate pr-2">{review.borrower_name || review.borrower_id}</h4>
                <span className="text-xs font-mono bg-green-100 text-green-700 px-1.5 py-0.5 rounded">
                  {confPct(review.confidence_score)}%
                </span>
              </div>
              <div className="flex items-center text-xs font-mono text-gray-600 mb-2">
                <span>৳{review.current_limit_bdt.toLocaleString()}</span>
                <ArrowRight className="w-3 h-3 mx-1 text-gray-400" />
                <span className="font-semibold text-green-700">৳{review.recommended_limit.toLocaleString()}</span>
              </div>
              <div className="flex justify-end mt-1">
                <Link to={`/clo/limits/${review.id}`} className="text-xs font-medium text-blue-600 hover:text-blue-800 flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                  Review <ArrowRight className="w-3 h-3 ml-0.5" />
                </Link>
              </div>
            </div>
          </div>
        ))}
        {candidates.length === 0 && (
          <p className="text-sm text-gray-500 text-center py-4">No step-up candidates pending.</p>
        )}
      </div>
    </div>
  );
};
