import React, { useState } from 'react';
import { SectionHeader } from '../components/shared/SectionHeader';
import { DataFreshness } from '../components/shared/DataFreshness';
import { LimitReviewTable } from '../components/clo/LimitReviewTable';
import { StepUpCandidates } from '../components/clo/StepUpCandidates';
import { FreezeCandidates } from '../components/clo/FreezeCandidates';
import { useLimitReviews } from '../hooks/useCLOData';
import { LimitChangeLog } from '../components/clo/LimitChangeLog';
import { ComparisonView } from '../components/clo/ComparisonView';
import { ChevronDown, ChevronRight } from 'lucide-react';

import ErrorCard from '../components/shared/ErrorCard';

const CLOPage: React.FC = () => {
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<string>('PENDING');
  const [historyExpanded, setHistoryExpanded] = useState(false);

  const { data, isLoading, isError, refetch: refetchReviews } = useLimitReviews({
    type: typeFilter !== 'All' ? typeFilter : undefined,
    status: statusFilter !== 'All' ? statusFilter : undefined,
  });

  const latestReviewAt = data?.latest_review_date
    ? (() => {
        const d = new Date(data.latest_review_date as string);
        return Number.isNaN(d.getTime()) ? null : d;
      })()
    : null;

  const reviewsList = Array.isArray((data as any)?.reviews)
    ? (data as any).reviews
    : [];

  return (
    <div className="space-y-6 pb-10 h-full flex flex-col">
      <SectionHeader 
        title="Credit Limit Optimizer" 
        subtitle="Dynamic review of revolving OD portfolio" 
      />

      <ComparisonView />

      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-2">
        <div className="flex space-x-4">
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Recommendation Type</label>
          <select 
            className="w-40 border border-gray-300 rounded-lg text-sm py-2 px-3 focus:ring-blue-500 focus:border-blue-500 bg-white"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="All">All Types</option>
            <option value="STEP_UP">Step-Up</option>
            <option value="FREEZE">Freeze</option>
            <option value="MAINTAIN">Maintain</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
          <select 
            className="w-40 border border-gray-300 rounded-lg text-sm py-2 px-3 focus:ring-blue-500 focus:border-blue-500 bg-white"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
        </div>
        <DataFreshness
          variant="asOf"
          label="Reviews generated"
          fetchedAt={latestReviewAt}
          loading={isLoading}
          className="text-right shrink-0"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1 min-h-0">
        {isError ? (
          <div className="lg:col-span-12">
            <ErrorCard onRetry={() => refetchReviews()} />
          </div>
        ) : (
          <>
            <div className="lg:col-span-8 flex flex-col min-h-0 space-y-6">
              <LimitReviewTable data={reviewsList} isLoading={isLoading} />
              
              <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                <button 
                  onClick={() => setHistoryExpanded(!historyExpanded)}
                  className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 focus:outline-none"
                >
                  <h3 className="text-base font-semibold text-gray-900">Recent Decisions</h3>
                  {historyExpanded ? <ChevronDown className="w-5 h-5 text-gray-500" /> : <ChevronRight className="w-5 h-5 text-gray-500" />}
                </button>
                {historyExpanded && (
                  <div className="border-t border-gray-200">
                    <LimitChangeLog />
                  </div>
                )}
              </div>
            </div>
            
            <div className="lg:col-span-4 flex flex-col space-y-6 min-h-0">
              <div className="flex-1 min-h-0">
                <StepUpCandidates data={reviewsList} isLoading={isLoading} />
              </div>
              <div className="flex-1 min-h-0">
                <FreezeCandidates data={reviewsList} isLoading={isLoading} />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CLOPage;
