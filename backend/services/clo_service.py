import json
import math
from datetime import datetime

def get_reviews(db, type=None, status=None, page=1, limit=50):
    query = """
        SELECT lr.*, b.name as borrower_name, b.sector, b.rm_name 
        FROM limit_reviews lr
        JOIN borrowers b ON lr.borrower_id = b.id
        WHERE 1=1
    """
    params = []
    
    if type:
        query += " AND lr.recommendation_type = ?"
        params.append(type)
    if status:
        query += " AND lr.status = ?"
        params.append(status)
        
    # Count total
    count_query = f"SELECT COUNT(*) as total FROM ({query})"
    cursor = db.execute(count_query, params)
    total = cursor.fetchone()['total']
    
    # Pagination
    query += " ORDER BY lr.review_date DESC LIMIT ? OFFSET ?"
    params.extend([limit, (page - 1) * limit])
    
    cursor = db.execute(query, params)
    rows = cursor.fetchall()
    
    reviews = []
    for row in rows:
        reviews.append({
            "id": row['id'],
            "borrower_id": row['borrower_id'],
            "borrower_name": row['borrower_name'],
            "sector": row['sector'],
            "rm_name": row['rm_name'],
            "review_date": row['review_date'],
            "current_limit_bdt": row['current_limit_bdt'],
            "recommended_limit": row['recommended_limit'],
            "recommendation_type": row['recommendation_type'],
            "confidence_score": row['confidence_score'],
            "status": row['status'],
            "rationale": row['rationale']
        })
        
    pages = math.ceil(total / limit) if total > 0 else 1

    cursor = db.execute("SELECT MAX(review_date) AS d FROM limit_reviews")
    lr_row = cursor.fetchone()
    latest_review_date = lr_row['d'] if lr_row and lr_row['d'] else None
    
    return {
        "reviews": reviews,
        "total": total,
        "page": page,
        "pages": pages,
        "latest_review_date": latest_review_date,
    }

def get_review_history(db):
    query = """
        SELECT lr.*, b.name as borrower_name, b.sector, b.rm_name 
        FROM limit_reviews lr
        JOIN borrowers b ON lr.borrower_id = b.id
        WHERE lr.status IN ('APPROVED', 'REJECTED')
        ORDER BY lr.reviewed_at DESC
        LIMIT 50
    """
    cursor = db.execute(query)
    rows = cursor.fetchall()
    
    history = []
    for row in rows:
        history.append({
            "id": row['id'],
            "borrower_id": row['borrower_id'],
            "borrower_name": row['borrower_name'],
            "sector": row['sector'],
            "rm_name": row['rm_name'],
            "review_date": row['review_date'],
            "current_limit_bdt": row['current_limit_bdt'],
            "recommended_limit": row['recommended_limit'],
            "recommendation_type": row['recommendation_type'],
            "confidence_score": row['confidence_score'],
            "status": row['status'],
            "reviewed_by": row['reviewed_by'],
            "reviewed_at": row['reviewed_at'],
            "rationale": row['rationale']
        })
    return history

def _util_pct_to_chart(raw):
    """behavioral_features stores OD utilization as 0–1 ratio; expose chart as 0–100."""
    if raw is None:
        return 0.0
    v = float(raw)
    if v <= 1.5:
        return min(100.0, max(0.0, v * 100.0))
    return min(100.0, max(0.0, v))


def get_review_detail(db, review_id: str):
    query = """
        SELECT lr.*, b.name as borrower_name, b.sector, b.rm_name,
               b.facility_type, b.dpd_current
        FROM limit_reviews lr
        JOIN borrowers b ON lr.borrower_id = b.id
        WHERE lr.id = ?
    """
    cursor = db.execute(query, (review_id,))
    row = cursor.fetchone()
    
    if not row:
        return None
        
    util_query = """
        SELECT feature_date, od_utilization_pct 
        FROM behavioral_features 
        WHERE borrower_id = ? 
        ORDER BY feature_date DESC 
        LIMIT 12
    """
    cursor = db.execute(util_query, (row['borrower_id'],))
    util_rows = cursor.fetchall()
    
    utilization_history = []
    for ur in reversed(util_rows):
        try:
            dt = datetime.strptime(ur['feature_date'], "%Y-%m-%d")
            month_str = dt.strftime("%b %Y")
        except:
            month_str = ur['feature_date']
            
        utilization_history.append({
            "month": month_str,
            "utilization_pct": _util_pct_to_chart(ur['od_utilization_pct']),
        })

    return {
        "id": row['id'],
        "borrower_id": row['borrower_id'],
        "borrower_name": row['borrower_name'],
        "sector": row['sector'],
        "rm_name": row['rm_name'],
        "facility_type": row['facility_type'],
        "dpd_current": row['dpd_current'],
        "review_date": row['review_date'],
        "current_limit_bdt": row['current_limit_bdt'],
        "recommended_limit": row['recommended_limit'],
        "recommendation_type": row['recommendation_type'],
        "confidence_score": row['confidence_score'],
        "status": row['status'],
        "rationale": row['rationale'],
        "reviewed_by": row['reviewed_by'],
        "reviewed_at": row['reviewed_at'],
        "utilization_history": utilization_history
    }

def approve_review(db, review_id: str, reviewed_by: str = 'Farhana Islam'):
    # Get review details for audit log
    cursor = db.execute("SELECT borrower_id, status, recommendation_type, recommended_limit FROM limit_reviews WHERE id = ?", (review_id,))
    review = cursor.fetchone()
    if not review:
        return False
        
    old_status = review['status']
    borrower_id = review['borrower_id']
    
    now = datetime.now().isoformat()
    cursor = db.execute(
        "UPDATE limit_reviews SET status = 'APPROVED', reviewed_by = ?, reviewed_at = ? WHERE id = ?",
        (reviewed_by, now, review_id)
    )
    
    # Insert audit log
    detail = json.dumps({
        "old_status": old_status,
        "new_status": "APPROVED",
        "recommendation_type": review['recommendation_type'],
        "recommended_limit": review['recommended_limit']
    })
    db.execute(
        "INSERT INTO audit_log (action_type, entity_type, entity_id, performed_by, detail_json) VALUES (?, ?, ?, ?, ?)",
        ("REVIEW_APPROVED", "limit_review", review_id, reviewed_by, detail)
    )
    
    db.commit()
    return cursor.rowcount > 0

def reject_review(db, review_id: str, reason: str, reviewed_by: str = 'Farhana Islam'):
    # Get review details for audit log
    cursor = db.execute("SELECT borrower_id, status FROM limit_reviews WHERE id = ?", (review_id,))
    review = cursor.fetchone()
    if not review:
        return False
        
    now = datetime.now().isoformat()
    cursor = db.execute(
        "UPDATE limit_reviews SET status = 'REJECTED', reviewed_by = ?, reviewed_at = ? WHERE id = ?",
        (reviewed_by, now, review_id)
    )
    
    # Insert audit log
    detail = json.dumps({
        "old_status": review['status'],
        "new_status": "REJECTED",
        "reason": reason
    })
    db.execute(
        "INSERT INTO audit_log (action_type, entity_type, entity_id, performed_by, detail_json) VALUES (?, ?, ?, ?, ?)",
        ("REVIEW_REJECTED", "limit_review", review_id, reviewed_by, detail)
    )
    
    db.commit()
    return cursor.rowcount > 0
