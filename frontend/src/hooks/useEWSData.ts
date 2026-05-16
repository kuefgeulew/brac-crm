import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Alert } from '../types/ews';

const EWS_DEMO_ALERTS: Alert[] = [
  {
    id: 'demo-alert-1',
    borrower_id: 'SME-DEMO',
    borrower_name: 'Rahim Textiles Ltd.',
    alert_type: 'ZONE_CHANGE',
    severity: 'HIGH',
    is_read: false,
    alert_message:
      'Moved from AMBER to RED zone. OD utilization reached 97%. Immediate RM action required.',
    created_at: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
  },
  {
    id: 'demo-alert-2',
    borrower_id: 'SME-0142',
    borrower_name: 'Dhaka Construction Co.',
    alert_type: 'ZONE_CHANGE',
    severity: 'HIGH',
    is_read: false,
    alert_message:
      'Moved from GREEN to AMBER zone. ADB declining for 3 consecutive months.',
    created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
  },
  {
    id: 'demo-alert-3',
    borrower_id: 'SME-0231',
    borrower_name: 'Chittagong RMG Exports',
    alert_type: 'LIMIT_FLAG',
    severity: 'MEDIUM',
    is_read: false,
    alert_message:
      'OD facility renewal due in 14 days. Credit review required before renewal.',
    created_at: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
  },
  {
    id: 'demo-alert-4',
    borrower_id: 'SME-0089',
    borrower_name: 'Bengal Trading House',
    alert_type: 'ZONE_CHANGE',
    severity: 'MEDIUM',
    is_read: true,
    alert_message:
      'Moved from GREEN to AMBER zone. Three consecutive months of declining credit turnover.',
    created_at: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
  },
  {
    id: 'demo-alert-5',
    borrower_id: 'SME-0317',
    borrower_name: 'Sylhet Foods Ltd.',
    alert_type: 'ZONE_CHANGE',
    severity: 'HIGH',
    is_read: false,
    alert_message: 'Salary credit gap now 52 days. Possible business disruption signal.',
    created_at: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
  },
  {
    id: 'demo-alert-6',
    borrower_id: 'SME-0188',
    borrower_name: 'Bengal Foods Co.',
    alert_type: 'LIMIT_FLAG',
    severity: 'LOW',
    is_read: true,
    alert_message:
      'Step-up eligible: 82% avg utilization over 6M, zero DPD. Limit review recommended.',
    created_at: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
  },
];

export interface EWSBorrowerListParams {
  zone?: string;
  sector?: string;
  rm?: string;
  search?: string;
  page?: number;
  limit?: number;
}

/** Row shape returned by GET /ews/borrowers */
export interface EWSBorrowerListItem {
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

export interface EWSBorrowerListResult {
  borrowers: EWSBorrowerListItem[];
  total: number;
  page: number;
  pages: number;
  scores_as_of?: string | null;
  portfolio_red_count?: number;
  portfolio_amber_count?: number;
}

export const useBorrowerQuickSearch = (search: string) => {
  return useQuery({
    queryKey: ['ews', 'borrowers', 'quick-search', search],
    queryFn: async () => {
      const { data } = await api.get<EWSBorrowerListResult>('/ews/borrowers', {
        params: { search, limit: 5, page: 1 },
      });
      return data.borrowers;
    },
    enabled: search.length >= 2,
    staleTime: 60_000,
  });
};

export interface ZoneBySectorRow {
  sector: string;
  green_count: number;
  amber_count: number;
  red_count: number;
}

export interface ScoreDistributionBin {
  bin_label: string;
  count: number;
}

export interface RMExposureRow {
  rm_name: string;
  red_outstanding: number;
  amber_outstanding: number;
  total_outstanding: number;
}

export interface PortfolioAnalyticsData {
  zone_by_sector: ZoneBySectorRow[];
  score_distribution: ScoreDistributionBin[];
  rm_exposure: RMExposureRow[];
}

export const useBorrowerList = (filters: EWSBorrowerListParams) => {
  return useQuery({
    queryKey: ['ews', 'borrowers', filters],
    queryFn: async () => {
      const { data } = await api.get<EWSBorrowerListResult>('/ews/borrowers', { params: filters });
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useBorrowerDetail = (id: string, options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: ['ews', 'borrowers', id],
    queryFn: async () => {
      const { data } = await api.get(`/ews/borrowers/${id}`);
      return data;
    },
    staleTime: 30000,
    enabled: !!id && (options?.enabled ?? true),
  });
};

export const useBehavioralHistory = (borrowerId: string) => {
  return useQuery({
    queryKey: ['ews', 'borrowers', borrowerId, 'behavioral-history'],
    queryFn: async () => {
      const { data } = await api.get(`/ews/borrowers/${borrowerId}/behavioral-history`);
      return data as Array<{
        feature_month: string;
        avg_daily_balance: number;
        od_utilization_pct: number;
        min_balance_breach_count: number;
        repayment_delay_days: number;
        salary_credit_gap_days: number;
      }>;
    },
    enabled: !!borrowerId,
    staleTime: 30000,
    select: (rows) =>
      rows.map((r) => ({
        month: r.feature_month,
        adb: r.avg_daily_balance,
        od_utilization: r.od_utilization_pct,
        missed_payments: r.min_balance_breach_count,
        repayment_delay: r.repayment_delay_days,
        salary_gap: r.salary_credit_gap_days,
      })),
  });
};

export const usePortfolioAnalytics = (enabled = true) => {
  return useQuery({
    queryKey: ['ews', 'portfolio-analytics'],
    queryFn: async () => {
      const { data } = await api.get('/ews/portfolio-analytics');
      return data as PortfolioAnalyticsData;
    },
    staleTime: 120000,
    enabled,
  });
};

export const useAlerts = () => {
  return useQuery({
    queryKey: ['ews', 'alerts'],
    queryFn: async () => {
      const { data } = await api.get<Alert[]>('/ews/alerts');
      return data;
    },
    staleTime: 30000,
    refetchInterval: 60000,
    select: (rows) =>
      Array.isArray(rows) && rows.length > 0 ? rows : EWS_DEMO_ALERTS,
  });
};
