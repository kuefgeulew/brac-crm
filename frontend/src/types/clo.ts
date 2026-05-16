export interface LimitReview {
  id: string;
  borrower_id: string;
  review_date: string;
  current_limit_bdt: number;
  recommended_limit: number;
  recommendation_type: string;
  rationale: string;
  confidence_score: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewed_by?: string;
  reviewed_at?: string;
  borrower_name?: string;
  sector?: string;
  rm_name?: string;
  facility_type?: string;
  dpd_current?: number;
  utilization_history?: Array<{ month: string; utilization_pct: number }>;
}