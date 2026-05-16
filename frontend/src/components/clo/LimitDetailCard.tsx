import React, { useState } from 'react';
import { clsx } from 'clsx';
import { Check, X, Loader2 } from 'lucide-react';
import { LimitReview } from '../../types/clo';
import { useApproveMutation, useRejectMutation } from '../../hooks/useCLOData';
import { formatBDT, formatDate } from '../../lib/formatters';
import { useAuthStore } from '../../store/authStore';

interface LimitDetailCardProps {
  review: LimitReview;
}

function confidencePercent(raw: number | undefined): number {
  const v = Number(raw ?? 0);
  if (v <= 0) return 85;
  return v > 0 && v <= 1 ? Math.round(v * 100) : Math.min(100, Math.round(v));
}

export const LimitDetailCard: React.FC<LimitDetailCardProps> = ({ review }) => {
  const { userName } = useAuthStore();
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [isApproving, setIsApproving] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);

  const approveMutation = useApproveMutation();
  const rejectMutation = useRejectMutation();

  const changeAmt = review.recommended_limit - review.current_limit_bdt;
  const changePctRaw = review.current_limit_bdt ? (changeAmt / review.current_limit_bdt) * 100 : 0;
  const changePct = changePctRaw.toFixed(0);
  const pctConf = confidencePercent(review.confidence_score);
  const isIncrease = review.recommendation_type === 'STEP_UP' && changeAmt > 0;

  const handleApprove = async () => {
    setErrorText(null);
    try {
      setIsApproving(true);
      await new Promise((resolve) => setTimeout(resolve, 500));
      await approveMutation.mutateAsync({ id: review.id, reviewed_by: userName });
    } catch {
      setErrorText('Failed to approve limit recommendation.');
    } finally {
      setIsApproving(false);
    }
  };

  const handleReject = async () => {
    setErrorText(null);
    if (!showRejectInput) {
      setShowRejectInput(true);
      return;
    }

    if (!rejectReason.trim()) {
      setErrorText('Please provide a reason for rejection.');
      return;
    }

    try {
      setIsRejecting(true);
      await new Promise((resolve) => setTimeout(resolve, 500));
      await rejectMutation.mutateAsync({
        id: review.id,
        reason: rejectReason,
        reviewed_by: userName,
      });
      setShowRejectInput(false);
    } catch {
      setErrorText('Failed to reject limit recommendation.');
    } finally {
      setIsRejecting(false);
    }
  };

  const decisionPerson = review.reviewed_by || userName;
  const decidedOn = formatDate(review.reviewed_at);

  const typeColorClass =
    review.recommendation_type === 'STEP_UP'
      ? 'bg-green-100 text-green-700'
      : review.recommendation_type === 'FREEZE'
        ? 'bg-red-100 text-red-700'
        : 'bg-gray-100 text-gray-700';

  const statusColorClass =
    review.status === 'PENDING'
      ? 'bg-blue-100 text-blue-700'
      : review.status === 'APPROVED'
        ? 'bg-green-100 text-green-700'
        : 'bg-red-100 text-red-700';

  return (
    <div className="flex flex-col h-full">
      {errorText && (
        <div className="p-3 mb-4 rounded-lg text-sm font-medium bg-red-50 text-red-800">{errorText}</div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <span
            className={clsx(
              'px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider',
              typeColorClass
            )}
          >
            {review.recommendation_type}
          </span>
          <span
            className={clsx(
              'px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border',
              statusColorClass,
              'border-current bg-white'
            )}
          >
            {review.status}
          </span>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="text-xs text-gray-500 mb-1">Confidence</span>
          <div className="flex items-center space-x-2">
            <div className="w-28 h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-teal-500 rounded-full" style={{ width: `${pctConf}%` }} />
            </div>
            <span className="font-mono text-sm font-semibold text-gray-900">{pctConf}%</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="p-5 bg-gray-50 rounded-xl border border-gray-100">
          <p className="text-xs text-gray-500 mb-1">Current Limit</p>
          <p className="font-mono text-xl font-medium text-gray-900">{formatBDT(review.current_limit_bdt)}</p>
        </div>
        <div className="p-5 bg-blue-50 rounded-xl border border-blue-100">
          <p className="text-xs text-blue-600 mb-1">Recommended Limit</p>
          <p className="font-mono text-xl font-bold text-blue-900">{formatBDT(review.recommended_limit)}</p>
        </div>
      </div>

      <div className="flex items-center justify-between p-5 bg-white border border-gray-200 rounded-xl mb-6 shadow-sm">
        <span className="text-sm font-medium text-gray-700">Net Change</span>
        <div className="text-right">
          {review.recommendation_type === 'FREEZE' ? (
            <span className="font-mono text-lg font-bold text-red-600">No increase (Freeze)</span>
          ) : isIncrease ? (
            <span className="font-mono text-lg font-bold text-emerald-600">
              +{formatBDT(Math.abs(changeAmt))} (+{changePct}%)
            </span>
          ) : changeAmt === 0 ? (
            <span className="font-mono text-lg font-semibold text-gray-600">No change</span>
          ) : (
            <span className="font-mono text-lg font-bold text-red-600">
              −{formatBDT(Math.abs(changeAmt))} ({changePct}%)
            </span>
          )}
        </div>
      </div>

      {review.status === 'PENDING' && (
        <div className="mt-auto space-y-3">
          {showRejectInput && (
            <div className="animate-in fade-in slide-in-from-top-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Reason for Rejection</label>
              <textarea
                className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-red-500 focus:border-red-500"
                rows={3}
                placeholder="Please explain why you are rejecting this recommendation..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />
              <div className="flex justify-end mt-2 space-x-2">
                <button
                  type="button"
                  className="px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-md"
                  onClick={() => setShowRejectInput(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={handleReject}
              disabled={isRejecting || isApproving}
              className="flex-1 flex justify-center items-center py-2.5 px-4 border border-red-300 bg-white text-red-600 rounded-lg hover:bg-red-50 font-medium transition-colors disabled:opacity-50"
            >
              {isRejecting ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <X className="w-5 h-5 mr-1.5" />
                  Reject
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleApprove}
              disabled={isApproving || isRejecting || showRejectInput}
              className="flex-1 flex justify-center items-center py-2.5 px-4 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-medium transition-colors disabled:opacity-50 shadow-sm"
            >
              {isApproving ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <Check className="w-5 h-5 mr-1.5" />
                  Approve
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {review.status !== 'PENDING' && (
        <div
          className={clsx(
            'mt-auto p-4 rounded-xl flex items-start gap-3 border',
            review.status === 'APPROVED'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-red-50 border-red-200 text-red-900'
          )}
        >
          {review.status === 'APPROVED' ? (
            <Check className="w-5 h-5 mt-0.5 text-emerald-600 shrink-0" />
          ) : (
            <X className="w-5 h-5 mt-0.5 text-red-600 shrink-0" />
          )}
          <p className="text-sm font-medium">
            {review.status === 'APPROVED'
              ? `✓ Limit review approved by ${decisionPerson} on ${decidedOn}`
              : `Limit review rejected by ${decisionPerson} on ${decidedOn}`}
          </p>
        </div>
      )}
    </div>
  );
};
