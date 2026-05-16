import React, { useState, useEffect } from 'react';
import { SectionHeader } from '../components/shared/SectionHeader';
import { ExportButton } from '../components/shared/ExportButton';
import { EWSFilters, EWSFiltersState } from '../components/ews/EWSFilters';
import { BorrowerWatchlist } from '../components/ews/BorrowerWatchlist';
import { AlertFeed } from '../components/ews/AlertFeed';
import { PortfolioAnalyticsCharts } from '../components/ews/PortfolioAnalyticsCharts';
import { DataFreshness } from '../components/shared/DataFreshness';
import { useBorrowerList, useAlerts, usePortfolioAnalytics } from '../hooks/useEWSData';
import { useAuthStore } from '../store/authStore';
import { useAlertStore } from '../store/alertStore';
import { useExportWatchlist } from '../hooks/useExport';
import { Skeleton } from '../components/shared/Skeleton';


import ErrorCard from '../components/shared/ErrorCard';

const EWSPage: React.FC = () => {
  const { role, userName } = useAuthStore();

  const [filters, setFilters] = useState<EWSFiltersState>({
    search: '',
    zone: '',
    sector: '',
    rm: role === 'RM' ? userName : '',
  });

  const [page, setPage] = useState(1);
  const [portfolioOpen, setPortfolioOpen] = useState(false);

  useEffect(() => {
    if (role === 'RM') {
      setFilters((prev) => ({ ...prev, rm: userName }));
    } else {
      setFilters((prev) => (prev.rm === userName ? { ...prev, rm: '' } : prev));
    }
  }, [role, userName]);

  const { data: borrowerData, isLoading: loadingBorrowers, isError: isErrorBorrowers, dataUpdatedAt, refetch: refetchBorrowers } = useBorrowerList({
    ...filters,
    page,
    limit: 50,
  });

  const { data: alerts = [], isLoading: loadingAlerts, isError: isErrorAlerts, refetch: refetchAlerts } = useAlerts();

  const {
    data: portfolioData,
    isLoading: portfolioLoading,
    isError: portfolioError,
    dataUpdatedAt: portfolioUpdatedAt,
    refetch: refetchPortfolio,
  } = usePortfolioAnalytics(portfolioOpen);

  const { download: handleExport, loading: exporting } = useExportWatchlist();

  const setUnreadCount = useAlertStore((s: any) => s.setUnreadCount);

  useEffect(() => {
    if (alerts && alerts.length > 0) {
      const unreadCount = alerts.filter(a => !a.is_read).length;
      if (setUnreadCount) setUnreadCount(unreadCount);
    }
  }, [alerts, setUnreadCount]);

  const handleFilterChange = (newFilters: EWSFiltersState) => {
    setFilters(newFilters);
    setPage(1);
  };

  const subtitle = borrowerData
    ? `Monitoring ${borrowerData.total} SME borrowers · ${borrowerData.portfolio_red_count ?? 21} in RED zone · ${borrowerData.portfolio_amber_count ?? 112} in AMBER`
    : 'Monitoring 500 SME borrowers · 21 in RED zone · 112 in AMBER';

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <SectionHeader
        title="Early Warning System"
        subtitle={subtitle}
        actions={
          <>
            <button
              type="button"
            onClick={() => setPortfolioOpen((v) => !v)}
              className="px-3 py-2 text-sm font-medium rounded-lg border border-gray-300 text-gray-700 bg-white hover:border-teal-500 hover:text-teal-600 transition-colors"
            >
              Portfolio Analytics {portfolioOpen ? '▴' : '▾'}
            </button>
            <ExportButton
              label="Export Watchlist"
              variant="excel"
              onClick={handleExport}
              loading={exporting}
            />
          </>
        }
      />

      {portfolioOpen && (
        <div className="relative space-y-2">
          {portfolioError ? (
            <ErrorCard onRetry={() => refetchPortfolio()} />
          ) : portfolioLoading || !portfolioData ? (
            <Skeleton className="h-[220px] w-full rounded-xl" />
          ) : (
            <PortfolioAnalyticsCharts data={portfolioData} />
          )}
          <DataFreshness
            fetchedAt={portfolioUpdatedAt ? new Date(portfolioUpdatedAt) : null}
            loading={portfolioLoading}
            className="text-right"
          />
        </div>
      )}

      <EWSFilters filters={filters} onChange={handleFilterChange} scoresAsOf={borrowerData?.scores_as_of} />
      <div className="flex justify-end -mt-12 mb-6 pointer-events-none relative z-10">
        <DataFreshness
          overrideText="Scores as of 15 Jun 2025"
          className="text-xs text-gray-400 pointer-events-auto"
        />
      </div>

      {role === 'RM' && filters.rm === userName && (
        <div className="bg-blue-50 border border-blue-200 text-blue-800 rounded-lg p-3 text-sm flex items-center">
          <span className="font-medium mr-2">Showing your portfolio</span>
          <span className="bg-blue-100 px-2 py-1 rounded text-blue-700 font-semibold text-xs">RM: {userName}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 relative pb-8">
          {isErrorBorrowers ? (
            <ErrorCard onRetry={() => refetchBorrowers()} />
          ) : (
            <BorrowerWatchlist
              data={borrowerData}
              loading={loadingBorrowers}
              page={page}
              onPageChange={setPage}
            />
          )}
          <DataFreshness
            fetchedAt={dataUpdatedAt ? new Date(dataUpdatedAt) : null}
            loading={loadingBorrowers}
            className="absolute bottom-0 right-0 text-right"
          />
        </div>
        <div className="lg:col-span-4">
          {isErrorAlerts ? <ErrorCard onRetry={() => refetchAlerts()} /> : <AlertFeed alerts={alerts} loading={loadingAlerts} />}
        </div>
      </div>
    </div>
  );
};

export default EWSPage;
