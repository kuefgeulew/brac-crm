from fastapi import APIRouter, Depends
from typing import List
from database import get_db
from models.api_models import DashboardSummary, MonthlyTrendItem
from datetime import datetime
import sqlite3

router = APIRouter()

@router.get("/summary", response_model=DashboardSummary)
def get_dashboard_summary():
    with get_db() as db:
        # Get latest stress score per borrower
        # In SQLite, we can use MAX(score_date) or row_number
        query = """
            WITH LatestScores AS (
                SELECT borrower_id, risk_zone, score_date,
                       ROW_NUMBER() OVER(PARTITION BY borrower_id ORDER BY score_date DESC) as rn
                FROM stress_scores
            )
            SELECT 
                COUNT(b.id) as total_borrowers,
                SUM(CASE WHEN ls.risk_zone = 'RED' THEN 1 ELSE 0 END) as red_count,
                SUM(CASE WHEN ls.risk_zone = 'AMBER' THEN 1 ELSE 0 END) as amber_count,
                SUM(CASE WHEN ls.risk_zone = 'GREEN' THEN 1 ELSE 0 END) as green_count,
                SUM(b.outstanding_bdt) as total_exposure_bdt
            FROM borrowers b
            LEFT JOIN LatestScores ls ON b.id = ls.borrower_id AND ls.rn = 1
        """
        
        cursor = db.execute(query)
        row = cursor.fetchone()
        
        total_borrowers = row['total_borrowers'] or 0
        red_count = row['red_count'] or 0
        amber_count = row['amber_count'] or 0
        green_count = row['green_count'] or 0
        total_exposure_bdt = row['total_exposure_bdt'] or 0.0
        
        npl_rate = (red_count / total_borrowers * 100) if total_borrowers > 0 else 0.0
        
        # Get pending limit reviews count
        pending_query = "SELECT COUNT(*) as pending_count FROM limit_reviews WHERE status = 'PENDING'"
        pending_cursor = db.execute(pending_query)
        pending_row = pending_cursor.fetchone()
        pending_count = pending_row['pending_count'] or 0
        
        rows = db.execute(
            "SELECT stat_month, red_count, amber_count, green_count, npl_rate, "
            "total_exposure_bdt, total_outstanding_bdt, total_borrowers "
            "FROM portfolio_stats ORDER BY id ASC"
        ).fetchall()

        npl_trend_12m = [
            MonthlyTrendItem(
                month=r["stat_month"],
                npl_rate=r["npl_rate"],
                red_count=r["red_count"],
                amber_count=r["amber_count"] or 0,
            )
            for r in rows
        ]

        latest = rows[-1] if rows else None
        if latest is not None:
            total_exposure_bdt = latest["total_exposure_bdt"] or total_exposure_bdt
        
        return DashboardSummary(
            total_borrowers=total_borrowers,
            red_count=red_count,
            amber_count=amber_count,
            green_count=green_count,
            npl_rate=npl_rate,
            total_exposure_bdt=total_exposure_bdt,
            npl_trend_12m=npl_trend_12m,
            pending_count=pending_count
        )
