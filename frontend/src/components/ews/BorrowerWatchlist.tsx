import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '../shared/DataTable';
import { TrafficLight } from '../shared/TrafficLight';
import { clsx } from 'clsx';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { LineChart, Line } from 'recharts';
import { EmptyState } from '../shared/EmptyState';

interface BorrowerSummary {
  id: string;
  name: string;
  sector: string;
  rm_name: string;
  facility_type: string;
  limit_bdt: number;
  outstanding_bdt: number;
  dpd_current: number;
  stress_score: number;
  risk_zone: 'GREEN' | 'AMBER' | 'RED';
  score_date: string;
  score_sparkline?: number[];
}

interface BorrowerWatchlistProps {
  data?: {
    borrowers: BorrowerSummary[];
    total: number;
    page: number;
    pages: number;
  };
  loading: boolean;
  page: number;
  onPageChange: (page: number) => void;
}

const formatBDT = (value: number | undefined) => {
  if (value === undefined) return '-';
  const formatted = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(value);
  return `৳ ${formatted}`;
};

const formatDate = (dateStr: string | undefined) => {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const BorrowerWatchlist: React.FC<BorrowerWatchlistProps> = ({
  data,
  loading,
  page,
  onPageChange,
}) => {
  const navigate = useNavigate();

  const columns: ColumnDef<BorrowerSummary>[] = [
    {
      accessorKey: 'id',
      header: 'Borrower ID',
      cell: (info) => (
        <span className="font-mono text-[#1E6FBF] font-medium hover:underline">
          {info.getValue() as string}
        </span>
      ),
    },
    {
      accessorKey: 'name',
      header: 'Name',
      cell: (info) => <span className="font-bold text-gray-900">{info.getValue() as string}</span>,
    },
    {
      accessorKey: 'sector',
      header: 'Sector',
      cell: (info) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
          {info.getValue() as string}
        </span>
      ),
    },
    {
      accessorKey: 'rm_name',
      header: 'RM Name',
    },
    {
      accessorKey: 'facility_type',
      header: 'Facility Type',
    },
    {
      accessorKey: 'limit_bdt',
      header: () => <div className="text-right">Limit</div>,
      cell: (info) => (
        <div className="text-right font-mono text-gray-700">
          {formatBDT(info.getValue() as number)}
        </div>
      ),
    },
    {
      accessorKey: 'outstanding_bdt',
      header: () => <div className="text-right">Outstanding</div>,
      cell: (info) => (
        <div className="text-right font-mono text-gray-700">
          {formatBDT(info.getValue() as number)}
        </div>
      ),
    },
    {
      accessorKey: 'dpd_current',
      header: () => <div className="text-right">DPD</div>,
      cell: (info) => {
        const dpd = info.getValue() as number | null | undefined;
        const dpdVal = typeof dpd === 'number' && !Number.isNaN(dpd) ? dpd : 0;
        return (
          <div className={clsx('text-right font-mono', dpdVal > 0 ? 'text-[#EF4444] font-bold' : 'text-gray-500')}>
            {dpdVal}
          </div>
        );
      },
    },
    {
      accessorKey: 'stress_score',
      header: () => <div className="text-center">Stress Score</div>,
      cell: (info) => {
        const score = info.getValue() as number;
        const zone = info.row.original.risk_zone;
        const sparkline = info.row.original.score_sparkline;
        
        const color = zone === 'RED' ? '#EF4444' : zone === 'AMBER' ? '#F59E0B' : '#10B981';
        
        const sparklineData = sparkline ? sparkline.map((val, i) => ({ val, i })) : [];

        return (
          <div className="flex items-center justify-center space-x-2">
            <div
              className={clsx(
                'text-center font-mono font-bold',
                zone === 'RED' && 'text-[#EF4444]',
                zone === 'AMBER' && 'text-[#F59E0B]',
                zone === 'GREEN' && 'text-[#10B981]'
              )}
            >
              {Math.round(score)}
            </div>
            {sparklineData.length > 1 && (
              <div className="w-10 h-5">
                <LineChart width={40} height={20} data={sparklineData}>
                  <Line 
                    type="monotone" 
                    dataKey="val" 
                    stroke={color} 
                    strokeWidth={1.5} 
                    dot={false} 
                    isAnimationActive={false}
                  />
                </LineChart>
              </div>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: 'risk_zone',
      header: 'Risk Zone',
      cell: (info) => <TrafficLight zone={info.getValue() as 'GREEN' | 'AMBER' | 'RED'} size="sm" />,
    },
    {
      accessorKey: 'score_date',
      header: 'Score Date',
      cell: (info) => <span className="text-xs font-mono text-gray-500">{formatDate(info.getValue() as string)}</span>,
    },
  ];

  const borrowers = data?.borrowers || [];
  const total = data?.total || 0;
  const totalPages = data?.pages || 1;

  const startIdx = (page - 1) * 50 + 1;
  const endIdx = Math.min(page * 50, total);

  return (
    <div className="flex flex-col space-y-4">
      <DataTable
        columns={columns}
        data={borrowers}
        loading={loading}
        onRowClick={(row) => {
          // Add a brief flash effect to the row before navigating
          const element = document.getElementById(`row-${row.id}`);
          if (element) {
            element.classList.add('bg-blue-50', 'transition-colors', 'duration-100');
            setTimeout(() => {
              navigate(`/ews/borrowers/${row.id}`);
            }, 100);
          } else {
            navigate(`/ews/borrowers/${row.id}`);
          }
        }}
        emptyMessage={
          <EmptyState 
            icon="search" 
            title="No borrowers match your filters" 
            description="Try adjusting the zone, sector, or search term" 
          />
        }
      />

      {/* Pagination Controls */}
      {!loading && borrowers.length > 0 && (
        <div className="flex items-center justify-between bg-white px-4 py-3 border border-gray-200 rounded-lg shadow-sm">
          <div className="text-sm text-gray-700">
            Showing <span className="font-medium">{startIdx}</span> to <span className="font-medium">{endIdx}</span> of{' '}
            <span className="font-medium">{total}</span> borrowers
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => onPageChange(page - 1)}
              disabled={page === 1}
              className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Previous
            </button>
            <span className="text-sm text-gray-700 font-medium px-2">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
              className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
