export interface StressScore {
  id: string;
  borrower_id: string;
  score_date: string;
  stress_score: number;
  risk_zone: 'GREEN' | 'AMBER' | 'RED';
  shap_factor_1?: string;
  shap_value_1?: number;
  shap_factor_2?: string;
  shap_value_2?: number;
  shap_factor_3?: string;
  shap_value_3?: number;
  model_version: string;
}

export interface Alert {
  id: string;
  borrower_id: string;
  borrower_name: string;
  alert_type: string;
  alert_message: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  is_read: boolean;
  created_at: string;
}