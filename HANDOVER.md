# BRAC Bank CRM Pilot - Handover Document
May 15, 2026

## What Was Built
A functional pilot of the Credit Risk Intelligence Platform, featuring an Early Warning System (EWS) for predicting SME distress, a Credit Limit Optimizer (CLO) for automated limit reviews, and a Regulatory Intelligence Assistant (RIA) for querying Bangladesh Bank guidelines. The platform integrates machine learning (XGBoost) with a modern React frontend to provide actionable insights and governance-ready audit trails.

## How to Run
1. Ensure Python 3.11+ and Node.js 18+ are installed.
2. Double-click `start.bat` in the project root.
3. The script will automatically install dependencies, seed the database, train the ML models, and start both the backend API and frontend dev server.
4. The application will open in your browser at `http://localhost:5173`.

## Demo Walkthrough
See `docs/DEMO_SCRIPT.md` for a structured 45-minute presentation script.

## Known Limitations
*   **Trained on synthetic data** - model performance on real data is unknown.
*   **TF-IDF RIA matcher covers 40 topics**; out-of-scope queries return low confidence.
*   **SQLite handles ~10 concurrent users**; replace with PostgreSQL for wider rollout.
*   **No real authentication** - demo users only (role toggle in UI).
*   **PDF exports are functional but basic** (ReportLab layout, not design-system-branded).

## Phase 2 Recommendations
*   Connect to BRAC Bank core banking data (replace `seed_data.py` with real ETL).
*   Retrain XGBoost on real DPD/NPL labels (target Gini >0.65 on real data).
*   Replace TF-IDF RIA with Claude API + ChromaDB RAG on full BB circular corpus.
*   Add LDAP SSO authentication.
*   Deploy on AWS ECS or Azure AKS (Docker Compose ready).

## Files Created
*   `start.bat`
*   `docs/ARCHITECTURE_SUMMARY.md`
*   `docs/DEMO_SCRIPT.md`
*   `docs/GUIDE_EWS.md`
*   `docs/GUIDE_CLO.md`
*   `docs/GUIDE_RIA.md`
*   `backend/database.py` (updated with `audit_log`)
*   `backend/routers/audit.py`
*   `frontend/src/components/dashboard/ActivityLog.tsx`
*   `frontend/src/pages/BorrowerDetailPage.tsx` (updated with print view)
*   `frontend/src/components/ria/ResponsePanel.tsx` (updated with confidence tiers)
*   `frontend/src/components/shared/KPICard.tsx` (updated with counter animation)
*   `frontend/tailwind.config.ts` (updated with pulse animation)

## Contacts
*   [Placeholder - fill in BRAC Bank project team]