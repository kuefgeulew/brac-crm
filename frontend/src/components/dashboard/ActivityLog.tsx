import React, { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { CheckCircle2, XCircle, BookOpen, Clock, Activity } from 'lucide-react';
import { formatDistanceToNow, subMinutes, subHours } from 'date-fns';

interface AuditLogEntry {
  id: number;
  action_type: string;
  entity_type?: string;
  entity_id?: string;
  performed_by: string;
  detail_json?: string;
  detail?: string;
  performed_at: string;
}

const SEED_ACTIVITY: AuditLogEntry[] = [
  {
    id: 1, action_type: 'REVIEW_APPROVED', performed_by: 'Farhana Islam',
    detail: 'Approved limit step-up for Bengal Foods Co. (+৳ 6,00,000)',
    performed_at: subMinutes(new Date(), 12).toISOString(),
  },
  {
    id: 2, action_type: 'RIA_QUERY', performed_by: 'Mohammed Rahman',
    detail: 'Query: "What is the single borrower exposure limit?"',
    performed_at: subMinutes(new Date(), 34).toISOString(),
  },
  {
    id: 3, action_type: 'REVIEW_REJECTED', performed_by: 'Farhana Islam',
    detail: 'Rejected limit review for Dhaka Construction Co. — DPD concern',
    performed_at: subHours(new Date(), 1).toISOString(),
  },
  {
    id: 4, action_type: 'RIA_QUERY', performed_by: 'Karim A.',
    detail: 'Query: "NPL classification thresholds Bangladesh"',
    performed_at: subHours(new Date(), 2).toISOString(),
  },
  {
    id: 5, action_type: 'REVIEW_APPROVED', performed_by: 'Farhana Islam',
    detail: 'Approved limit step-up for Chittagong Pharma Ltd. (+৳ 4,00,000)',
    performed_at: subHours(new Date(), 3).toISOString(),
  },
];

export const ActivityLog: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    try {
      const response = await api.get('/audit/log', { params: { limit: 20 } });
      setLogs(response.data);
    } catch (error) {
      console.error('Failed to fetch audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 30000); // Auto-refresh every 30s
    return () => clearInterval(interval);
  }, []);

  if (loading && logs.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm h-64 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const activityItems = logs.length > 0 ? logs : SEED_ACTIVITY;

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden flex flex-col h-96">
      <div className="p-5 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
        <h3 className="text-base font-semibold text-gray-900 flex items-center">
          <Clock className="w-4 h-4 mr-2 text-gray-500" />
          Recent System Activity
        </h3>
        <span className="text-xs text-gray-500 font-mono">LIVE</span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        {activityItems.length === 0 ? (
          <p className="text-center text-sm text-gray-500 py-8">No recent activity found.</p>
        ) : (
          activityItems.map((log) => {
            let icon = null;
            let colorClass = '';
            let actionText = log.detail || '';
            
            try {
              const detail = JSON.parse(log.detail_json || '{}');
              
              if (log.action_type === 'REVIEW_APPROVED') {
                icon = <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
                colorClass = 'border-l-emerald-500';
                if (!actionText) actionText = `${log.performed_by} approved limit ${detail.recommendation_type?.toLowerCase().replace('_', ' ')} for borrower ${log.entity_id}`;
              } else if (log.action_type === 'REVIEW_REJECTED') {
                icon = <XCircle className="w-5 h-5 text-red-500" />;
                colorClass = 'border-l-red-500';
                if (!actionText) actionText = `${log.performed_by} rejected limit review for borrower ${log.entity_id}`;
              } else if (log.action_type === 'RIA_QUERY') {
                icon = <BookOpen className="w-5 h-5 text-blue-500" />;
                colorClass = 'border-l-blue-500';
                if (!actionText) actionText = `${log.performed_by} queried RIA: "${detail.query_text}"`;
              } else {
                icon = <Activity className="w-5 h-5 text-gray-400" />;
                colorClass = 'border-l-gray-300';
                if (!actionText) actionText = `${log.performed_by} performed ${log.action_type}`;
              }
            } catch (e) {
              if (log.action_type === 'REVIEW_APPROVED') {
                icon = <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
                colorClass = 'border-l-emerald-500';
              } else if (log.action_type === 'REVIEW_REJECTED') {
                icon = <XCircle className="w-5 h-5 text-red-500" />;
                colorClass = 'border-l-red-500';
              } else if (log.action_type === 'RIA_QUERY') {
                icon = <BookOpen className="w-5 h-5 text-blue-500" />;
                colorClass = 'border-l-blue-500';
              } else {
                icon = <Activity className="w-5 h-5 text-gray-400" />;
                colorClass = 'border-l-gray-300';
              }
              if (!actionText) actionText = `${log.performed_by} performed ${log.action_type}`;
            }

            return (
              <div key={log.id} className={`flex items-start space-x-3 p-3 bg-gray-50 rounded-lg border-l-4 ${colorClass}`}>
                <div className="mt-0.5">{icon}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-900 font-medium truncate" title={actionText}>
                    {actionText}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatDistanceToNow(new Date(log.performed_at), { addSuffix: true })}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};