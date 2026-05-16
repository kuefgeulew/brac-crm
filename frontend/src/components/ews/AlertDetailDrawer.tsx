import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { clsx } from 'clsx';
import { format } from 'date-fns';
import type { Alert } from '../../types/ews';
import { Drawer } from '../shared/Drawer';
import { useBorrowerDetail } from '../../hooks/useEWSData';
import { TrafficLight } from '../shared/TrafficLight';
import { Skeleton } from '../shared/Skeleton';
import { useAlertStore } from '../../store/alertStore';

export interface AlertDetailDrawerProps {
  alert: Alert | null;
  open: boolean;
  onClose: () => void;
}

const severityStyles: Record<string, string> = {
  HIGH: 'bg-red-100 text-red-800 border-red-200',
  MEDIUM: 'bg-amber-100 text-amber-900 border-amber-200',
  LOW: 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

export const AlertDetailDrawer: React.FC<AlertDetailDrawerProps> = ({ alert, open, onClose }) => {
  const navigate = useNavigate();
  const markAlertRead = useAlertStore((s) => s.markAlertRead);
  const isAlertReadStore = useAlertStore((s) => s.isAlertRead);

  const borrowerId = alert?.borrower_id ?? '';
  const { data: borrower, isLoading } = useBorrowerDetail(borrowerId, {
    enabled: open && !!borrowerId,
  });
  const [localRead, setLocalRead] = useState(false);

  const serverOrStoreRead = alert ? isAlertReadStore(alert) : false;
  const markedRead = localRead || serverOrStoreRead;

  React.useEffect(() => {
    setLocalRead(false);
  }, [alert?.id]);

  if (!alert) return null;

  const parsedAt = new Date(alert.created_at);
  const timeLabel = Number.isNaN(parsedAt.getTime())
    ? alert.created_at
    : format(parsedAt, 'dd MMM yyyy, HH:mm');

  const handleViewBorrower = () => {
    navigate(`/ews/borrowers/${alert.borrower_id}`);
    onClose();
  };

  const handleMarkRead = () => {
    setLocalRead(true);
    markAlertRead(alert.id);
  };

  return (
    <Drawer open={open} onClose={onClose} title="Alert detail">
      <div className="space-y-4">
        <div>
          <p className="text-lg font-bold text-gray-900 leading-tight">
            {borrower?.name ?? alert.borrower_name}
          </p>
          <p className="text-xs font-mono text-gray-500 mt-0.5">{alert.borrower_id}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span
            className={clsx(
              'text-xs font-semibold uppercase tracking-wide px-2 py-0.5 rounded border',
              severityStyles[alert.severity] || 'bg-gray-100 text-gray-800 border-gray-200'
            )}
          >
            {alert.severity}
          </span>
          <span className="text-xs font-semibold uppercase tracking-wide px-2 py-0.5 rounded border bg-gray-100 text-gray-800 border-gray-200">
            {alert.alert_type}
          </span>
        </div>

        <p className="text-sm font-semibold text-gray-900 leading-snug">{alert.alert_message}</p>

        <div className="flex items-center justify-between gap-4 rounded-lg border border-gray-200 p-3">
          <div>
            <p className="text-xs text-gray-500 mb-1">Stress score</p>
            {isLoading ? (
              <Skeleton className="h-8 w-16 rounded" />
            ) : (
              <span className="font-mono text-2xl font-bold text-gray-900">
                {borrower?.stress_score != null ? borrower.stress_score.toFixed(1) : '—'}
              </span>
            )}
          </div>
          {borrower?.risk_zone ? <TrafficLight zone={borrower.risk_zone} size="md" /> : null}
        </div>

        <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm space-y-2">
          <h3 className="text-xs font-semibold text-gray-500 uppercase">Borrower profile</h3>
          {isLoading ? (
            <Skeleton className="h-12 w-full rounded-md" />
          ) : (
            <>
              <div className="flex justify-between gap-2">
                <span className="text-gray-500">Sector</span>
                <span className="text-gray-900 text-right">{borrower?.sector ?? '—'}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-gray-500">RM</span>
                <span className="text-gray-900 text-right">{borrower?.rm_name ?? '—'}</span>
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={handleViewBorrower}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          View Borrower Profile →
          <ArrowRight className="w-4 h-4" aria-hidden />
        </button>

        <button
          type="button"
          onClick={handleMarkRead}
          disabled={markedRead}
          className={clsx(
            'w-full px-4 py-2.5 rounded-lg border text-sm font-medium transition-colors',
            markedRead
              ? 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
              : 'border-gray-300 bg-white text-gray-800 hover:bg-gray-50'
          )}
        >
          {markedRead ? 'Marked as read' : 'Mark as Read'}
        </button>

        <p className="text-xs text-gray-400">Alert time: {timeLabel}</p>
      </div>
    </Drawer>
  );
};
