import math

SECTOR_ORDER = [
    'RMG', 'Trading', 'Construction', 'Food & Beverage',
    'Textiles', 'Pharmaceuticals', 'Real Estate', 'Services',
]


def get_latest_score_date(db):
    row = db.execute("SELECT MAX(score_date) AS d FROM stress_scores").fetchone()
    return row['d'] if row and row['d'] else None

def get_borrower_list(db, zone=None, sector=None, rm=None, search=None, page=1, limit=50):
    query = """
        WITH LatestScores AS (
            SELECT borrower_id, stress_score, risk_zone, score_date,
                   ROW_NUMBER() OVER(PARTITION BY borrower_id ORDER BY score_date DESC) as rn
            FROM stress_scores
        )
        SELECT b.*, ls.stress_score, ls.risk_zone, ls.score_date
        FROM borrowers b
        LEFT JOIN LatestScores ls ON b.id = ls.borrower_id AND ls.rn = 1
        WHERE 1=1
    """
    params = []
    
    if zone:
        query += " AND ls.risk_zone = ?"
        params.append(zone)
    if sector:
        query += " AND b.sector = ?"
        params.append(sector)
    if rm:
        query += " AND b.rm_name = ?"
        params.append(rm)
    if search:
        query += " AND (b.name LIKE ? OR b.id LIKE ?)"
        params.extend([f"%{search}%", f"%{search}%"])
        
    # Count total
    count_query = f"SELECT COUNT(*) as total FROM ({query})"
    cursor = db.execute(count_query, params)
    total = cursor.fetchone()['total']
    
    # Pagination
    query += " ORDER BY ls.stress_score DESC LIMIT ? OFFSET ?"
    params.extend([limit, (page - 1) * limit])
    
    cursor = db.execute(query, params)
    rows = cursor.fetchall()
    
    borrower_ids = [row['id'] for row in rows]
    sparklines = {}
    
    if borrower_ids:
        placeholders = ','.join(['?'] * len(borrower_ids))
        sparkline_query = f"""
            WITH RankedScores AS (
                SELECT borrower_id, stress_score, score_date,
                       ROW_NUMBER() OVER(PARTITION BY borrower_id ORDER BY score_date DESC) as rn
                FROM stress_scores
                WHERE borrower_id IN ({placeholders})
            )
            SELECT borrower_id, stress_score
            FROM RankedScores
            WHERE rn <= 6
            ORDER BY borrower_id, score_date ASC
        """
        cursor = db.execute(sparkline_query, borrower_ids)
        for s_row in cursor.fetchall():
            bid = s_row['borrower_id']
            if bid not in sparklines:
                sparklines[bid] = []
            sparklines[bid].append(s_row['stress_score'])
    
    borrowers = []
    for row in rows:
        borrowers.append({
            "id": row['id'],
            "name": row['name'],
            "sector": row['sector'],
            "rm_name": row['rm_name'],
            "facility_type": row['facility_type'],
            "limit_bdt": row['limit_bdt'],
            "outstanding_bdt": row['outstanding_bdt'],
            "dpd_current": row['dpd_current'],
            "onboarded_date": row['onboarded_date'],
            "stress_score": row['stress_score'],
            "risk_zone": row['risk_zone'],
            "score_date": row['score_date'],
            "score_sparkline": sparklines.get(row['id'], [])
        })
        
    pages = math.ceil(total / limit) if total > 0 else 1

    zone_row = db.execute(
        """
        WITH LatestScores AS (
            SELECT borrower_id, risk_zone,
                   ROW_NUMBER() OVER(PARTITION BY borrower_id ORDER BY score_date DESC) AS rn
            FROM stress_scores
        )
        SELECT
            SUM(CASE WHEN ls.risk_zone = 'RED' THEN 1 ELSE 0 END) AS rc,
            SUM(CASE WHEN ls.risk_zone = 'AMBER' THEN 1 ELSE 0 END) AS ac
        FROM borrowers b
        LEFT JOIN LatestScores ls ON b.id = ls.borrower_id AND ls.rn = 1
        """
    ).fetchone()
    portfolio_red_count = int(zone_row["rc"] or 0) if zone_row else 0
    portfolio_amber_count = int(zone_row["ac"] or 0) if zone_row else 0
    
    return {
        "borrowers": borrowers,
        "total": total,
        "page": page,
        "pages": pages,
        "scores_as_of": get_latest_score_date(db),
        "portfolio_red_count": portfolio_red_count,
        "portfolio_amber_count": portfolio_amber_count,
    }

def generate_recommended_action(risk_zone: str, shap_factors: list) -> str:
    if not shap_factors:
        if risk_zone == 'RED':
            return "Immediate field visit required. Initiate restructuring conversation and escalate to credit committee."
        elif risk_zone == 'AMBER':
            return "Schedule RM visit within 2 weeks. Review repayment terms."
        else:
            return "No immediate action required. Continue standard monitoring."
            
    top_factor = shap_factors[0]['label']
    
    if risk_zone == 'RED':
        return f"Immediate field visit required. {top_factor} has reached critical levels. Initiate restructuring conversation and escalate to credit committee."
    elif risk_zone == 'AMBER':
        return f"Schedule RM visit within 2 weeks. Closely monitor {top_factor}. Review repayment terms."
    else:
        return f"No immediate action required. Continue standard monitoring. Keep an eye on {top_factor}."

SHAP_FEATURE_LABELS = {
    "avg_daily_balance": "Avg Daily Balance",
    "adb_3m_trend": "ADB 3M Trend",
    "od_utilization_pct": "OD Utilization %",
    "od_utilization_current": "OD Utilization %",
    "credit_turnover_3m": "Credit Turnover 3M",
    "min_balance_breach_count": "Min Balance Breaches",
    "salary_credit_gap_days": "Salary Credit Gap (Days)",
    "salary_credit_gap": "Salary Credit Gap (Days)",
    "inward_transfer_vol": "Inward Transfer Volume",
    "outward_transfer_vol": "Outward Transfer Volume",
    "repayment_delay_days": "Repayment Delay (Days)",
    "repayment_delay_avg": "Repayment Delay (Days)",
    "card_spend_velocity": "Card Spend Velocity",
    "missed_payment_count_6m": "Missed Payments (6M)",
    "dpd_history_max_12m": "Max DPD (12M)",
    "adb_3m_avg": "ADB 3M Avg",
    "adb_6m_trend": "ADB 6M Trend",
    "min_balance_breach_3m": "Min Balance Breaches (3M)",
    "od_utilization_3m_avg": "OD Utilization 3M Avg",
    "od_utilization_trend": "OD Utilization Trend",
    "credit_turnover_trend": "Credit Turnover Trend",
    "debit_turnover_3m": "Debit Turnover 3M",
    "inward_outward_ratio": "Inward/Outward Ratio",
    "repayment_consistency": "Repayment Consistency",
    "card_spend_velocity_3m": "Card Spend Velocity 3M",
    "card_spend_trend": "Card Spend Trend",
    "facility_tenure_months": "Facility Tenure (Months)",
    "product_count": "Product Count"
}

def build_shap_factor_with_context(factor_name, shap_value, latest_bf):
    label = SHAP_FEATURE_LABELS.get(factor_name, factor_name.replace('_', ' ').title())
    direction = 'positive' if shap_value > 0 else 'negative'
    
    # Map derived feature names back to the closest raw feature in latest_bf
    feature_val = None
    if latest_bf:
        if factor_name in latest_bf.keys():
            feature_val = latest_bf[factor_name]
        elif factor_name == 'od_utilization_current':
            feature_val = latest_bf['od_utilization_pct']
        elif factor_name == 'salary_credit_gap':
            feature_val = latest_bf['salary_credit_gap_days']
        elif factor_name == 'repayment_delay_avg':
            feature_val = latest_bf['repayment_delay_days']
        elif factor_name == 'missed_payment_count_6m':
            feature_val = latest_bf['min_balance_breach_count'] # Approximation for demo
        elif factor_name == 'dpd_history_max_12m':
            feature_val = latest_bf['repayment_delay_days'] # Approximation for demo
        elif factor_name == 'min_balance_breach_3m':
            feature_val = latest_bf['min_balance_breach_count'] * 3 # Approximation
        elif factor_name == 'od_utilization_3m_avg':
            feature_val = latest_bf['od_utilization_pct']
    
    context_map = {
        'od_utilization_current': lambda v: f"{v:.0%} OD utilization",
        'od_utilization_pct': lambda v: f"{v:.0%} OD utilization",
        'od_utilization_3m_avg': lambda v: f"{v:.0%} avg OD utilization (3M)",
        'adb_3m_trend': lambda v: f"ADB {'declining' if v < 0 else 'rising'} {abs(v):.1f}%",
        'salary_credit_gap': lambda v: f"{v:.0f} days since salary credit",
        'salary_credit_gap_days': lambda v: f"{v:.0f} days since salary credit",
        'missed_payment_count_6m': lambda v: f"{v:.0f} missed payments",
        'repayment_delay_avg': lambda v: f"{v:.0f} days avg delay",
        'repayment_delay_days': lambda v: f"{v:.0f} days avg delay",
        'dpd_history_max_12m': lambda v: f"Max {v:.0f} DPD in 12M",
        'min_balance_breach_3m': lambda v: f"{v:.0f} min balance breaches",
    }
    
    context_fn = context_map.get(factor_name)
    if context_fn and feature_val is not None:
        context = context_fn(feature_val)
    elif feature_val is not None:
        context = f"{label}: {feature_val:.2f}"
    else:
        context = f"{label} contributing to risk profile"

    return {
        'factor': factor_name,
        'label': label,
        'value': shap_value,
        'direction': direction,
        'context': context
    }

def get_borrower_detail(db, borrower_id: str):
    cursor = db.execute("SELECT * FROM borrowers WHERE id = ?", (borrower_id,))
    b_row = cursor.fetchone()
    if not b_row:
        return None
        
    cursor = db.execute("SELECT * FROM stress_scores WHERE borrower_id = ? ORDER BY score_date ASC", (borrower_id,))
    score_rows = cursor.fetchall()
    
    score_history = []
    shap_factors = []
    latest_score = None
    
    for sr in score_rows:
        score_history.append({
            "date": sr['score_date'],
            "score": sr['stress_score'],
            "zone": sr['risk_zone']
        })
        latest_score = sr
        
    cursor = db.execute("SELECT * FROM behavioral_features WHERE borrower_id = ? ORDER BY feature_date DESC LIMIT 3", (borrower_id,))
    bf_rows = cursor.fetchall()
    latest_bf = bf_rows[0] if bf_rows else None
    
    if latest_score:
        for i in range(1, 4):
            factor = latest_score[f'shap_factor_{i}']
            val = latest_score[f'shap_value_{i}']
            if factor:
                shap_factors.append(build_shap_factor_with_context(factor, val, latest_bf))
                
    behavioral_signals = {}
    if latest_bf:
        behavioral_signals = {
            "adb_current": latest_bf['avg_daily_balance'],
            "adb_trend": latest_bf['adb_3m_trend'],
            "od_utilization": latest_bf['od_utilization_pct'],
            "salary_gap": latest_bf['salary_credit_gap_days'],
            "missed_payments": latest_bf['min_balance_breach_count'],
            "repayment_delay": latest_bf['repayment_delay_days']
        }
        
    risk_zone = latest_score['risk_zone'] if latest_score else 'GREEN'
    recommended_action = generate_recommended_action(risk_zone, shap_factors)

    raw_sc = latest_score['scorecard_score'] if latest_score else None
    if raw_sc is not None:
        scorecard_score = float(raw_sc)
    elif latest_score and latest_score['stress_score'] is not None:
        stress_v = float(latest_score['stress_score'])
        scorecard_score = float(max(300, min(850, int(815 - stress_v * 5.85))))
    else:
        scorecard_score = 710.0

    return {
        "id": b_row['id'],
        "name": b_row['name'],
        "sector": b_row['sector'],
        "rm_name": b_row['rm_name'],
        "facility_type": b_row['facility_type'],
        "limit_bdt": b_row['limit_bdt'],
        "outstanding_bdt": b_row['outstanding_bdt'],
        "dpd_current": b_row['dpd_current'],
        "onboarded_date": b_row['onboarded_date'],
        "stress_score": latest_score['stress_score'] if latest_score else None,
        "risk_zone": risk_zone,
        "score_date": latest_score['score_date'] if latest_score else None,
        "score_history": score_history,
        "shap_factors": shap_factors,
        "behavioral_signals": behavioral_signals,
        "recommended_action": recommended_action,
        "scorecard_score": scorecard_score,
        "rm_meeting_notes": b_row['rm_meeting_notes'],
    }

def get_alerts(db):
    query = """
        SELECT a.*, b.name as borrower_name 
        FROM alerts a
        JOIN borrowers b ON a.borrower_id = b.id
        ORDER BY a.created_at DESC
    """
    cursor = db.execute(query)
    rows = cursor.fetchall()
    
    alerts = []
    for row in rows:
        alerts.append({
            "id": row['id'],
            "borrower_id": row['borrower_id'],
            "borrower_name": row['borrower_name'],
            "alert_type": row['alert_type'],
            "alert_message": row['alert_message'],
            "severity": row['severity'],
            "is_read": bool(row['is_read']),
            "created_at": row['created_at']
        })
    return alerts


def get_behavioral_history(db, borrower_id: str, limit: int = 6):
    """Last N months of behavioral_features for a borrower (newest first)."""
    cursor = db.execute(
        """
        SELECT feature_date, avg_daily_balance, od_utilization_pct,
               min_balance_breach_count, repayment_delay_days, salary_credit_gap_days
        FROM behavioral_features
        WHERE borrower_id = ?
        ORDER BY feature_date DESC
        LIMIT ?
        """,
        (borrower_id, limit),
    )
    rows = []
    for r in cursor.fetchall():
        fd = r['feature_date'] or ''
        rows.append({
            "feature_month": fd,
            "avg_daily_balance": r['avg_daily_balance'] or 0.0,
            "od_utilization_pct": r['od_utilization_pct'] or 0.0,
            "min_balance_breach_count": int(r['min_balance_breach_count'] or 0),
            "repayment_delay_days": int(r['repayment_delay_days'] or 0),
            "salary_credit_gap_days": int(r['salary_credit_gap_days'] or 0),
        })
    return rows


def get_portfolio_analytics(db):
    """
    Aggregates latest stress zone by sector, score histogram, and RM exposure in RED/AMBER.
    """
    zone_sql = """
        WITH LatestScores AS (
            SELECT borrower_id, stress_score, risk_zone, score_date,
                   ROW_NUMBER() OVER (PARTITION BY borrower_id ORDER BY score_date DESC) AS rn
            FROM stress_scores
        ),
        Base AS (
            SELECT b.sector, ls.risk_zone, ls.stress_score, b.rm_name, b.outstanding_bdt
            FROM borrowers b
            INNER JOIN LatestScores ls ON b.id = ls.borrower_id AND ls.rn = 1
            INNER JOIN (SELECT DISTINCT borrower_id FROM behavioral_features) bf ON bf.borrower_id = b.id
        )
        SELECT sector, risk_zone, COUNT(*) AS cnt
        FROM Base
        GROUP BY sector, risk_zone
    """
    cursor = db.execute(zone_sql)
    zone_map = {s: {'GREEN': 0, 'AMBER': 0, 'RED': 0} for s in SECTOR_ORDER}
    for row in cursor.fetchall():
        sec = row['sector']
        if sec and sec in zone_map:
            z = row['risk_zone']
            if z in zone_map[sec]:
                zone_map[sec][z] = row['cnt']

    zone_by_sector = [
        {
            "sector": s,
            "green_count": zone_map[s]['GREEN'],
            "amber_count": zone_map[s]['AMBER'],
            "red_count": zone_map[s]['RED'],
        }
        for s in SECTOR_ORDER
    ]

    dist_sql = """
        WITH LatestScores AS (
            SELECT borrower_id, stress_score,
                   ROW_NUMBER() OVER (PARTITION BY borrower_id ORDER BY score_date DESC) AS rn
            FROM stress_scores
        )
        SELECT ls.stress_score AS stress_score
        FROM borrowers b
        INNER JOIN LatestScores ls ON b.id = ls.borrower_id AND ls.rn = 1
        INNER JOIN (SELECT DISTINCT borrower_id FROM behavioral_features) bf ON bf.borrower_id = b.id
    """
    cursor = db.execute(dist_sql)
    bin_defs = [(i, f"{i}-{i+10}") for i in range(0, 100, 10)]
    bins = {bl: 0 for _, bl in bin_defs}
    for row in cursor.fetchall():
        s = row['stress_score']
        if s is None:
            continue
        s = float(s)
        if s >= 100:
            idx = 9
        else:
            idx = min(9, max(0, int(s // 10)))
        label = bin_defs[idx][1]
        bins[label] += 1

    score_distribution = [{"bin_label": bl, "count": bins[bl]} for _, bl in bin_defs]

    rm_sql = """
        WITH LatestScores AS (
            SELECT borrower_id, risk_zone,
                   ROW_NUMBER() OVER (PARTITION BY borrower_id ORDER BY score_date DESC) AS rn
            FROM stress_scores
        )
        SELECT b.rm_name AS rm_name,
               SUM(CASE WHEN ls.risk_zone = 'RED' THEN b.outstanding_bdt ELSE 0 END) AS red_outstanding,
               SUM(CASE WHEN ls.risk_zone = 'AMBER' THEN b.outstanding_bdt ELSE 0 END) AS amber_outstanding
        FROM borrowers b
        INNER JOIN LatestScores ls ON b.id = ls.borrower_id AND ls.rn = 1
        INNER JOIN (SELECT DISTINCT borrower_id FROM behavioral_features) bf ON bf.borrower_id = b.id
        WHERE ls.risk_zone IN ('RED', 'AMBER')
        GROUP BY b.rm_name
        ORDER BY (SUM(CASE WHEN ls.risk_zone = 'RED' THEN b.outstanding_bdt ELSE 0 END)
                + SUM(CASE WHEN ls.risk_zone = 'AMBER' THEN b.outstanding_bdt ELSE 0 END)) DESC
        LIMIT 8
    """
    cursor = db.execute(rm_sql)
    rm_exposure = []
    for row in cursor.fetchall():
        red = float(row['red_outstanding'] or 0)
        amber = float(row['amber_outstanding'] or 0)
        rm_exposure.append({
            "rm_name": row['rm_name'] or 'Unknown',
            "red_outstanding": red,
            "amber_outstanding": amber,
            "total_outstanding": red + amber,
        })

    return {
        "zone_by_sector": zone_by_sector,
        "score_distribution": score_distribution,
        "rm_exposure": rm_exposure,
    }
