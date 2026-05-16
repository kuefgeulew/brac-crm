from typing import List, Optional, Literal
from pydantic import BaseModel, Field


class MonthlyTrendItem(BaseModel):
    month: str
    npl_rate: float
    red_count: int
    amber_count: int = 0


class DashboardSummary(BaseModel):
    total_borrowers: int
    red_count: int
    amber_count: int
    green_count: int
    npl_rate: float
    total_exposure_bdt: float
    npl_trend_12m: List[MonthlyTrendItem]
    pending_count: int


class BorrowerListItem(BaseModel):
    id: str
    name: str
    sector: str
    rm_name: str
    facility_type: str
    limit_bdt: float
    outstanding_bdt: float
    dpd_current: int
    onboarded_date: Optional[str] = None
    stress_score: Optional[float] = None
    risk_zone: Optional[str] = None
    score_date: Optional[str] = None
    score_sparkline: List[float] = Field(default_factory=list)


class PaginatedBorrowers(BaseModel):
    borrowers: List[BorrowerListItem]
    total: int
    page: int
    pages: int
    scores_as_of: Optional[str] = None
    portfolio_red_count: int = 0
    portfolio_amber_count: int = 0


class ScoreHistoryPoint(BaseModel):
    date: str
    score: float
    zone: str


class ShapFactor(BaseModel):
    factor: str
    label: str
    value: float
    direction: str
    context: Optional[str] = None


class BehavioralSignals(BaseModel):
    adb_current: Optional[float] = None
    adb_trend: Optional[float] = None
    od_utilization: Optional[float] = None
    salary_gap: Optional[float] = None
    missed_payments: Optional[int] = None
    repayment_delay: Optional[float] = None


class BorrowerDetail(BaseModel):
    id: str
    name: str
    sector: str
    rm_name: str
    facility_type: str
    limit_bdt: float
    outstanding_bdt: float
    dpd_current: int
    onboarded_date: Optional[str] = None
    stress_score: Optional[float] = None
    risk_zone: Optional[str] = None
    score_date: Optional[str] = None
    score_history: List[ScoreHistoryPoint] = Field(default_factory=list)
    shap_factors: List[ShapFactor] = Field(default_factory=list)
    behavioral_signals: BehavioralSignals = Field(default_factory=BehavioralSignals)
    recommended_action: Optional[str] = None
    scorecard_score: Optional[float] = None
    rm_meeting_notes: Optional[str] = None


class AlertItem(BaseModel):
    id: str
    borrower_id: str
    borrower_name: str
    alert_type: str
    alert_message: str
    severity: str
    is_read: bool
    created_at: str


class BehavioralHistoryRow(BaseModel):
    feature_month: str
    avg_daily_balance: float
    od_utilization_pct: float
    min_balance_breach_count: int
    repayment_delay_days: int
    salary_credit_gap_days: int


class ZoneBySectorItem(BaseModel):
    sector: str
    green_count: int
    amber_count: int
    red_count: int


class ScoreDistributionBin(BaseModel):
    bin_label: str
    count: int


class RMExposureItem(BaseModel):
    rm_name: str
    red_outstanding: float
    amber_outstanding: float
    total_outstanding: float


class PortfolioAnalytics(BaseModel):
    zone_by_sector: List[ZoneBySectorItem]
    score_distribution: List[ScoreDistributionBin]
    rm_exposure: List[RMExposureItem]


class LimitReviewSummary(BaseModel):
    id: str
    borrower_id: str
    borrower_name: Optional[str] = None
    sector: Optional[str] = None
    rm_name: Optional[str] = None
    review_date: Optional[str] = None
    current_limit_bdt: float
    recommended_limit: float
    recommendation_type: str
    confidence_score: float
    status: str
    rationale: Optional[str] = None
    reviewed_by: Optional[str] = None
    reviewed_at: Optional[str] = None


class PaginatedLimitReviews(BaseModel):
    reviews: List[LimitReviewSummary]
    total: int
    page: int
    pages: int
    latest_review_date: Optional[str] = None


class UtilizationHistoryPoint(BaseModel):
    month: str
    utilization_pct: float


class LimitReviewDetail(LimitReviewSummary):
    facility_type: Optional[str] = None
    dpd_current: Optional[int] = None
    utilization_history: List[UtilizationHistoryPoint] = Field(default_factory=list)


class RIAResponse(BaseModel):
    answer: str
    citation_source: Optional[str] = None
    citation_ref: Optional[str] = None
    confidence: float = 0.0
    confidence_level: Literal['high', 'medium', 'low'] = 'low'
    matched_question: Optional[str] = None
    qa_id: Optional[int] = None
    language: str = 'English'
    latency_ms: Optional[int] = None
    query_id: Optional[int] = None


class DocumentItem(BaseModel):
    id: int
    title: str
    ref: str
    source: str
    language: str
    type: str
    category: str
