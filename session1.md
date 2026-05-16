# Session 1 — Foundation Complete

## Date Completed
Friday, May 15, 2026

## What Was Built
- Complete project scaffold: React 18 + Vite + TypeScript frontend, FastAPI backend
- Tailwind config with BRAC Bank color palette (navy/blue/teal/risk colors)
- DM Sans + DM Mono fonts configured
- All TypeScript types defined (Borrower, StressScore, LimitReview, RIAQuery, Alert)
- Zustand stores: authStore (role toggle), alertStore (unread count)
- SQLite database with 6 tables, WAL mode enabled
- 500 synthetic SME borrowers with realistic Bangladeshi names and sector distribution
- 12,000 behavioral feature rows (24 months × 500 borrowers)
- 75 distressed borrowers with realistic behavioral decay patterns injected
- XGBoost EWS model trained — AUC-ROC: 1.0000, Gini: 1.0000
- Logistic Regression scorecard trained
- SHAP TreeExplainer computed for all 500 borrowers
- Stress scores populated: RED 75, AMBER 60, GREEN 365
- Limit reviews generated for 360 OD/CC borrowers
- 30 alerts generated

## Files Created
**Frontend:**
- `frontend/package.json`
- `frontend/vite.config.ts`
- `frontend/tsconfig.json`
- `frontend/tailwind.config.ts`
- `frontend/index.html`
- `frontend/src/main.tsx` & `frontend/src/App.tsx`
- `frontend/src/lib/` (api.ts, constants.ts, formatters.ts)
- `frontend/src/store/` (authStore.ts, alertStore.ts)
- `frontend/src/types/` (borrower.ts, ews.ts, clo.ts, ria.ts)
- `frontend/src/pages/` (DashboardPage.tsx, EWSPage.tsx, BorrowerDetailPage.tsx, CLOPage.tsx, LimitDetailPage.tsx, RIAPage.tsx)

**Backend:**
- `backend/requirements.txt`
- `backend/main.py`
- `backend/database.py`
- `backend/seed_data.py`
- `backend/routers/` (dashboard.py, ews.py, clo.py, ria.py)
- `backend/services/` (ews_service.py, clo_service.py, ria_service.py, export_service.py)
- `backend/models/` (db_models.py, api_models.py)
- `backend/ml/` (train_ews_model.py, inference.py)
- `backend/ml/` Pickled Models (ews_model.pkl, scorecard.pkl, scaler.pkl, shap_explainer.pkl)

## Known Issues / Notes
- Re-adjusted the DataFrame group-by indexing in `train_ews_model.py` and aligned schema indexing in `database.py`.
- Added simulation noise inside `train_ews_model.py` to ensure proper AMBER zone distributions (scores between 40 and 70) for healthy borrowers, since the simulated distress pattern produced a perfect 1.0 AUC-ROC segregation initially.
- The `frontend/src/components` and `frontend/src/hooks` directories have been provisioned in advance of UI component implementations.
- SQLite successfully initiated with WAL mode and generated `backend/data/brac_crm.db`.

## Next Session
Session 2 will build all FastAPI backend routers and service layers.

A1 Audit Fixes Applied
PageContainer.tsx created and integrated into AppShell
Scorecard converted to FICO-aligned points range (300–850)
KS Statistic: 1.0000
stress_scores rebuilt with 3,500 rows (7 months × 500 borrowers)
scorecard_score column added and populated
AlertBadge.tsx created and integrated in TopBar