export const RISK_ZONE_COLORS = { 
  GREEN: '#10B981', 
  AMBER: '#F59E0B', 
  RED: '#EF4444' 
};

export const SCORE_THRESHOLDS = { 
  GREEN: 40, 
  AMBER: 70 
};

export function extractCitation(answer: string): { source: string; ref: string } | null {
  const patterns: Array<[RegExp, string]> = [
    [/BRPD-1 Circular Letter No\.\s*(\d+),\s*dated\s*([\d\w ]+\d{4})/,  'BRPD-1 Circular Letter No. $1, dated $2'],
    [/BRPD-1 Circular No\.\s*([\w/]+),\s*dated\s*([\d\w ]+\d{4})/,      'BRPD-1 Circular No. $1, dated $2'],
    [/BRPD Circular No\.\s*([\w/]+)/,                                      'BRPD Circular No. $1'],
    [/FEPD-1 Circular Letter No\.\s*([\d/\w]+)/,                           'FEPD-1 Circular Letter No. $1'],
    [/FE Circular No\.\s*([\w/]+)/,                                         'FE Circular No. $1'],
  ]
  for (const [regex, label] of patterns) {
    const match = answer.match(regex)
    if (match) {
      const ref = label
        .replace('$1', match[1])
        .replace('$2', match[2] ?? '')
        .trim()
      return {
        ref,
        source: `Bangladesh Bank — ${ref}`,
      }
    }
  }
  return null
}

export function deriveCategory(ref: string): string {
  if (ref.includes('18') || ref.includes('01/2022'))    return 'Large Loan & Single Borrower Limits'
  if (ref.includes('17') || ref.includes('10/2024'))    return 'Penal Interest Policy'
  if (ref.includes('FEPD') || ref.includes('FE Circ')) return 'Foreign Exchange & Trade Finance'
  if (ref.includes('12'))                                return 'Digital Banking & Compliance'
  return 'General Regulatory'
}

export const FEATURE_LABELS: Record<string, string> = {
  'od_utilization_current': 'OD Utilization (Current)', 
  'adb_3m_trend': 'Avg Daily Balance Trend (3M)', 
  'salary_credit_gap': 'Salary Credit Gap (Days)', 
  'missed_payment_count_6m': 'Missed Payments (6M)', 
  'repayment_delay_avg': 'Repayment Delay (Avg Days)', 
  'dpd_history_max_12m': 'Max DPD (12M)', 
  'credit_turnover_trend': 'Credit Turnover Trend', 
  'od_utilization_trend': 'OD Utilization Trend', 
  'card_spend_velocity_3m': 'Card Spend Velocity (3M)'
};