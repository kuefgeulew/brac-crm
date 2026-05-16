from fastapi import APIRouter, Depends, Query, HTTPException
from fastapi.responses import StreamingResponse
from typing import List, Optional
from database import get_db
from models.api_models import (
    BorrowerDetail,
    AlertItem,
    PaginatedBorrowers,
    BehavioralHistoryRow,
    PortfolioAnalytics,
)
from services import ews_service, export_service

router = APIRouter()

@router.get("/borrowers", response_model=PaginatedBorrowers)
def get_borrowers(
    zone: Optional[str] = None,
    sector: Optional[str] = None,
    rm: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100),
    search: Optional[str] = None
):
    with get_db() as db:
        result = ews_service.get_borrower_list(db, zone, sector, rm, search, page, limit)
        return PaginatedBorrowers(**result)

@router.get("/borrowers/{borrower_id}/behavioral-history", response_model=List[BehavioralHistoryRow])
def get_borrower_behavioral_history(borrower_id: str):
    with get_db() as db:
        cursor = db.execute("SELECT 1 FROM borrowers WHERE id = ?", (borrower_id,))
        if not cursor.fetchone():
            raise HTTPException(status_code=404, detail="Borrower not found")
        rows = ews_service.get_behavioral_history(db, borrower_id, limit=6)
        return [BehavioralHistoryRow(**r) for r in rows]


@router.get("/portfolio-analytics", response_model=PortfolioAnalytics)
def get_portfolio_analytics():
    with get_db() as db:
        data = ews_service.get_portfolio_analytics(db)
        return PortfolioAnalytics(**data)


@router.get("/borrowers/{borrower_id}", response_model=BorrowerDetail)
def get_borrower_detail(borrower_id: str):
    with get_db() as db:
        detail = ews_service.get_borrower_detail(db, borrower_id)
        if not detail:
            raise HTTPException(status_code=404, detail="Borrower not found")
        return BorrowerDetail(**detail)

@router.get("/alerts", response_model=List[AlertItem])
def get_alerts():
    with get_db() as db:
        alerts = ews_service.get_alerts(db)
        return [AlertItem(**a) for a in alerts]

@router.get("/borrowers/{borrower_id}/report")
def get_borrower_report(borrower_id: str):
    pdf_stream = export_service.generate_borrower_pdf(borrower_id)
    if not pdf_stream:
        raise HTTPException(status_code=404, detail="Borrower not found or report generation failed")
        
    return StreamingResponse(
        pdf_stream,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=BRAC_Risk_Report_{borrower_id}.pdf"}
    )

@router.get("/export/watchlist")
def export_watchlist():
    excel_stream = export_service.generate_watchlist_excel()
    from datetime import datetime
    date_str = datetime.now().strftime("%Y-%m-%d")
    return StreamingResponse(
        excel_stream,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f"attachment; filename=BRAC_EWS_Watchlist_{date_str}.xlsx"}
    )
