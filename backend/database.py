import os
import sqlite3
from contextlib import contextmanager
from typing import Generator

DB_DIR = os.path.join(os.path.dirname(__file__), "data")
DB_PATH = os.path.join(DB_DIR, "brac_crm.db")

SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS borrowers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    sector TEXT NOT NULL,
    rm_name TEXT NOT NULL,
    facility_type TEXT NOT NULL,
    limit_bdt REAL NOT NULL,
    outstanding_bdt REAL NOT NULL,
    dpd_current INTEGER DEFAULT 0,
    onboarded_date TEXT,
    is_active INTEGER DEFAULT 1,
    rm_meeting_notes TEXT
);

CREATE TABLE IF NOT EXISTS stress_scores (
    id TEXT PRIMARY KEY,
    borrower_id TEXT NOT NULL,
    score_date TEXT NOT NULL,
    stress_score REAL,
    scorecard_score INTEGER,
    risk_zone TEXT,
    shap_factor_1 TEXT,
    shap_value_1 REAL,
    shap_factor_2 TEXT,
    shap_value_2 REAL,
    shap_factor_3 TEXT,
    shap_value_3 REAL,
    model_version TEXT,
    FOREIGN KEY (borrower_id) REFERENCES borrowers(id)
);

CREATE TABLE IF NOT EXISTS behavioral_features (
    id TEXT PRIMARY KEY,
    borrower_id TEXT NOT NULL,
    feature_date TEXT NOT NULL,
    avg_daily_balance REAL,
    adb_3m_trend REAL,
    od_utilization_pct REAL,
    credit_turnover_3m REAL,
    min_balance_breach_count INTEGER,
    salary_credit_gap_days INTEGER,
    inward_transfer_vol REAL,
    outward_transfer_vol REAL,
    repayment_delay_days INTEGER,
    card_spend_velocity REAL,
    FOREIGN KEY (borrower_id) REFERENCES borrowers(id)
);

CREATE TABLE IF NOT EXISTS limit_reviews (
    id TEXT PRIMARY KEY,
    borrower_id TEXT NOT NULL,
    review_date TEXT,
    current_limit_bdt REAL,
    recommended_limit REAL,
    recommendation_type TEXT,
    rationale TEXT,
    confidence_score REAL,
    status TEXT,
    reviewed_by TEXT,
    reviewed_at TEXT,
    FOREIGN KEY (borrower_id) REFERENCES borrowers(id)
);

CREATE TABLE IF NOT EXISTS ria_queries (
    id TEXT PRIMARY KEY,
    query_text TEXT,
    response_text TEXT,
    citation_source TEXT,
    citation_ref TEXT,
    queried_by TEXT,
    queried_at TEXT
);

CREATE TABLE IF NOT EXISTS alerts (
    id TEXT PRIMARY KEY,
    borrower_id TEXT,
    alert_type TEXT,
    alert_message TEXT,
    severity TEXT,
    is_read INTEGER DEFAULT 0,
    created_at TEXT
);

CREATE TABLE IF NOT EXISTS audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action_type TEXT NOT NULL,
    entity_type TEXT,
    entity_id TEXT,
    performed_by TEXT,
    detail_json TEXT,
    performed_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS portfolio_stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    stat_month TEXT NOT NULL,
    red_count INTEGER,
    amber_count INTEGER,
    green_count INTEGER,
    npl_rate REAL,
    total_exposure_bdt REAL,
    total_outstanding_bdt REAL,
    total_borrowers INTEGER
);

CREATE INDEX IF NOT EXISTS idx_stress_borrower_date ON stress_scores(borrower_id, score_date);
CREATE INDEX IF NOT EXISTS idx_bf_borrower_date ON behavioral_features(borrower_id, feature_date);
CREATE INDEX IF NOT EXISTS idx_lr_status ON limit_reviews(status);
"""


def _configure_connection(conn: sqlite3.Connection) -> sqlite3.Connection:
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA synchronous=NORMAL")
    conn.execute("PRAGMA cache_size=-64000")
    conn.execute("PRAGMA temp_store=MEMORY")
    return conn


def init_db() -> None:
    os.makedirs(DB_DIR, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    try:
        _configure_connection(conn)
        conn.executescript(SCHEMA_SQL)
        conn.commit()
    finally:
        conn.close()


@contextmanager
def get_db() -> Generator[sqlite3.Connection, None, None]:
    conn = sqlite3.connect(DB_PATH)
    _configure_connection(conn)
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def get_db_dep() -> Generator[sqlite3.Connection, None, None]:
    conn = sqlite3.connect(DB_PATH)
    _configure_connection(conn)
    try:
        yield conn
    finally:
        conn.close()
