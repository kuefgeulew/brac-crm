from fastapi import APIRouter, Depends, Query, HTTPException
from fastapi.responses import StreamingResponse
from typing import List, Optional
from pydantic import BaseModel
from database import get_db
from models.api_models import (
    LimitReviewSummary, LimitReviewDetail, PaginatedLimitReviews
)
from services import clo_service, export_service

router = APIRouter()

class ApproveRequest(BaseModel):
    reviewed_by: str = 'Farhana Islam'

class RejectRequest(BaseModel):
    reason: str
    reviewed_by: str = 'Farhana Islam'

@router.get("/reviews/history", response_model=List[LimitReviewSummary])
def get_review_history():
    with get_db() as db:
        return clo_service.get_review_history(db)

@router.get("/reviews", response_model=PaginatedLimitReviews)
def get_limit_reviews(
    type: Optional[str] = None,
    status: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(50, ge=1, le=100)
):
    with get_db() as db:
        result = clo_service.get_reviews(db, type, status, page, limit)
        return PaginatedLimitReviews(**result)

@router.get("/reviews/{review_id}", response_model=LimitReviewDetail)
def get_limit_review_detail(review_id: str):
    with get_db() as db:
        detail = clo_service.get_review_detail(db, review_id)
        if not detail:
            raise HTTPException(status_code=404, detail="Limit review not found")
        return LimitReviewDetail(**detail)

@router.post("/reviews/{review_id}/approve")
def approve_limit_review(review_id: str, request: ApproveRequest):
    with get_db() as db:
        success = clo_service.approve_review(db, review_id, request.reviewed_by)
        if not success:
            raise HTTPException(status_code=404, detail="Limit review not found")
        return {"status": "APPROVED", "message": "Limit review approved successfully"}

@router.post("/reviews/{review_id}/reject")
def reject_limit_review(review_id: str, request: RejectRequest):
    with get_db() as db:
        success = clo_service.reject_review(db, review_id, request.reason, request.reviewed_by)
        if not success:
            raise HTTPException(status_code=404, detail="Limit review not found")
        return {"status": "REJECTED", "message": "Limit review rejected"}

@router.get("/reviews/{review_id}/report")
def get_limit_review_report(review_id: str):
    pdf_stream = export_service.generate_limit_pdf(review_id)
    if not pdf_stream:
        raise HTTPException(status_code=404, detail="Limit review not found or report generation failed")
        
    return StreamingResponse(
        pdf_stream,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=Limit_Review_{review_id}.pdf"}
    )
