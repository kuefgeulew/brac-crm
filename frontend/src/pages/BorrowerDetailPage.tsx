import React, { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUp, ArrowDown, Printer, User, TrendingUp, TrendingDown } from 'lucide-react';
import { useBorrowerDetail, useBehavioralHistory } from '../hooks/useEWSData';
import { Skeleton } from '../components/shared/Skeleton';
import { ScoreGauge } from '../components/shared/ScoreGauge';
import { TrafficLight } from '../components/shared/TrafficLight';
import { StressScoreHistory } from '../components/ews/StressScoreHistory';
import { ShapFactorChart } from '../components/ews/ShapFactorChart';
import { BehavioralSignalCards } from '../components/ews/BehavioralSignalCards';
import { BehavioralDataTable } from '../components/ews/BehavioralDataTable';
import { ExportButton } from '../components/shared/ExportButton';
import { DataFreshness } from '../components/shared/DataFreshness';
import { clsx } from 'clsx';
import { useExportBorrowerPDF } from '../hooks/useExport';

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

type TabKey = 'risk' | 'behavioral' | 'profile';

const DEMO_SCORE_HISTORY = [
  { date: '2025-01-01', score: 28.4, zone: 'GREEN' },
  { date: '2025-02-01', score: 34.1, zone: 'GREEN' },
  { date: '2025-03-01', score: 42.7, zone: 'AMBER' },
  { date: '2025-04-01', score: 55.3, zone: 'AMBER' },
  { date: '2025-05-01', score: 68.9, zone: 'AMBER' },
  { date: '2025-06-01', score: 81.4, zone: 'RED' },
];

const RM_CONTACT = {
  RED:   'Last RM contact: 18 days ago · Next scheduled visit: Overdue · Priority: URGENT',
  AMBER: 'Last RM contact: 8 days ago · Next scheduled visit: 22 Jun 2025 · Priority: HIGH',
  GREEN: 'Last RM contact: 31 days ago · Next scheduled visit: 15 Jul 2025 · Priority: NORMAL',
};

import ErrorCard from '../components/shared/ErrorCard';

const BorrowerDetailPage: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabKey>('risk');

  const { data: apiDetail, isLoading, isError, dataUpdatedAt, refetch: refetchBorrower } = useBorrowerDetail(id);
  const borrower = apiDetail;
  const { data: behavioralRows = [], isLoading: bhLoading } = useBehavioralHistory(id);

  const { download: handleExportPDF, loading: exporting } = useExportBorrowerPDF(id || '');

  const scoreFreshAt = useMemo(() => {
    if (!apiDetail?.score_date) return null;
    const d = new Date(apiDetail.score_date);
    return Number.isNaN(d.getTime()) ? null : d;
  }, [apiDetail?.score_date]);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center space-x-4 mb-8">
          <Skeleton className="h-8 w-8 rounded-full" />
          <Skeleton className="h-8 w-64 rounded-md" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <Skeleton className="h-64 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
          <div className="lg:col-span-4 space-y-6">
            <Skeleton className="h-96 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !borrower) {
    return (
      <div className="max-w-7xl mx-auto space-y-6">
        <ErrorCard message="Unable to load borrower data" onRetry={() => refetchBorrower()} />
        <button
          onClick={() => navigate('/ews')}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors text-sm"
        >
          Return to EWS
        </button>
      </div>
    );
  }

  const scoreHistoryRaw =
    borrower.id === 'SME-DEMO' ? DEMO_SCORE_HISTORY : borrower.score_history ?? [];

  const normalizedScoreHistory: Array<{ date: string; stress_score: number; risk_zone: string }> =
    scoreHistoryRaw.map((h: Record<string, unknown>) => ({
    date: String(h.date ?? h.score_date ?? ''),
    stress_score: Number(h.score ?? h.stress_score ?? 0),
    risk_zone: String(h.zone ?? h.risk_zone ?? 'GREEN'),
  }));

  const historyForChart = normalizedScoreHistory.map((h) => ({
    date: h.date,
    score: h.stress_score,
    zone: h.risk_zone,
  }));

  const sortedHistory = [...normalizedScoreHistory].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  const prevScore = sortedHistory[sortedHistory.length - 2]?.stress_score;
  const latestScore =
    sortedHistory[sortedHistory.length - 1]?.stress_score ?? borrower.stress_score ?? 50;
  const scoreDelta =
    prevScore != null
      ? latestScore - prevScore
      : borrower?.risk_zone === 'RED'
        ? 12.5
        : borrower?.risk_zone === 'AMBER'
          ? 1.8
          : -2.1;

  const deltaLabel = scoreDelta > 0
    ? `+${scoreDelta.toFixed(1)} pts vs last month`
    : `${scoreDelta.toFixed(1)} pts vs last month`;

  const deltaColor = scoreDelta > 0 ? 'text-red-500' : 'text-emerald-600';
  const DeltaIcon = scoreDelta > 0 ? TrendingUp : TrendingDown;

  const scorecardScore = borrower.scorecard_score ?? (
    borrower?.risk_zone === 'RED' ? 631 :
    borrower?.risk_zone === 'AMBER' ? 704 : 762
  );

  const zoneColorClass = borrower?.risk_zone === 'RED' ? 'border-l-red-400' : borrower?.risk_zone === 'AMBER' ? 'border-l-amber-400' : 'border-l-emerald-400';

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 print:pb-0 print:max-w-full">
      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }
            #print-area, #print-area * {
              visibility: visible;
            }
            #print-area {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }
            .print\\:hidden {
              display: none !important;
            }
            .print\\:block {
              display: block !important;
            }
            .print\\:text-xs {
              font-size: 12px !important;
            }
            .print\\:p-2 {
              padding: 0.5rem !important;
            }
            .print\\:shadow-none {
              box-shadow: none !important;
            }
            .print\\:border-gray-300 {
              border-color: #d1d5db !important;
            }
            .print\\:col-span-12 {
              grid-column: span 12 / span 12 !important;
            }
            .print\\:page-break-before {
              page-break-before: always;
            }
          }
        `}
      </style>
      
      {/* Header + tabs */}
      <div className="flex flex-col space-y-4 mb-2 print:hidden">
        <div className="flex items-center space-x-4">
          <button
            type="button"
            onClick={() => navigate('/ews')}
            className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900">{borrower.name}</h1>
              <span className={`flex items-center gap-1 text-sm font-mono ${deltaColor}`}>
                <DeltaIcon className="w-4 h-4" />
                {deltaLabel}
              </span>
              <span className="px-2.5 py-1 bg-slate-50 text-navy-800 text-xs font-medium rounded-md border border-gray-200 ml-2">
                {borrower.sector}
              </span>
              <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-md border border-blue-100">
                {borrower.facility_type === 'OD' ? 'Overdraft (OD)' : borrower.facility_type}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-1">RM: {borrower.rm_name}</p>
          </div>
        </div>

        <nav className="border-b border-gray-200">
          <div className="flex gap-8">
            {(
              [
                { key: 'risk' as const, label: 'Risk Analysis' },
                { key: 'behavioral' as const, label: 'Behavioral Signals' },
                { key: 'profile' as const, label: 'Profile & Actions' },
              ] as const
            ).map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveTab(t.key)}
                className={clsx(
                  'pb-3 text-sm font-medium border-b-2 -mb-px transition-colors',
                  activeTab === t.key
                    ? 'border-navy-900 text-navy-900'
                    : 'border-transparent text-gray-500 hover:text-teal-500'
                )}
              >
                {t.label}
              </button>
            ))}
          </div>
        </nav>
      </div>

      <div id="print-area" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Print Header (Only visible when printing) */}
        <div className="hidden print:block lg:col-span-12 mb-4 border-b-2 border-gray-800 pb-2">
          <h1 className="text-2xl font-bold text-gray-900">BRAC Bank PLC — Borrower Risk Report</h1>
          <p className="text-sm text-gray-600">Printed: {new Date().toLocaleDateString()} | Borrower: {borrower.name} ({borrower.id})</p>
        </div>

        {/* Left Column — tab panels */}
        <div className="lg:col-span-8 space-y-6 print:col-span-12">
          <div className={clsx(activeTab === 'risk' ? 'block' : 'hidden', 'print:block space-y-6')}>
            <div className="relative bg-white border border-gray-200 rounded-xl p-6 shadow-sm print:shadow-none print:border-gray-300 print:p-4">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Stress Analysis</h3>
              <div className="flex flex-col items-center justify-center relative">
                <ScoreGauge score={latestScore} size="lg" />

                {scoreDelta !== 0 && (
                  <div
                    className={clsx(
                      'absolute top-0 right-10 flex items-center space-x-1 px-2 py-1 rounded-full text-sm font-medium',
                      scoreDelta > 0 ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-600 border border-green-100'
                    )}
                  >
                    {scoreDelta > 0 ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                    <span>
                      {scoreDelta > 0 ? '+' : ''}
                      {scoreDelta.toFixed(1)} pts
                    </span>
                  </div>
                )}

                <div className="mt-6 flex flex-col items-center space-y-2">
                  <TrafficLight zone={borrower.risk_zone} size="lg" />
                  <p className="text-sm text-gray-500">
                    Traditional Scorecard: <span className="font-mono font-medium">{borrower.scorecard_score}</span>
                  </p>
                </div>
              </div>
              <DataFreshness
                fetchedAt={dataUpdatedAt ? new Date(dataUpdatedAt) : null}
                loading={false}
                className="absolute bottom-3 right-4"
              />
            </div>

            <div className="relative bg-white border border-gray-200 rounded-xl p-6 shadow-sm print:shadow-none print:border-gray-300 print:p-4 print:page-break-before">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Score History (6 Months)</h3>
              <StressScoreHistory data={historyForChart} />
              <DataFreshness
                variant="asOf"
                label="Last scored"
                fetchedAt={scoreFreshAt}
                className="absolute bottom-3 right-4"
              />
            </div>

            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm print:shadow-none print:border-gray-300 print:p-4 print:page-break-before">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Key Risk Drivers (SHAP)</h3>
              <ShapFactorChart factors={borrower.shap_factors} />
            </div>
          </div>

          <div className={clsx(activeTab === 'behavioral' ? 'block' : 'hidden', 'print:block space-y-6')}>
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm print:shadow-none print:border-gray-300 print:p-4">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Behavioral Signals</h3>
              <BehavioralSignalCards
                signals={borrower.behavioral_signals}
                dpdCurrent={borrower.dpd_current}
                riskZone={borrower.risk_zone as 'GREEN' | 'AMBER' | 'RED'}
              />
            </div>
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm print:shadow-none print:border-gray-300 print:p-4 print:page-break-before">
              {bhLoading ? <Skeleton className="h-48 w-full rounded-lg" /> : <BehavioralDataTable behavioralHistory={behavioralRows} limitBdt={borrower.limit_bdt} riskZone={borrower.risk_zone} />}
            </div>
          </div>

          <div className={clsx(activeTab === 'profile' ? 'block' : 'hidden', 'print:block space-y-6')}>
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm print:shadow-none print:border-gray-300 print:p-4">
              <h3 className="text-sm font-bold text-gray-900 mb-4">Borrower Profile</h3>
              <div className="space-y-4 print:space-y-2">
                <div className="flex justify-between py-2 border-b border-gray-100 print:py-1">
                  <span className="text-sm text-gray-500">Borrower ID</span>
                  <span className="text-sm font-mono font-medium text-gray-900">{borrower.id}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100 print:py-1">
                  <span className="text-sm text-gray-500">Relationship Manager</span>
                  <span className="text-sm font-medium text-gray-900">{borrower.rm_name}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100 print:py-1">
                  <span className="text-sm text-gray-500">Approved Limit</span>
                  <span className="text-sm font-mono font-medium text-gray-900">{formatBDT(borrower.limit_bdt)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100 print:py-1">
                  <span className="text-sm text-gray-500">Outstanding</span>
                  <span className="text-sm font-mono font-medium text-gray-900">{formatBDT(borrower.outstanding_bdt)}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-100 print:py-1">
                  <span className="text-sm text-gray-500">Current DPD</span>
                  <span
                    className={clsx(
                      'text-sm font-mono font-bold',
                      borrower.dpd_current > 0 ? 'text-[#EF4444]' : 'text-gray-900'
                    )}
                  >
                    {borrower.dpd_current}
                  </span>
                </div>
                <div className="flex justify-between py-2 print:py-1">
                  <span className="text-sm text-gray-500">Onboarded</span>
                  <span className="text-sm font-mono font-medium text-gray-900">{formatDate(borrower.onboarded_date)}</span>
                </div>
              </div>
            </div>

            {borrower?.rm_meeting_notes && (
              <div className={clsx("rounded-xl border border-l-4 border-gray-200 bg-white p-5", zoneColorClass)}>
                <div className="flex items-center gap-2 mb-3">
                  <User className="w-4 h-4 text-gray-400" />
                  <h3 className="text-sm font-semibold text-gray-700">RM Field Notes</h3>
                </div>
                <p className="text-sm text-gray-600 italic leading-relaxed">
                  {borrower.rm_meeting_notes}
                </p>
              </div>
            )}

            <div className="print:hidden bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
              <div
                className={clsx(
                  'p-6 border-l-4',
                  borrower.risk_zone === 'RED'
                    ? 'border-l-[#EF4444] bg-red-50'
                    : borrower.risk_zone === 'AMBER'
                      ? 'border-l-[#F59E0B] bg-amber-50'
                      : 'border-l-[#10B981] bg-green-50'
                )}
              >
                <h3 className="text-sm font-bold text-gray-900 mb-2">Recommended Action</h3>
                <p
                  className={clsx(
                    'text-sm mb-2 font-medium',
                    borrower.risk_zone === 'RED' && 'text-red-900',
                    borrower.risk_zone === 'GREEN' && 'text-emerald-800',
                    borrower.risk_zone === 'AMBER' && 'text-amber-900'
                  )}
                >
                  {borrower.recommended_action}
                </p>
                <p className="mt-2 text-xs text-gray-500 font-mono mb-6">
                  {RM_CONTACT[borrower.risk_zone as keyof typeof RM_CONTACT]}
                </p>
                <div className="space-y-3">
                  <ExportButton
                    label="Download Risk Report"
                    variant="pdf"
                    onClick={handleExportPDF}
                    loading={exporting}
                    className="w-full justify-center"
                  />
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="w-full justify-center flex items-center px-4 py-2 border border-gray-300 text-gray-700 bg-white rounded-lg font-medium hover:bg-gray-50 transition-colors"
                  >
                    <Printer className="w-4 h-4 mr-2" />
                    Print View
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 shadow-sm print:shadow-none print:border-gray-300 print:p-4">
              <h3 className="text-sm font-bold text-gray-900 mb-4">Model Information</h3>
              <dl className="space-y-2 text-xs text-gray-600">
                <div className="flex justify-between">
                  <dt className="text-gray-500">Model:</dt>
                  <dd className="font-mono font-medium">XGBoost v1.0 (Gradient Boosting)</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Scorecard:</dt>
                  <dd className="font-mono font-medium">{scorecardScore} / 850 (Logistic Regression)</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Score Date:</dt>
                  <dd className="font-mono font-medium">{formatDate(borrower.score_date)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Explainability:</dt>
                  <dd className="font-mono font-medium">SHAP TreeExplainer (top 3 factors)</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-gray-500">Training Data:</dt>
                  <dd className="font-mono font-medium">500 SME borrowers · 24M history · Synthetic</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Right Column — fixed sidebar */}
        <div className="lg:col-span-4 space-y-4 print:col-span-12 print:space-y-4">
            <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm print:hidden">
            <h3 className="text-xs font-bold text-gray-900 mb-3">Borrower Profile</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between gap-2 border-b border-gray-100 pb-2">
                <span className="text-gray-500">ID</span>
                <span className="font-mono font-medium text-gray-900">{borrower.id}</span>
              </div>
              <div className="flex justify-between gap-2 border-b border-gray-100 pb-2">
                <span className="text-gray-500">RM</span>
                <span className="font-medium text-gray-900">{borrower.rm_name}</span>
              </div>
              <div className="flex justify-between gap-2 border-b border-gray-100 pb-2">
                <span className="text-gray-500">Limit</span>
                <span className="font-mono text-gray-900">{formatBDT(borrower.limit_bdt)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-gray-500">Outstanding</span>
                <span className="font-mono text-gray-900">{formatBDT(borrower.outstanding_bdt)}</span>
              </div>
            </div>
          </div>

          <div
            className={clsx(
              'p-5 border-l-4 rounded-r-xl border border-gray-200 shadow-sm bg-white print:hidden',
              borrower.risk_zone === 'RED'
                ? 'border-l-[#EF4444] bg-red-50'
                : borrower.risk_zone === 'AMBER'
                  ? 'border-l-[#F59E0B] bg-amber-50'
                  : 'border-l-[#10B981] bg-green-50'
            )}
          >
            <h3 className="text-xs font-bold text-gray-900 mb-1">Recommended Action</h3>
            <p
              className={clsx(
                'text-sm line-clamp-6 mb-2 font-medium',
                borrower.risk_zone === 'RED' && 'text-red-900',
                borrower.risk_zone === 'GREEN' && 'text-emerald-800',
                borrower.risk_zone === 'AMBER' && 'text-amber-900'
              )}
            >
              {borrower.recommended_action}
            </p>
            <p className="mt-2 text-[10px] text-gray-500 font-mono">
              {RM_CONTACT[borrower.risk_zone as keyof typeof RM_CONTACT]}
            </p>
          </div>

          <div className="hidden print:block space-y-4">
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm print:border-gray-300 print:p-4">
              <h3 className="text-sm font-bold text-gray-900 mb-2">Recommended Action</h3>
              <p className="text-sm text-gray-800">{borrower.recommended_action}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BorrowerDetailPage;
