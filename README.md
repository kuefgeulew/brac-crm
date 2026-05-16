# BRAC Bank Credit Risk Intelligence Platform

**Pilot v1.0** — A full-stack demo platform for SME credit risk monitoring, limit optimization, and regulatory Q&A. Built for BRAC Bank PLC with synthetic Bangladesh SME portfolio data, ML-powered Early Warning scores, and a mock Regulatory Intelligence Assistant (RIA) chatbot.

> **Disclaimer:** This is a **pilot / demonstration** system. All borrower data is synthetic. Login requires no password. Do not use in production without security hardening, real authentication, and compliance review.

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Manual Setup](#manual-setup)
- [Demo Users & Roles](#demo-users--roles)
- [Application Modules](#application-modules)
- [Frontend](#frontend)
- [Backend API](#backend-api)
- [Database](#database)
- [Machine Learning](#machine-learning)
- [Regulatory Intelligence Assistant (RIA)](#regulatory-intelligence-assistant-ria)
- [Environment Variables](#environment-variables)
- [Development](#development)
- [Build & Production](#build--production)
- [Troubleshooting](#troubleshooting)
- [Design System](#design-system)
- [Project History](#project-history)

---

## Overview

The platform combines four integrated modules behind a single React SPA and FastAPI backend:

| Module | Route | Purpose |
|--------|-------|---------|
| **Dashboard** | `/dashboard` | Portfolio KPIs, NPL trends, top risk borrowers, activity log |
| **Early Warning System (EWS)** | `/ews` | Borrower watchlist, stress scores, alerts, SHAP explainability |
| **Credit Limit Optimizer (CLO)** | `/clo` | Step-up / freeze limit recommendations, approval workflow |
| **Regulatory Intelligence Assistant (RIA)** | `/ria` | Chatbot UI for Bangladesh Bank circular Q&A (frontend mock) |

**Dataset:** 500 synthetic SME borrowers across 8 sectors, 12 months of behavioral features, stress scores, 50+ alerts, limit reviews, and portfolio statistics (Jul 2024 – Jun 2025).

---

## Key Features

- **Role-based views:** Relationship Manager (RM), Risk Officer, Risk Head — different dashboards and filters
- **Traffic-light risk zones:** GREEN / AMBER / RED based on ML stress scores
- **SHAP factor charts** on borrower detail for model explainability
- **CLO workflow:** Pending reviews, approve/reject with audit trail, utilization charts
- **RIA chatbot:** 5 hardcoded FAQ pairs (3 English, 2 Bangla), fuzzy text matching, citation cards
- **Exports:** Excel watchlist, PDF borrower/limit reports
- **Resilient UI:** Client-side fallbacks when API is slow or unavailable (`ErrorCard`, seed constants)
- **Fast API startup:** Lazy-loaded RIA engine and ML artifacts (no blocking warmup on boot)

---

## Technology Stack

### Frontend (`frontend/`)

| Layer | Technology |
|-------|------------|
| Framework | React 18 + TypeScript |
| Build | Vite 5 |
| Routing | React Router 6 (lazy-loaded pages) |
| Styling | Tailwind CSS 3 (custom BRAC palette) |
| State | Zustand (auth, alerts) |
| Data fetching | TanStack React Query 5 |
| Charts | Recharts 2 |
| HTTP | Axios (`/api` proxied to port 8000) |
| Icons | Lucide React |
| Fonts | DM Sans, DM Mono (Google Fonts) |

### Backend (`backend/`)

| Layer | Technology |
|-------|------------|
| API | FastAPI + Uvicorn |
| Database | SQLite (`data/brac_crm.db`) with WAL mode |
| ML | XGBoost, scikit-learn scorecard, SHAP explainer |
| RIA search | TF-IDF (default) or sentence-transformers (optional) |
| Reports | ReportLab (PDF), openpyxl (Excel) |

---

## Architecture

```mermaid
flowchart TB
    subgraph Browser
        SPA[React SPA :5173]
    end

    subgraph Backend
        API[FastAPI :8000]
        DB[(SQLite brac_crm.db)]
        ML[ML pickles in backend/ml/]
        RIA[RIA Engine TF-IDF / Semantic]
    end

    SPA -->|/api proxy| API
    API --> DB
    API --> ML
    API --> RIA

    subgraph RIA_UI[RIA Page - Mock Mode]
        FAQ[5 FAQ_QA constants]
        Chat[Chat bubbles + CitationCard]
    end

    SPA --> RIA_UI
    RIA_UI -.->|no API calls for answers| FAQ
```

**Note:** The `/ria` page uses **pure frontend mock data** for chat answers. The backend `/api/ria/*` endpoints remain available for Q&A bank, history, and semantic search if needed elsewhere.

---

## Project Structure

```
brac-crm-platform/
├── start.bat                 # One-click launcher (venv, DB, API, frontend, browser)
├── README.md
├── phase_d_complete.md       # Data saturation audit notes
├── phase_f_complete.md       # RIA chatbot completion notes
│
├── backend/
│   ├── main.py               # FastAPI app, CORS, routers
│   ├── database.py           # SQLite schema + connection helpers
│   ├── requirements.txt      # Python dependencies (pinned)
│   ├── seed_data.py          # Generates 500 borrowers + related data
│   ├── .venv/                # Local virtualenv (created by start.bat)
│   ├── .gitignore
│   ├── data/
│   │   ├── brac_crm.db       # SQLite database (created on first run)
│   │   └── bb_circular_qa_100.json  # RIA Q&A corpus (100 pairs)
│   ├── ml/
│   │   ├── train_ews_model.py
│   │   ├── inference.py        # EWSInference class
│   │   └── *.pkl             # Trained models (generated)
│   ├── routers/
│   │   ├── dashboard.py
│   │   ├── ews.py
│   │   ├── clo.py
│   │   ├── ria.py
│   │   └── audit.py
│   ├── services/
│   │   ├── ews_service.py
│   │   ├── clo_service.py
│   │   └── ria_service.py
│   └── models/
│       └── api_models.py     # Pydantic response models
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.ts        # Dev proxy: /api → localhost:8000
    ├── tailwind.config.ts
    └── src/
        ├── main.tsx
        ├── App.tsx           # Routes + lazy loading
        ├── pages/            # Login, Dashboard, EWS, CLO, RIA, etc.
        ├── components/
        │   ├── layout/       # AppShell, Sidebar, TopBar
        │   ├── dashboard/
        │   ├── ews/
        │   ├── clo/
        │   ├── ria/          # CitationCard (+ legacy QuestionBrowser/AnswerPanel)
        │   └── shared/       # KPICard, ErrorCard, ScoreGauge, etc.
        ├── hooks/            # useDashboardData, useEWSData, useCLOData, useRIAData
        ├── store/            # authStore, alertStore
        ├── lib/              # api.ts, formatters.ts, constants.ts
        └── types/
```

---

## Prerequisites

| Requirement | Version |
|-------------|---------|
| **Python** | 3.11+ |
| **Node.js** | 18+ |
| **npm** | Comes with Node |
| **OS** | Windows (optimized for `start.bat`), macOS/Linux supported via manual setup |

**Disk space:** ~2 GB recommended for first-time Python venv install (includes xgboost, shap, scipy).

---

## Quick Start

### Windows (recommended)

1. Clone or extract the project.
2. Double-click **`start.bat`** (or run from Command Prompt in the project root).

The script will:

1. Create **`backend\.venv`** and install Python dependencies (first run: several minutes).
2. Seed **`backend\data\brac_crm.db`** if missing (~30 seconds).
3. Train ML models if **`backend\ml\*.pkl`** are missing (~30 seconds).
4. Start **API** on `http://localhost:8000` (minimized window).
5. Wait until the API responds, then start **frontend** on `http://localhost:5173`.
6. Open your browser (Brave → Edge → Chrome → system default) to **`/login`**.

### URLs after launch

| Service | URL |
|---------|-----|
| Login | http://localhost:5173/login |
| Dashboard | http://localhost:5173/dashboard |
| EWS | http://localhost:5173/ews |
| CLO | http://localhost:5173/clo |
| RIA | http://localhost:5173/ria |
| API docs (Swagger) | http://localhost:8000/docs |

---

## Manual Setup

### Backend

```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS / Linux
source .venv/bin/activate

pip install --upgrade pip
pip install -r requirements.txt

# First-time data + ML
python seed_data.py
python ml/train_ews_model.py

# Run API
set RIA_USE_SEMANTIC=0          # Windows CMD
# export RIA_USE_SEMANTIC=0     # macOS/Linux
python -m uvicorn main:app --port 8000 --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173/login

---

## Demo Users & Roles

Login is **click-to-enter** — no password. Pick a persona on the login screen:

| Name | Role | `authStore` key | Behavior |
|------|------|-----------------|----------|
| **Farhana Islam** | Risk Officer | `RISK_OFFICER` | Full portfolio, all modules, CLO approve/reject |
| **Karim Ahmed** | Relationship Manager | `RM` | Own portfolio (`rm_name` = `Karim A.`), EWS filtered, CLO read-only |
| **Mohammed Rahman** | Risk Head | `RISK_HEAD` | Executive summary on dashboard, portfolio-wide KPIs |

The **TopBar** includes a role switcher (RM View / Risk Officer / Risk Head) to demo different perspectives without re-login.

**Special demo borrower:** `SME-DEMO` — forced RED zone with rising stress trajectory for presentations.

---

## Application Modules

### Dashboard (`/dashboard`)

- Portfolio KPIs: total exposure, RED/AMBER/GREEN counts, NPL rate
- 12-month NPL trend chart
- Top 5 at-risk borrowers (clickable → borrower detail)
- Sector heatmap (Risk Officer / Head)
- Activity log, quick links to EWS / CLO / RIA
- Risk Head: executive summary card

### Early Warning System (`/ews`)

- Filterable borrower watchlist (zone, sector, RM, search)
- Portfolio analytics: score distribution, RM exposure
- Alert feed with drawer (mark read, navigate to profile)
- Excel export of watchlist
- Bell icon in TopBar with unread count

### Borrower Detail (`/ews/borrowers/:id`)

- **Risk Analysis:** Score gauge, 7-month history, SHAP factors
- **Behavioral Signals:** KPI cards + monthly table
- **Profile & Actions:** RM notes, model metadata, PDF export

### Credit Limit Optimizer (`/clo`)

- Side-by-side **Step-Up** vs **Freeze** candidate cards
- Pending reviews table with confidence bars
- Recent decisions log
- Navigate to **Limit Detail** for approve/reject

### Limit Detail (`/clo/limits/:id`)

- 12-month utilization chart with zone bands
- Recommendation card, bilingual BDT formatting
- Approve / Reject with success feedback

### Regulatory Intelligence Assistant (`/ria`)

- **Chatbot UI** with welcome message, FAQ chips, free-text input
- **5 mock Q&A pairs** (hardcoded in `RIAPage.tsx`)
- 600ms typing indicator simulation
- `CitationCard` with SOURCE VERIFIED, confidence bar
- Fuzzy match on typed questions; fallback for unknown queries
- **No backend calls** for chat answers in current UI

---

## Frontend

### Routing

| Path | Page | Shell |
|------|------|-------|
| `/` | Redirect → `/login` | — |
| `/login` | LoginPage | No |
| `/dashboard` | DashboardPage | AppShell |
| `/ews` | EWSPage | AppShell |
| `/ews/borrowers/:id` | BorrowerDetailPage | AppShell |
| `/clo` | CLOPage | AppShell |
| `/clo/limits/:id` | LimitDetailPage | AppShell |
| `/ria` | RIAPage | AppShell |
| `*` | NotFoundPage | No |

All main pages are **lazy-loaded** via `React.lazy` + `Suspense`.

### Key libraries usage

- **React Query:** Server state, caching, retry via `ErrorCard`
- **Zustand:** `authStore` (role, userName), `alertStore` (read alerts, bell count)
- **Recharts:** Line, bar, donut charts on dashboard/EWS/CLO
- **date-fns:** Relative timestamps in activity log and alerts

### API client

```typescript
// frontend/src/lib/api.ts
baseURL: '/api'  // proxied to http://localhost:8000 in dev
```

### Fallback pattern

Many components use **client-side constants** (e.g. `FALLBACK_NPL_TREND`, `SEED_ALERTS`) when API returns empty or errors — ensures demo-ready UI at all times.

---

## Backend API

Base URL: `http://localhost:8000`

### Dashboard

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/summary` | KPIs, zone counts, NPL, trends |

### EWS

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/ews/borrowers` | Paginated watchlist |
| GET | `/api/ews/borrowers/{id}` | Borrower detail + SHAP |
| GET | `/api/ews/borrowers/{id}/behavioral-history` | Monthly behavioral rows |
| GET | `/api/ews/borrowers/{id}/report` | PDF report |
| GET | `/api/ews/portfolio-analytics` | Histogram, RM exposure |
| GET | `/api/ews/alerts` | Alert feed |
| GET | `/api/ews/export/watchlist` | Excel export |

### CLO

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/clo/reviews` | Paginated limit reviews |
| GET | `/api/clo/reviews/{id}` | Review detail |
| POST | `/api/clo/reviews/{id}/approve` | Approve recommendation |
| POST | `/api/clo/reviews/{id}/reject` | Reject recommendation |
| GET | `/api/clo/reviews/history` | Recent decisions |
| GET | `/api/clo/reviews/{id}/report` | PDF report |

### RIA (backend — optional for UI)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ria/query` | Semantic / TF-IDF Q&A search |
| GET | `/api/ria/qa-bank` | Full 100-pair Q&A JSON |
| GET | `/api/ria/history` | Query history |
| GET | `/api/ria/documents` | Document library metadata |
| GET | `/api/ria/topics/count` | Topic count |

### Audit

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/audit/log` | Audit trail entries |

Interactive docs: **http://localhost:8000/docs**

---

## Database

**File:** `backend/data/brac_crm.db` (SQLite 3, WAL journal)

### Tables

| Table | Description |
|-------|-------------|
| `borrowers` | 500 SME borrowers, sector, RM, limits, DPD, meeting notes |
| `stress_scores` | Monthly ML scores, zones, top-3 SHAP factors |
| `behavioral_features` | Monthly transactional / behavioral metrics |
| `limit_reviews` | CLO recommendations (STEP_UP, FREEZE, MAINTAIN) |
| `alerts` | EWS alerts (zone changes, limits, renewals, system) |
| `portfolio_stats` | 12 monthly portfolio aggregates |
| `ria_queries` | Historical RIA query log |
| `audit_log` | User actions (approvals, etc.) |

### Regenerate data

```bash
cd backend
.venv\Scripts\activate   # or source .venv/bin/activate
python seed_data.py
python ml/train_ews_model.py
```

---

## Machine Learning

### Models (in `backend/ml/`)

| File | Purpose |
|------|---------|
| `ews_model.pkl` | XGBoost stress score (0–100) |
| `scorecard.pkl` | Logistic scorecard |
| `scaler.pkl` | Feature standardization |
| `shap_explainer.pkl` | SHAP values for top factors |

### Training

```bash
cd backend
python ml/train_ews_model.py
```

Produces ~3,500 `stress_scores` rows (501 borrowers × 7 score months). **`SME-DEMO`** is forced to RED for demos.

### Inference

`ml/inference.py` — `EWSInference` class used during training/batch scoring; dashboard/EWS read precomputed scores from SQLite.

---

## Regulatory Intelligence Assistant (RIA)

### Frontend (current — `/ria`)

- **Type:** Pure frontend mock
- **Data:** `FAQ_QA` constant in `frontend/src/pages/RIAPage.tsx`
- **Interaction:** FAQ chip click or typed question → 600ms delay → answer bubble
- **Matching:** `findMatchedFaq()` — substring + token matching with stop words
- **Citations:** `CitationCard` component (`citationRef` prop — not React `ref`)

#### The 5 FAQ pairs

| # | Language | Topic | Circular |
|---|----------|-------|----------|
| 1 | English | Single borrower exposure limit | BRPD-1 No. 18 |
| 2 | English | Penal interest rate | BRPD-1 No. 17 |
| 3 | English | Usance bill purchase | FEPD-1 No. 07 |
| 4 | Bangla | একক ঋণগ্রহীতার সীমা | BRPD-1 No. 18 |
| 5 | Bangla | জরিমানা সুদের হার | BRPD-1 No. 17 |

### Backend (optional)

- **Default:** TF-IDF over 100 Q&A pairs (`bb_circular_qa_100.json`)
- **Optional:** Set `RIA_USE_SEMANTIC=1` for `sentence-transformers` (slow first run, downloads model)
- Loads **lazily** on first `/api/ria/query` call

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `RIA_USE_SEMANTIC` | `0` (set in `start.bat`) | `1` = use sentence-transformers instead of TF-IDF |

---

## Development

### TypeScript check

```bash
cd frontend
npx tsc --noEmit
```

### Production build

```bash
cd frontend
npm run build
# Output: frontend/dist/
```

### Backend tests

```bash
cd backend
.venv\Scripts\activate
pytest   # if tests added
```

### Linting

No ESLint config bundled; TypeScript `strict` mode enabled in `tsconfig.json`.

---

## Build & Production

| Step | Command |
|------|---------|
| Frontend build | `cd frontend && npm run build` |
| Serve static | Use any static host for `dist/`; proxy `/api` to backend |
| API | `uvicorn main:app --host 0.0.0.0 --port 8000` |

**CORS:** Backend allows `*` origins (demo only — restrict in production).

**Largest JS chunk:** ~396 KB (under 500 KB budget).

---

## Troubleshooting

### `start.bat` issues

| Problem | Solution |
|---------|----------|
| First run very slow | Normal — venv installs xgboost, shap, etc. (~15–30 min on slow networks) |
| `timeout` / input redirection error | Fixed in latest `start.bat` (uses `ping` sleep + API health poll) |
| Pip pydantic / starlette warnings | Use project `backend\.venv` — do not install into global Windows Store Python |
| API not ready when browser opens | Wait for "API is ready" in launcher; or refresh after ~10 seconds |
| Port 8000 / 5173 in use | `start.bat` kills existing listeners; or close old minimized cmd windows |

### API

```bash
# Verify API
curl http://localhost:8000/
```

### Frontend cannot reach API

- Ensure backend is on port **8000**
- Vite proxy in `vite.config.ts` must point to `http://localhost:8000`

### RM sees empty EWS portfolio

- RM filter uses `rm_name` = **`Karim A.`** (must match seeded DB, not "Karim Ahmed")

### RIA page

- Chat answers are **mock-only** — no API required for `/ria` demo
- Navigating away and back resets chat to welcome message

---

## Design System

### Colors (Tailwind)

| Token | Hex | Usage |
|-------|-----|-------|
| `navy-900` | `#0A1628` | Sidebar, headings |
| `navy-800` | `#0F2040` | User chat bubbles |
| `blue-500` | `#1E6FBF` | Primary actions |
| `teal-500` | `#00B4D8` | Accents, Bangla indicator |
| `risk-red` | `#EF4444` | RED zone |
| `risk-amber` | `#F59E0B` | AMBER zone |
| `risk-green` | `#10B981` | GREEN zone |

### Typography

- **DM Sans** — UI text
- **DM Mono** — scores, amounts, percentages, IDs

### Layout

- Collapsible sidebar (240px → 56px), state in `localStorage`
- TopBar: global search, alerts bell, role switcher, user avatar
- App shell height: `100vh - 56px` for page content

---

## Project History

| Phase | Focus |
|-------|-------|
| **D** | Data saturation — fallbacks, seed data, 500 borrowers, ML retrain |
| **E** | Backend/frontend audits, file recovery, RM filter fix |
| **F** | RIA chatbot UI — replaced 2-panel browser with mock chat |

See `phase_d_complete.md` and `phase_f_complete.md` for detailed audit checklists.

---

## License & Usage

Internal pilot for BRAC Bank PLC demonstration purposes. Synthetic data only. Not licensed for redistribution without authorization.

---

## Support

For issues running the platform:

1. Check minimized **BRAC CRM API** and **BRAC CRM Frontend** terminal windows for errors.
2. Re-run `start.bat` from a clean state (close old server windows).
3. Regenerate DB: `python backend/seed_data.py` and `python backend/ml/train_ews_model.py`.

**Repository root:** `brac-crm-platform`  
**Version:** Pilot v1.0  
**Last updated:** May 2026
