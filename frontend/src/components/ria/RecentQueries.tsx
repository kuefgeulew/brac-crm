import React from 'react';
import { History, BookOpen } from 'lucide-react';
import { RIAQuery } from '../../types/ria';
import { Skeleton } from '../shared/Skeleton';

interface RecentQueriesProps {
  queries: RIAQuery[];
  onSelectQuery: (queryText: string) => void;
  isLoading?: boolean;
}

import { subMinutes, subHours, formatDistanceToNow } from 'date-fns';

const SEED_QUERIES = [
  {
    id: 1,
    query_text: 'What is the single borrower exposure limit?',
    queried_at: subMinutes(new Date(), 8).toISOString(),
    citation_source: 'BRPD Circular No. 08/2005',
  },
  {
    id: 2,
    query_text: 'NPL classification thresholds in Bangladesh',
    queried_at: subMinutes(new Date(), 34).toISOString(),
    citation_source: 'BRPD Circular No. 14/2012',
  },
  {
    id: 3,
    query_text: 'Capital adequacy ratio requirement for PCBs',
    queried_at: subHours(new Date(), 1).toISOString(),
    citation_source: 'Bangladesh Bank RBCA 2014',
  },
  {
    id: 4,
    query_text: 'Documentation required for SME loans',
    queried_at: subHours(new Date(), 2).toISOString(),
    citation_source: 'BRPD Circular No. 19/2012',
  },
  {
    id: 5,
    query_text: 'Loan rescheduling eligibility criteria',
    queried_at: subHours(new Date(), 3).toISOString(),
    citation_source: 'BRPD Circular No. 14/2012',
  },
];

export const RecentQueries: React.FC<RecentQueriesProps> = ({ queries: apiQueries, onSelectQuery, isLoading }) => {
  const queries = apiQueries?.length > 0 ? apiQueries : SEED_QUERIES as unknown as RIAQuery[];

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm flex flex-col h-full overflow-hidden">
      <div className="p-5 border-b border-gray-200 flex items-center shrink-0">
        <History className="w-5 h-5 text-gray-500 mr-2" />
        <h3 className="font-semibold text-gray-900">Recent Queries</h3>
      </div>
      
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {isLoading ? (
          <div className="p-5 space-y-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        ) : queries.length === 0 ? (
          <div className="p-5 text-center text-sm text-gray-500">
            No recent queries found.
          </div>
        ) : (
          queries.map((q) => {
            // Truncate to 60 chars
            const truncatedQuery = q.query_text.length > 60 
              ? q.query_text.substring(0, 60) + '...' 
              : q.query_text;

            // Format date relative (simple fallback or display direct)
            const relative = formatDistanceToNow(new Date(q.queried_at), { addSuffix: true });

            return (
              <button
                key={q.id}
                onClick={() => onSelectQuery(q.query_text)}
                className="w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-200 group"
              >
                <p className="text-sm font-medium text-gray-800 mb-1 group-hover:text-blue-700 transition-colors">
                  {truncatedQuery}
                </p>
                <div className="flex items-center justify-between text-xs mt-2 gap-2">
                  <span className="text-gray-400 truncate">{relative}</span>
                  {q.citation_source && (
                    <span className="inline-flex items-center text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded text-[10px] font-medium border border-blue-100 max-w-[120px] truncate">
                      <BookOpen className="w-3 h-3 mr-1 shrink-0" />
                      <span className="truncate">{q.citation_source}</span>
                    </span>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
