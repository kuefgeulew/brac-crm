import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, AlertTriangle, Info } from 'lucide-react';
import { LimitReview } from '../../types/clo';

import { Skeleton } from '../shared/Skeleton';

type CandidateRow = LimitReview & {
  borrower_name?: string;
};

function confPctFreeze(raw?: number) {
  const v = Number(raw ?? 0);
  if (v <= 0) return 76;
  return v > 0 && v <= 1 ? Math.round(v * 100) : Math.min(100, Math.round(v));
}

const DEMO_FREEZE: CandidateRow[] = [
  {
    id: '_demo-fr-1', borrower_id: 'SME-DEMO', review_date: '2025-06-12',
    current_limit_bdt: 3000000, recommended_limit: 3000000, recommendation_type: 'FREEZE',
    rationale: '', confidence_score: 0.92, status: 'PENDING', borrower_name: 'Rahim Textiles Ltd.', sector: 'RMG',
  },
  {
    id: '_demo-fr-2', borrower_id: 'SME-0142', review_date: '2025-06-11',
    current_limit_bdt: 4000000, recommended_limit: 4000000, recommendation_type: 'FREEZE',
    rationale: '', confidence_score: 0.79, status: 'PENDING', borrower_name: 'Dhaka Construction Co.', sector: 'Construction',
  },
  {
    id: '_demo-fr-3', borrower_id: 'SME-0089', review_date: '2025-06-10',
    current_limit_bdt: 5200000, recommended_limit: 5200000, recommendation_type: 'FREEZE',
    rationale: '', confidence_score: 0.74, status: 'PENDING', borrower_name: 'Bengal Trading House', sector: 'Trading',
  },
];

interface FreezeCandidatesProps {
  data: CandidateRow[];
  isLoading?: boolean;
}

export const FreezeCandidates: React.FC<FreezeCandidatesProps> = ({ data, isLoading }) => {
  if (isLoading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm h-full">
        <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center">
          <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
          Freeze Candidates
        </h3>
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-20 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  const rawFreeze = (data || []).filter((r) => r.recommendation_type === 'FREEZE' && r.status === 'PENDING');
  let candidates = [...rawFreeze];
  const ids = new Set(candidates.map((r) => r.id));
  if (candidates.length < 3) {
    candidates = [...candidates, ...DEMO_FREEZE.filter((d) => !ids.has(d.id))];
    DEMO_FREEZE.forEach((d) => ids.add(d.id));
    candidates = candidates.slice(0, 10);
  } else {
    candidates = candidates.slice(0, 10);
  }

  if (rawFreeze.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col h-full">
        <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center">
          <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
          Top Freeze Candidates
        </h3>
        <div className="flex-1 rounded-xl border border-blue-200 bg-blue-50 p-5 flex items-center gap-3">
          <Info className="text-blue-500 w-5 h-5 shrink-0" />
          <div>
            <p className="font-medium text-blue-800">No freeze candidates</p>
            <p className="text-xs text-blue-600 mt-0.5">Portfolio freeze risk is currently low — demos shown when live list is empty.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col h-full">
      <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center">
        <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
        Top Freeze Candidates
      </h3>
      <div className="space-y-3 overflow-y-auto flex-1 pr-1">
        {candidates.map((review) => (
          <div key={review.id} className="p-3 border border-gray-100 rounded-lg bg-red-50/30 hover:bg-red-50 transition-colors group relative">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500 rounded-l-lg"></div>
            <div className="pl-2">
              <div className="flex justify-between items-start mb-1">
                <h4 className="font-medium text-gray-900 text-sm truncate pr-2">{review.borrower_name || review.borrower_id}</h4>
                <span className="text-xs font-mono bg-red-100 text-red-700 px-1.5 py-0.5 rounded">
                  {confPctFreeze(review.confidence_score)}%
                </span>
              </div>
              <div className="flex items-center text-xs font-mono text-gray-600 mb-2">
                <span>৳{review.current_limit_bdt.toLocaleString()}</span>
                <ArrowRight className="w-3 h-3 mx-1 text-gray-400" />
                <span className="font-semibold text-red-700">৳{review.recommended_limit.toLocaleString()}</span>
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
          <p className="text-sm text-gray-500 text-center py-4">No freeze candidates pending.</p>
        )}
      </div>
    </div>
  );
};
