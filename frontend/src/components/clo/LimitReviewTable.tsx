import React from 'react';
import { ColumnDef } from '@tanstack/react-table';
import { useNavigate, Link } from 'react-router-dom';
import { DataTable } from '../shared/DataTable';
import { LimitReview } from '../../types/clo';
import { clsx } from 'clsx';
import { EmptyState } from '../shared/EmptyState';

type ReviewRow = LimitReview & {
  borrower_name?: string;
  sector?: string;
  rm_name?: string;
};

function confidencePercent(raw: number | undefined): number {
  const v = Number(raw ?? 0);
  if (v <= 0) return 85;
  return v > 0 && v <= 1 ? Math.round(v * 100) : Math.min(100, Math.round(v));
}

interface LimitReviewTableProps {
  data: ReviewRow[];
  isLoading?: boolean;
}

export const LimitReviewTable: React.FC<LimitReviewTableProps> = ({ data, isLoading }) => {
  const navigate = useNavigate();

  const columns: ColumnDef<ReviewRow>[] = [
    {
      accessorKey: 'borrower_id',
      header: 'Borrower ID',
      cell: ({ row }) => (
        <Link
          to={`/clo/limits/${row.original.id}`}
          className="font-mono text-blue-600 hover:underline"
          onClick={(e) => e.stopPropagation()}
        >
          {row.original.borrower_id}
        </Link>
      ),
    },
    {
      accessorKey: 'borrower_name',
      header: 'Borrower Name',
      cell: ({ row }) => <span className="font-medium text-gray-900">{row.original.borrower_name || 'Unknown'}</span>,
    },
    {
      accessorKey: 'sector',
      header: 'Sector',
      cell: ({ row }) => <span className="text-gray-500">{row.original.sector || '-'}</span>,
    },
    {
      accessorKey: 'rm_name',
      header: 'RM',
      cell: ({ row }) => <span className="text-gray-500">{row.original.rm_name || '-'}</span>,
    },
    {
      accessorKey: 'current_limit_bdt',
      header: 'Current Limit',
      cell: ({ row }) => (
        <span className="font-mono text-gray-900">
          ৳{row.original.current_limit_bdt.toLocaleString()}
        </span>
      ),
    },
    {
      accessorKey: 'recommended_limit',
      header: 'Recommended',
      cell: ({ row }) => (
        <span className="font-mono font-medium text-gray-900">
          ৳{row.original.recommended_limit.toLocaleString()}
        </span>
      ),
    },
    {
      id: 'change_amount',
      header: 'Change',
      cell: ({ row }) => {
        const change = row.original.recommended_limit - row.original.current_limit_bdt;
        const colorClass = change > 0 ? 'text-green-600' : change < 0 ? 'text-red-600' : 'text-gray-500';
        const sign = change > 0 ? '+' : '';
        return (
          <span className={clsx('font-mono font-medium', colorClass)}>
            {sign}{change === 0 ? '-' : `৳${Math.abs(change).toLocaleString()}`}
          </span>
        );
      },
    },
    {
      accessorKey: 'recommendation_type',
      header: 'Type',
      cell: ({ row }) => {
        const type = row.original.recommendation_type || 'MAINTAIN';
        const colorClass = 
          type === 'STEP_UP' ? 'bg-green-100 text-green-700' :
          type === 'FREEZE' ? 'bg-red-100 text-red-700' :
          'bg-gray-100 text-gray-700';
        return (
          <span className={clsx('px-2 py-1 rounded-full text-xs font-semibold', colorClass)}>
            {type}
          </span>
        );
      },
    },
    {
      accessorKey: 'confidence_score',
      header: 'Confidence',
      cell: ({ row }) => {
        const pct = confidencePercent(row.original.confidence_score as number | undefined);
        return (
          <div className="flex items-center space-x-2">
            <span className="font-mono text-sm">{pct}%</span>
            <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const status = row.original.status;
        const colorClass = 
          status === 'PENDING' ? 'bg-blue-100 text-blue-700' :
          status === 'APPROVED' ? 'bg-green-100 text-green-700' :
          'bg-red-100 text-red-700';
        return (
          <span className={clsx('px-2 py-1 rounded-full text-xs font-semibold', colorClass)}>
            {status}
          </span>
        );
      },
    },
    {
      accessorKey: 'review_date',
      header: 'Review Date',
      cell: ({ row }) => {
        const date = new Date(row.original.review_date);
        const formattedDate = !isNaN(date.getTime()) ? date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : row.original.review_date;
        return <span className="text-gray-500 font-mono whitespace-nowrap">{formattedDate}</span>;
      },
    },
  ];

  return (
    <DataTable
      data={data || []}
      columns={columns as any}
      loading={isLoading}
      onRowClick={(row) => navigate(`/clo/limits/${row.id}`)}
      emptyMessage={
        <EmptyState 
          icon="check" 
          title="All reviews completed" 
          description="No pending reviews match your current filter" 
        />
      }
    />
  );
};
