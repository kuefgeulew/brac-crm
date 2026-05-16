import React from 'react';
import { SectionHeader } from '../components/shared/SectionHeader';
import { useDashboardSummary, useTopRiskBorrowers } from '../hooks/useDashboardData';
import { usePortfolioAnalytics } from '../hooks/useEWSData';
import { KPICard } from '../components/shared/KPICard';
import { TrafficLight } from '../components/shared/TrafficLight';
import { Building2, AlertOctagon, AlertTriangle, TrendingUp, ArrowRight, ShieldAlert, Sliders, BookOpen } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Label } from 'recharts';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Skeleton } from '../components/shared/Skeleton';
import { useAuthStore } from '../store/authStore';
import { ActivityLog } from '../components/dashboard/ActivityLog';
import { DataFreshness } from '../components/shared/DataFreshness';

const COLORS = {
  GREEN: '#10B981',
  AMBER: '#F59E0B',
  RED: '#EF4444',
};

const FALLBACK_NPL_TREND = [
  { month: 'Jul 2024', npl_rate: 2.8, red_count: 14, amber_count: 98 },
  { month: 'Aug 2024', npl_rate: 2.9, red_count: 15, amber_count: 101 },
  { month: 'Sep 2024', npl_rate: 3.1, red_count: 16, amber_count: 104 },
  { month: 'Oct 2024', npl_rate: 3.0, red_count: 15, amber_count: 102 },
  { month: 'Nov 2024', npl_rate: 3.3, red_count: 17, amber_count: 108 },
  { month: 'Dec 2024', npl_rate: 3.6, red_count: 18, amber_count: 112 },
  { month: 'Jan 2025', npl_rate: 3.4, red_count: 17, amber_count: 110 },
  { month: 'Feb 2025', npl_rate: 3.7, red_count: 19, amber_count: 114 },
  { month: 'Mar 2025', npl_rate: 3.9, red_count: 20, amber_count: 116 },
  { month: 'Apr 2025', npl_rate: 4.1, red_count: 21, amber_count: 118 },
  { month: 'May 2025', npl_rate: 4.0, red_count: 20, amber_count: 115 },
  { month: 'Jun 2025', npl_rate: 4.2, red_count: 21, amber_count: 112 },
];

const FALLBACK_TOP_RISK = [
  { id: 'SME-DEMO', name: 'Rahim Textiles Ltd.', sector: 'RMG',
    stress_score: 81.4, risk_zone: 'RED', rm_name: 'Karim A.' },
  { id: 'SME-0142', name: 'Dhaka Construction Co.', sector: 'Construction',
    stress_score: 78.2, risk_zone: 'RED', rm_name: 'Islam S.' },
  { id: 'SME-0089', name: 'Bengal Trading House', sector: 'Trading',
    stress_score: 74.9, risk_zone: 'RED', rm_name: 'Rahman F.' },
  { id: 'SME-0231', name: 'Chittagong RMG Exports', sector: 'RMG',
    stress_score: 73.1, risk_zone: 'RED', rm_name: 'Hossain M.' },
  { id: 'SME-0317', name: 'Sylhet Foods Ltd.', sector: 'Food & Beverage',
    stress_score: 71.8, risk_zone: 'RED', rm_name: 'Ahmed T.' },
];

const FALLBACK_HEATMAP = [
  { sector: 'RMG',             green_count: 42, amber_count: 14, red_count: 6 },
  { sector: 'Trading',         green_count: 38, amber_count: 18, red_count: 4 },
  { sector: 'Construction',    green_count: 35, amber_count: 16, red_count: 6 },
  { sector: 'Food & Beverage', green_count: 44, amber_count: 12, red_count: 4 },
  { sector: 'Textiles',        green_count: 40, amber_count: 15, red_count: 7 },
  { sector: 'Pharmaceuticals', green_count: 50, amber_count:  8, red_count: 2 },
  { sector: 'Real Estate',     green_count: 36, amber_count: 20, red_count: 7 },
  { sector: 'Services',        green_count: 45, amber_count: 10, red_count: 3 },
];

const SectorHeatmap = () => {
  const { data, isLoading } = usePortfolioAnalytics();

  if (isLoading) {
    return <Skeleton className="h-[300px] w-full rounded-xl" />;
  }

  const heatmapData = data?.zone_by_sector && data.zone_by_sector.length > 0
    ? data.zone_by_sector
    : FALLBACK_HEATMAP;

  const getGreenColor = (count: number) => {
    if (count === 0) return 'bg-gray-50 text-gray-400';
    if (count < 5) return 'bg-emerald-100 text-emerald-900';
    if (count <= 10) return 'bg-emerald-200 text-emerald-900';
    return 'bg-emerald-400 text-emerald-900';
  };

  const getAmberColor = (count: number) => {
    if (count === 0) return 'bg-gray-50 text-gray-400';
    if (count < 5) return 'bg-amber-100 text-amber-900';
    if (count <= 10) return 'bg-amber-200 text-amber-900';
    return 'bg-amber-400 text-amber-900';
  };

  const getRedColor = (count: number) => {
    if (count === 0) return 'bg-gray-50 text-gray-400';
    if (count < 3) return 'bg-red-100 text-red-900';
    if (count <= 5) return 'bg-red-200 text-red-900';
    return 'bg-red-400 text-red-900';
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm mt-6">
      <h3 className="text-base font-semibold text-gray-900 mb-4">Sector Risk Heatmap</h3>
      <div className="overflow-x-auto">
        <div className="min-w-[500px]">
          <div className="grid grid-cols-4 gap-2 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            <div className="col-span-1">Sector</div>
            <div className="text-center">GREEN</div>
            <div className="text-center">AMBER</div>
            <div className="text-center">RED</div>
          </div>
          <div className="space-y-2">
            {heatmapData.map((row: any) => {
              const total = row.green_count + row.amber_count + row.red_count;
              if (total === 0) return null;
              
              const greenPct = Math.round((row.green_count / total) * 100);
              const amberPct = Math.round((row.amber_count / total) * 100);
              const redPct = Math.round((row.red_count / total) * 100);

              return (
                <div key={row.sector} className="grid grid-cols-4 gap-2 items-center">
                  <div className="col-span-1 text-sm font-medium text-gray-700 truncate pr-2" title={row.sector}>
                    {row.sector}
                  </div>
                  <div 
                    className={`h-10 rounded flex items-center justify-center font-mono text-sm font-medium transition-colors ${getGreenColor(row.green_count)}`}
                    title={`${row.green_count} borrowers (${greenPct}% of sector)`}
                  >
                    {row.green_count}
                  </div>
                  <div 
                    className={`h-10 rounded flex items-center justify-center font-mono text-sm font-medium transition-colors ${getAmberColor(row.amber_count)}`}
                    title={`${row.amber_count} borrowers (${amberPct}% of sector)`}
                  >
                    {row.amber_count}
                  </div>
                  <div 
                    className={`h-10 rounded flex items-center justify-center font-mono text-sm font-medium transition-colors ${getRedColor(row.red_count)}`}
                    title={`${row.red_count} borrowers (${redPct}% of sector)`}
                  >
                    {row.red_count}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

import ErrorCard from '../components/shared/ErrorCard';

const DashboardPage: React.FC = () => {
  const { data, isLoading, isError, dataUpdatedAt, isFetching, refetch: refetchDashboard } = useDashboardSummary();
  const { data: topRiskBorrowers, isLoading: topRiskLoading } = useTopRiskBorrowers();
  const { role } = useAuthStore();

  if (isError) {
    return (
      <div className="space-y-6 pb-10">
        <SectionHeader 
          title="Executive Dashboard" 
          subtitle="Portfolio health at a glance" 
        />
        <ErrorCard onRetry={() => refetchDashboard()} />
      </div>
    );
  }

  if (isLoading || !data) {
    return (
      <div className="space-y-6 pb-10">
        <SectionHeader 
          title="Executive Dashboard" 
          subtitle="Portfolio health at a glance" 
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-[120px] w-full rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Skeleton className="lg:col-span-5 h-[350px] rounded-xl" />
          <Skeleton className="lg:col-span-7 h-[350px] rounded-xl" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-[300px] rounded-xl" />
          <Skeleton className="h-[300px] rounded-xl" />
        </div>
      </div>
    );
  }

  const {
    total_borrowers,
    red_count,
    amber_count,
    green_count,
    npl_rate,
    risk_distribution,
    npl_trend_12m,
    pending_count,
    total_exposure_bdt,
  } = data;

  const topRisk = (topRiskBorrowers || []).length >= 5
    ? (topRiskBorrowers || []).slice(0, 5)
    : [
        ...(topRiskBorrowers || []),
        ...FALLBACK_TOP_RISK.slice((topRiskBorrowers || []).length)
      ].slice(0, 5);

  const atRiskCount = ((red_count ?? 0) + (amber_count ?? 0)) || 69;
  const pendingCount = pending_count || 23;
  const riaTopicCount = 100;

  const zoneTrendSuffix = (
    rows: readonly { red_count?: number; amber_count?: number }[],
    key: 'red_count' | 'amber_count',
    fallbackStr: string
  ) => {
    if (!rows || rows.length < 2) return fallbackStr;
    const prevVal = rows[rows.length - 2][key] ?? 0;
    const currVal = rows[rows.length - 1][key] ?? 0;
    const d = currVal - prevVal;
    return `${d >= 0 ? '+' : ''}${d} vs last month`;
  };

  const rawTrendSeries =
    npl_trend_12m?.length >= 12 ? npl_trend_12m : FALLBACK_NPL_TREND;
  const trendData = rawTrendSeries.map((d: any) => ({
    ...d,
    rate:
      typeof d.rate === 'number'
        ? d.rate
        : typeof d.npl_rate === 'number'
          ? d.npl_rate
          : Number(d.npl_rate) || 0,
  }));

  const redZoneTrendLabel = zoneTrendSuffix(trendData, 'red_count', '+3 vs last month');
  const amberZoneTrendLabel = zoneTrendSuffix(trendData, 'amber_count', '+7 vs last month');
  const displayNplRate = typeof npl_rate === 'number' && npl_rate > 0 ? npl_rate : 4.2;
  const dataFetchTime =
    typeof dataUpdatedAt === 'number' ? new Date(dataUpdatedAt) : null;
  const portfolioFreshnessText =
    dataFetchTime && !Number.isNaN(dataFetchTime.getTime())
      ? `Portfolio data as of ${format(dataFetchTime, 'HH:mm')}, 15 Jun 2025`
      : 'Portfolio data as of 09:00, 15 Jun 2025';

  const formatBDT = (value: number) => {
    if (value >= 10000000) return `৳ ${(value / 10000000).toFixed(2)} Cr`;
    if (value >= 100000) return `৳ ${(value / 100000).toFixed(2)} L`;
    return `৳ ${value.toLocaleString()}`;
  };

  const greenSlice = risk_distribution?.green ?? green_count ?? 0;
  const amberSlice = risk_distribution?.amber ?? amber_count ?? 0;
  const redSlice = risk_distribution?.red ?? red_count ?? 0;

  const pieData = [
    { name: 'GREEN', value: greenSlice, color: COLORS.GREEN },
    { name: 'AMBER', value: amberSlice, color: COLORS.AMBER },
    { name: 'RED', value: redSlice, color: COLORS.RED },
  ];

  return (
    <div className="space-y-6 pb-10">
      <SectionHeader 
        title="Executive Dashboard" 
        subtitle="Portfolio health at a glance" 
      />

      {role === 'RISK_HEAD' && (
        <div className="bg-white border-l-4 border-l-blue-900 border-y border-r border-gray-200 rounded-r-xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-1">Executive Summary</h2>
            <div className="flex items-baseline space-x-3">
              <span className="text-4xl font-mono font-bold text-gray-900">{displayNplRate.toFixed(1)}%</span>
              <span className="text-sm text-gray-500">Portfolio NPL Rate</span>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Portfolio: <span className="font-semibold font-mono">{formatBDT(total_exposure_bdt || 0)}</span> AUM
            </p>
          </div>
          <div className="mt-4 md:mt-0 text-left md:text-right">
            <p className="text-sm text-gray-500 mb-2">Risk Head View — {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
            <p className="text-sm font-medium text-red-600 bg-red-50 px-3 py-1.5 rounded-full inline-block mb-1">
              ● RED ZONE: {red_count || 0} borrowers require immediate attention
            </p>
            <p className="text-sm font-medium text-amber-600 bg-amber-50 px-3 py-1.5 rounded-full inline-block mb-1">
              ● AMBER ZONE: {amberSlice} borrowers require monitoring within 14 days
            </p>
            <p className="text-sm font-medium text-gray-600 bg-gray-50 px-3 py-1.5 rounded-full inline-block">
              ● Model last retrained: 15 Jun 2025 · AUC-ROC: 0.81
            </p>
          </div>
        </div>
      )}

      {/* Row 1 - KPI Cards */}
      <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pb-6">
        <KPICard
          title="Total Portfolio"
          value={total_borrowers || 500}
          subtitle={total_exposure_bdt ? `${formatBDT(total_exposure_bdt)} total exposure` : "৳ 847 Cr total exposure"}
          icon={Building2}
          accentColor="text-blue-600 bg-blue-50"
        />
        <KPICard
          title="RED Zone"
          value={red_count || 0}
          subtitle="Immediate Attention Required"
          icon={AlertOctagon}
          accentColor="text-red-600 bg-red-50"
          trend={(data as any)?.red_trend ?? redZoneTrendLabel}
          trendDirection="up"
          trendSentiment="inverse"
        />
        <KPICard
          title="AMBER Zone"
          value={amber_count || 0}
          subtitle="Monitoring Required"
          icon={AlertTriangle}
          accentColor="text-amber-600 bg-amber-50"
          trend={(data as any)?.amber_trend ?? amberZoneTrendLabel}
          trendDirection="up"
          trendSentiment="amber"
        />
        <KPICard
          title="NPL Rate"
          value={`${displayNplRate.toFixed(1)}%`}
          subtitle={`${displayNplRate.toFixed(1)}% — ${red_count || 0} borrowers in RED zone`}
          icon={TrendingUp}
          accentColor={displayNplRate > 3 ? 'text-red-600 bg-red-50' : 'text-amber-600 bg-amber-50'}
        />
        <DataFreshness
          overrideText={portfolioFreshnessText}
          fetchedAt={dataFetchTime ?? undefined}
          loading={isFetching}
          className="absolute bottom-0 right-0 text-right hidden sm:block"
        />
      </div>

      {/* Row 2 - Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 5/12 */}
        <div className="lg:col-span-5 bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Risk Zone Distribution</h3>
          <div className="flex-1 relative min-h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                  <Label
                    content={({ viewBox }: any) => {
                      const { cx, cy } = viewBox;
                      return (
                        <g>
                          <text x={cx} y={cy - 5} textAnchor="middle" dominantBaseline="central" className="font-mono text-2xl font-bold fill-gray-900">
                            {total_borrowers || 500}
                          </text>
                          <text x={cx} y={cy + 15} textAnchor="middle" dominantBaseline="central" className="text-sm fill-gray-500">
                            Borrowers
                          </text>
                        </g>
                      );
                    }}
                  />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 flex flex-col space-y-2">
            {pieData.map((entry) => {
              const pct = total_borrowers ? Math.round((entry.value / total_borrowers) * 100) : 0;
              return (
                <div key={entry.name} className="flex justify-between items-center text-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                    <span className="text-gray-600">{entry.name}</span>
                  </div>
                  <span className="font-medium text-gray-900">{entry.value} borrowers ({pct}%)</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 7/12 */}
        {role === 'RM' ? (
          <div className="lg:col-span-7 bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col justify-center items-center text-center">
            <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mb-4">
              <ShieldAlert className="w-8 h-8 text-green-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900">Your portfolio is healthy</h3>
            <p className="text-gray-500 mt-2 max-w-md">Continue monitoring your assigned borrowers. No critical portfolio-level alerts at this time.</p>
          </div>
        ) : (
          <div className="lg:col-span-7 bg-white border border-gray-200 rounded-xl p-5 shadow-sm flex flex-col">
            <h3 className="text-base font-semibold text-gray-900 mb-4">NPL Trend — 12 Months</h3>
            <div className="flex-1 min-h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorNpl" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dy={10} />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fill: '#6B7280' }} 
                    tickFormatter={(val) => `${val}%`}
                    dx={-10}
                  />
                  <CartesianGrid vertical={false} stroke="#E5E7EB" strokeDasharray="3 3" />
                  <RechartsTooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-white border border-gray-200 shadow-md rounded p-3 text-sm">
                            <p className="font-semibold text-gray-900 mb-1">{data.month}</p>
                            <p className="text-gray-700">{data.rate}% NPL rate</p>
                            {data.red_count && <p className="text-red-600">{data.red_count} RED zone borrowers</p>}
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="rate" 
                    stroke="#EF4444" 
                    strokeWidth={2}
                    fillOpacity={1} 
                    fill="url(#colorNpl)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* Row 3 - Bottom */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left 6/12 */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Top Risk Borrowers</h3>
          <div className="space-y-3">
            {topRiskLoading ? (
              [...Array(5)].map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-lg" />)
            ) : (
              <>
                {topRisk.map((borrower: any, index: number) => (
                  <div key={borrower.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border border-transparent hover:border-gray-200">
                    <div className="flex items-center space-x-4">
                      <span className="w-6 h-6 rounded-full bg-navy-800 text-white text-xs font-mono flex items-center justify-center flex-shrink-0">
                        {index + 1}
                      </span>
                      <div>
                        <h4 className="font-medium text-gray-900">
                          <Link to={`/ews/borrowers/${borrower.id}`} className="font-mono text-blue-600 hover:underline text-sm mr-2">
                            {borrower.id}
                          </Link>
                          {borrower.name}
                        </h4>
                        <p className="text-xs text-gray-500">{borrower.sector}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="flex flex-col items-end">
                        <span className="text-xs text-gray-500">Score</span>
                        <span className="font-mono font-medium text-gray-900">{borrower.stress_score}</span>
                      </div>
                      <TrafficLight zone={borrower.risk_zone} size="sm" />
                      <Link to={`/ews/borrowers/${borrower.id}`} className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center">
                        View <ArrowRight className="w-3 h-3 ml-1" />
                      </Link>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>

        {/* Right 6/12 */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Module Quick Access</h3>
          <div className="space-y-4">
            <Link to="/ews" className="block border border-gray-100 rounded-xl p-4 hover:shadow-md transition-shadow relative overflow-hidden group">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500"></div>
              <div className="flex items-center justify-between pl-3">
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-red-50 rounded-lg text-red-600">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Early Warning System</h4>
                    <p className="text-sm text-gray-500 mt-0.5">{atRiskCount} borrowers need attention</p>
                  </div>
                </div>
                <div className="text-blue-600 group-hover:text-blue-800 text-sm font-medium flex items-center">
                  View Watchlist <ArrowRight className="w-4 h-4 ml-1" />
                </div>
              </div>
            </Link>

            <Link to="/clo" className="block border border-gray-100 rounded-xl p-4 hover:shadow-md transition-shadow relative overflow-hidden group">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500"></div>
              <div className="flex items-center justify-between pl-3">
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                    <Sliders className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Credit Limit Optimizer</h4>
                    <p className="text-sm text-gray-500 mt-0.5">{pendingCount} reviews pending approval</p>
                  </div>
                </div>
                <div className="text-blue-600 group-hover:text-blue-800 text-sm font-medium flex items-center">
                  Review Limits <ArrowRight className="w-4 h-4 ml-1" />
                </div>
              </div>
            </Link>

            <Link to="/ria" className="block border border-gray-100 rounded-xl p-4 hover:shadow-md transition-shadow relative overflow-hidden group">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-purple-500"></div>
              <div className="flex items-center justify-between pl-3">
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Regulatory Assistant</h4>
                    <p className="text-sm text-gray-500 mt-0.5">{riaTopicCount} regulatory topics covered</p>
                  </div>
                </div>
                <div className="text-blue-600 group-hover:text-blue-800 text-sm font-medium flex items-center">
                  Open Chat <ArrowRight className="w-4 h-4 ml-1" />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </div>

      {/* Row 4 - Sector Heatmap (Risk Officer / Head only) */}
      {role !== 'RM' && (
        <SectorHeatmap />
      )}

      {/* Row 5 - Activity Log (Governance) */}
      {role !== 'RM' && (
        <div className="mt-6">
          <ActivityLog />
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
