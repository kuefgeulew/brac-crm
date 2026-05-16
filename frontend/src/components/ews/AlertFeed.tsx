import React, { useState } from 'react';

import { AlertTriangle, AlertCircle, Info, Loader2, Check } from 'lucide-react';
import { clsx } from 'clsx';
import { Link } from 'react-router-dom';
import type { Alert } from '../../types/ews';
import { Skeleton } from '../shared/Skeleton';
import { AlertDetailDrawer } from './AlertDetailDrawer';
import { useAlertStore } from '../../store/alertStore';
import { EmptyState } from '../shared/EmptyState';

interface AlertFeedProps {
  alerts: Alert[];
  loading: boolean;
}

const getTimeAgo = (dateStr: string) => {
  const diff = new Date().getTime() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  if (hours < 1) {
    const mins = Math.floor(diff / (1000 * 60));
    return `${mins}m ago`;
  }
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

export const AlertFeed: React.FC<AlertFeedProps> = ({ alerts, loading }) => {
  const [selected, setSelected] = useState<Alert | null>(null);
  const isAlertRead = useAlertStore((s) => s.isAlertRead);

  if (loading) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm h-[400px] flex flex-col">
        <div className="p-5 border-b border-gray-200">
          <h3 className="text-sm font-bold text-gray-900">Recent Alerts</h3>
        </div>
        <div className="flex-1 p-2 space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="p-3 rounded-lg border-l-4 border-gray-200 bg-gray-50 flex items-start space-x-3">
              <Loader2 className="w-4 h-4 animate-spin text-gray-400 shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-full" />
                <Skeleton className="h-3 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const alertData = alerts ?? [];

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-xl shadow-sm flex flex-col h-[400px]">
        <div className="p-5 border-b border-gray-200">
          <h3 className="text-sm font-bold text-gray-900">Recent Alerts</h3>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {alertData.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <EmptyState 
                icon="check" 
                title="No active alerts" 
                description="Your portfolio has no new alerts in the past 7 days" 
              />
            </div>
          ) : (
            alertData.map((alert) => {
              const isHigh = alert.severity === 'HIGH';
              const isMedium = alert.severity === 'MEDIUM';
              const read = isAlertRead(alert);

              return (
                <button
                  key={alert.id}
                  type="button"
                  onClick={() => setSelected(alert)}
                  className={clsx(
                    'w-full text-left p-3 rounded-lg border-l-4 transition-colors cursor-pointer group relative',
                    read ? 'bg-white border-l-gray-300 opacity-60' : (isHigh ? 'bg-red-50 hover:bg-red-100' : isMedium ? 'bg-amber-50 hover:bg-amber-100' : 'bg-blue-50 hover:bg-blue-100'),
                    !read && (isHigh ? 'border-l-red-500' : isMedium ? 'border-l-amber-500' : 'border-l-blue-400')
                  )}
                >
                  {read && (
                    <span className="absolute top-2 right-2 text-emerald-600" title="Read">
                      <Check className="w-4 h-4" strokeWidth={2.5} />
                    </span>
                  )}
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 mt-0.5">
                      {isHigh ? (
                        <AlertTriangle className={clsx('w-4 h-4', read ? 'text-gray-400' : 'text-red-500')} />
                      ) : isMedium ? (
                        <AlertCircle className={clsx('w-4 h-4', read ? 'text-gray-400' : 'text-amber-500')} />
                      ) : (
                        <Info className={clsx('w-4 h-4', read ? 'text-gray-400' : 'text-blue-400')} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 pr-6">
                      <div className="flex justify-between items-start">
                        <p className={clsx('text-sm font-bold truncate', read ? 'text-gray-600' : 'text-gray-900')}>
                          <Link to={`/ews/borrowers/${alert.borrower_id}`}
                            className="font-semibold text-navy-800 hover:text-blue-600 hover:underline"
                            onClick={(e) => e.stopPropagation()}>
                            {alert.borrower_name || alert.borrower_id}
                          </Link>
                        </p>
                        <span className="text-[10px] text-gray-500 whitespace-nowrap ml-2">
                          {getTimeAgo(alert.created_at)}
                        </span>
                      </div>
                      <p className={clsx('text-xs mt-1 line-clamp-2', read ? 'text-gray-500' : 'text-gray-600')}>
                        {alert.alert_message}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      <AlertDetailDrawer alert={selected} open={!!selected} onClose={() => setSelected(null)} />
    </>
  );
};
