export interface Borrower {
  id: string;
  name: string;
  sector: string;
  rm_name: string;
  facility_type: string;
  limit_bdt: number;
  outstanding_bdt: number;
  dpd_current: number;
  onboarded_date: string;
  is_active: boolean;
}