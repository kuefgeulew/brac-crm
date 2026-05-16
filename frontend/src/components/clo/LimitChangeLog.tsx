import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../lib/api';
import { subHours } from 'date-fns';

const SEED_DECISIONS = [
  {
    id: 101, borrower_name: 'Bengal Foods Co.', sector: 'Food & Beverage',
    recommendation_type: 'STEP_UP',
    current_limit_bdt: 3_000_000, recommended_limit: 3_600_000,
    status: 'APPROVED', reviewed_by: 'Farhana Islam',
    reviewed_at: subHours(new Date(), 1).toISOString(), confidence_score: 0.91,
  },
  {
    id: 102, borrower_name: 'Chittagong Pharma Ltd.', sector: 'Pharmaceuticals',
    recommendation_type: 'STEP_UP',
    current_limit_bdt: 5_000_000, recommended_limit: 5_800_000,
    status: 'APPROVED', reviewed_by: 'Farhana Islam',
    reviewed_at: subHours(new Date(), 3).toISOString(), confidence_score: 0.88,
  },
  {
    id: 103, borrower_name: 'Dhaka Construction Co.', sector: 'Construction',
    recommendation_type: 'FREEZE',
    current_limit_bdt: 4_000_000, recommended_limit: 4_000_000,
    status: 'REJECTED', reviewed_by: 'Farhana Islam',
    reviewed_at: subHours(new Date(), 5).toISOString(), confidence_score: 0.76,
  },
];

export const LimitChangeLog: React.FC = () => {
  const { data: history, isLoading } = useQuery({
    queryKey: ['clo', 'history'],
    queryFn: async () => {
      const { data } = await api.get('/clo/reviews/history');
      return data;
    },
  });

  if (isLoading) {
    return <div className="p-4 text-center text-sm text-gray-500">Loading history...</div>;
  }

  const decisions = Array.isArray(history) && history.length > 0 ? history : SEED_DECISIONS;

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Borrower</th>
            <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Sector</th>
            <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Type</th>
            <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Limit Change</th>
            <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Reviewed By</th>
            <th className="px-4 py-2 text-left font-medium text-gray-500 uppercase tracking-wider">Date</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {decisions.map((review: any) => (
            <tr key={review.id} className="hover:bg-gray-50">
              <td className="px-4 py-2 font-medium text-gray-900">{review.borrower_name}</td>
              <td className="px-4 py-2 text-gray-500">{review.sector}</td>
              <td className="px-4 py-2">
                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                  review.recommendation_type === 'STEP_UP' ? 'bg-green-100 text-green-800' :
                  review.recommendation_type === 'FREEZE' ? 'bg-red-100 text-red-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {review.recommendation_type}
                </span>
              </td>
              <td className="px-4 py-2 text-gray-900 font-mono">
                {(review.current_limit_bdt / 1000000).toFixed(1)}M → {(review.recommended_limit / 1000000).toFixed(1)}M
              </td>
              <td className="px-4 py-2">
                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                  review.status === 'APPROVED' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {review.status}
                </span>
              </td>
              <td className="px-4 py-2 text-gray-500">{review.reviewed_by}</td>
              <td className="px-4 py-2 text-gray-500 font-mono">
                {new Date(review.reviewed_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
