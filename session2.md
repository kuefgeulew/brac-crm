# Session 2 — Backend API Complete

## Date Completed
Friday, May 15, 2026

## What Was Built
- All 4 FastAPI routers: dashboard, ews, clo, ria
- All 4 service layers: ews_service, clo_service, ria_service, export_service
- 40-pair RIA knowledge base with TF-IDF cosine similarity matcher
- Pydantic API response models for all endpoints
- PDF export via ReportLab (borrower risk report + limit recommendation report)
- Excel watchlist export via openpyxl
- CORS configured for frontend

## API Endpoints Working
- `GET /api/dashboard/summary`
- `GET /api/ews/borrowers`
- `GET /api/ews/borrowers/{borrower_id}`
- `GET /api/ews/alerts`
- `GET /api/ews/borrowers/{borrower_id}/report`
- `GET /api/ews/export/watchlist`
- `GET /api/clo/reviews`
- `GET /api/clo/reviews/{review_id}`
- `POST /api/clo/reviews/{review_id}/approve`
- `POST /api/clo/reviews/{review_id}/reject`
- `POST /api/ria/query`
- `GET /api/ria/history`
- `GET /api/ria/documents`

## Known Issues / Notes
- The `behavioral_features` table was being dropped on startup due to a line in `database.init_db()`. This was removed and the database was repopulated.
- `routers/ews.py` and `routers/clo.py` were refactored to correctly call their respective service layers (`ews_service.py` and `clo_service.py`) instead of duplicating the logic.
- SHAP feature names were mapped to human-readable labels in `ews_service.py` and `export_service.py`.
- The recommended action is now dynamically generated based on the top SHAP factor and risk zone.
- All endpoints have been tested and return 200 OK with valid JSON/PDF/Excel responses.

## Next Session
Session 3 will build the React frontend shell and the complete EWS module.

A2 Audit Fixes Applied
Dashboard response field renamed npl_trend_12m (was monthly_trend)
LimitChangeLog endpoint + component added
approve/reject reviewed_by now dynamic from authStore
useExport.ts hook created, all export calls consolidated
scorecard_score (300–850) flowing through to BorrowerDetail API response