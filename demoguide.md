# BRAC Bank Credit Risk Intelligence Platform — Demo Guide

Complete guide for presenting the internal pilot to stakeholders: setup, roles, click-by-click walkthroughs, talking points, and recovery steps.

**Related docs:** `docs/DEMO_SCRIPT.md` (45-minute script), `docs/GUIDE_EWS.md`, `docs/GUIDE_CLO.md`, `docs/GUIDE_RIA.md`, `HANDOVER.md`, `README.md`

---

## Table of contents

1. [What you are showing](#1-what-you-are-showing)
2. [Before the demo](#2-before-the-demo)
3. [Starting the platform](#3-starting-the-platform)
4. [Demo users and roles](#4-demo-users-and-roles)
5. [URLs and navigation](#5-urls-and-navigation)
6. [Recommended demo flows](#6-recommended-demo-flows)
7. [Module walkthroughs](#7-module-walkthroughs)
8. [Role-specific highlights](#8-role-specific-highlights)
9. [UI features worth calling out](#9-ui-features-worth-calling-out)
10. [Talking points by audience](#10-talking-points-by-audience)
11. [Troubleshooting](#11-troubleshooting)
12. [Known limitations (be transparent)](#12-known-limitations-be-transparent)
13. [Quick reference card](#13-quick-reference-card)

---

## 1. What you are showing

A unified **Credit Risk Intelligence Platform** for BRAC Bank SME portfolios with three modules:

| Module | Purpose | Technology (pilot) |
|--------|---------|-------------------|
| **Executive Dashboard** | Portfolio KPIs, zone mix, NPL trend, top risks | Aggregated API + charts |
| **Early Warning System (EWS)** | Behavioral stress scoring (0–100), RED/AMBER/GREEN zones, SHAP explanations | XGBoost + SHAP |
| **Credit Limit Optimizer (CLO)** | STEP_UP / FREEZE / MAINTAIN recommendations with approve/reject | Rule-based + EWS linkage |
| **Regulatory Intelligence Assistant (RIA)** | Bangladesh Bank circular Q&A with citations | Client-side FAQ matcher (May 2026 corpus) |

**Dataset:** 500 synthetic SME borrowers · scores as of **15 Jun 2025** (shown on login screen).

**Star borrower for EWS:** **Rahim Textiles Ltd.** (`SME-DEMO`) — RED zone, stress score **81.4**, score history GREEN → AMBER → RED.

---

## 2. Before the demo

### Environment checklist

- [ ] **Laptop plugged in** (not on battery saver)
- [ ] **Browser:** Chrome, Edge, or Brave (avoid Safari for this pilot)
- [ ] **Python 3.11+** and **Node.js 18+** installed
- [ ] **Ports free:** `8000` (API), `5173` (frontend)
- [ ] Close other apps using those ports if a previous demo left servers running

### Data checklist (first run or fresh machine)

- [ ] Database seeded: `backend/data/brac_crm.db` exists
- [ ] ML model trained: `backend/ml/ews_model.pkl` exists
- [ ] EWS shows **RED** borrowers when filtered (expect multiple RED accounts)
- [ ] CLO has **PENDING** reviews (filter Status = Pending)
- [ ] API health: open http://localhost:8000/docs — Swagger loads

### Presenter checklist

- [ ] Log in as **Farhana Islam (Risk Officer)** for the main walkthrough
- [ ] Know the direct link to the demo borrower: http://localhost:5173/ews/borrowers/SME-DEMO
- [ ] Have this guide open on a second screen or printed
- [ ] Prepare 2–3 RIA questions from the FAQ list (Section 7.4)
- [ ] Optional: pre-download one PDF from SME-DEMO so you have a backup file if live export fails

### What to say in the first 30 seconds

> “This is our Credit Risk Intelligence pilot — one place for early warning, limit decisions, and regulatory answers. It is built on synthetic SME data for demonstration; production would connect to core banking and retrain models on real labels.”

---

## 3. Starting the platform

### Option A — Windows one-click (recommended)

1. Double-click **`start.bat`** in the project root.
2. Wait for five steps: Python venv, DB/ML check, API on port **8000**, frontend on **5173**, browser open.
3. Browser opens to **http://localhost:5173/login** (Brave → Edge → Chrome → system default).

Minimized terminal windows stay open — **do not close them** during the demo.

### Option B — Manual start (Mac/Linux or debugging)

**Terminal 1 — backend (first time only, ~60 seconds):**

```bash
cd backend
pip install -r requirements.txt
python seed_data.py
python ml/train_ews_model.py
```

**Terminal 1 — backend (every run):**

```bash
cd backend
python -m uvicorn main:app --port 8000 --reload
```

**Terminal 2 — frontend:**

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173/login**

### Verify both servers

| Service | URL | Expected |
|---------|-----|----------|
| Frontend | http://localhost:5173/login | Login page with three user cards |
| API | http://localhost:8000/docs | FastAPI Swagger UI |
| API root | http://localhost:8000/ | HTTP 200 |

---

## 4. Demo users and roles

Login has **no password** — click a user card.

| Click as | Role | Use for demo |
|----------|------|----------------|
| **Farhana Islam** | Risk Officer | **Primary demo** — full portfolio, approve CLO, all modules |
| **Karim Ahmed** | Relationship Manager | RM view — ~62 borrowers, EWS scoped to own portfolio, CLO read-only |
| **Mohammed Rahman** | Risk Head | Executive summary card above KPIs on dashboard |

### Access differences (important for Q&A)

| Capability | Risk Officer | RM | Risk Head |
|------------|:------------:|:--:|:---------:|
| Full EWS portfolio | ✓ | Own book only | ✓ |
| CLO approve/reject | ✓ | Read-only | ✓ |
| Dashboard NPL chart | ✓ | Hidden | ✓ |
| Activity log on dashboard | ✓ | Hidden | ✓ |
| Executive summary strip | — | — | ✓ |
| RIA | ✓ | ✓ | ✓ |
| PDF export (borrower) | ✓ | ✓ | ✓ |

---

## 5. URLs and navigation

### Direct links

| Screen | URL |
|--------|-----|
| Login | http://localhost:5173/login |
| Dashboard | http://localhost:5173/dashboard |
| EWS watchlist | http://localhost:5173/ews |
| Demo borrower detail | http://localhost:5173/ews/borrowers/SME-DEMO |
| CLO | http://localhost:5173/clo |
| CLO detail (example) | http://localhost:5173/clo/limits/1 |
| RIA | http://localhost:5173/ria |
| API docs | http://localhost:8000/docs |

### Sidebar modules

1. **Dashboard** — Executive Dashboard  
2. **Early Warning System** — badge shows RED count  
3. **Credit Limit Optimizer** — badge shows pending review count  
4. **Regulatory Assistant**

Top bar: global search (borrowers), notifications (bell), role context, breadcrumbs on detail pages.

---

## 6. Recommended demo flows

Choose one length; all assume login as **Farhana Islam (Risk Officer)** unless noted.

### A. Executive briefing — **15 minutes**

| Time | Section | Goal |
|------|---------|------|
| 0–3 min | Login + Dashboard | KPIs, donut, NPL trend, top 5 risks |
| 3–8 min | EWS → SME-DEMO | RED story, SHAP, score history, PDF |
| 8–12 min | CLO | One STEP_UP pending → expand → Approve |
| 12–15 min | RIA | One FAQ chip + one typed question |

### B. Standard presentation — **45 minutes**

Follow **`docs/DEMO_SCRIPT.md`** section by section:

1. Login and orientation (0–5 min)  
2. EWS deep dive (5–20 min)  
3. CLO walkthrough (20–30 min)  
4. Regulatory Assistant (30–40 min)  
5. Export and close (40–45 min)

### C. Technical deep dive — **60+ minutes**

Add: portfolio analytics on EWS, alert feed + drawer, CLO ComparisonView + Freeze candidates, RM role switch, Risk Head dashboard, API Swagger tour, print-friendly borrower view.

---

## 7. Module walkthroughs

### 7.1 Login and Executive Dashboard

**Clicks**

1. Open http://localhost:5173/login  
2. Click **Farhana Islam — Risk Officer**  
3. Land on `/dashboard`

**Show**

- Four KPI cards: total portfolio, RED, AMBER, NPL rate (animated counters)  
- **Risk Zone Distribution** donut (GREEN / AMBER / RED)  
- **NPL Trend** — 12-month area chart  
- **Top Risk Borrowers** — click a row to open borrower detail  
- **Module Quick Access** cards — jump to EWS / CLO / RIA  
- **Activity log** — recent audit-style events (Risk Officer only)

**Say**

> “The dashboard is designed for action, not data dumps. Traffic-light zones tell you where to focus in seconds.”

**Optional click:** Top borrower **Rahim Textiles Ltd.** if listed, or use global search for `Rahim` or `SME-DEMO`.

---

### 7.2 Early Warning System (EWS)

**Clicks**

1. Sidebar → **Early Warning System** (`/ews`)  
2. Zone filter → **RED**  
3. Find **Rahim Textiles Ltd.** (`SME-DEMO`) → click row  
   - Or go directly: http://localhost:5173/ews/borrowers/SME-DEMO  
4. On detail page walk through tabs/sections:
   - Stress gauge (**81.4**, HIGH RISK, red arc)  
   - **Score history** — GREEN → AMBER → RED trajectory  
   - **SHAP / key risk drivers** — red bars = risk up (e.g. OD utilization, ADB trend)  
   - **Behavioral** tab — 6-month behavioral rows  
   - **Profile** — RM field notes  
5. Click **Download Risk Report** (PDF)  
6. Back to EWS list → **Export Watchlist** (Excel)

**Risk zones (for audience questions)**

| Zone | Score | Action |
|------|-------|--------|
| GREEN | 0–39 | Standard monitoring |
| AMBER | 40–70 | RM visit within ~2 weeks |
| RED | 71–100 | Immediate visit, restructuring, committee escalation |

**Say**

> “We score behavior before missed payments show up in core banking. SHAP tells the RM *why* the model flagged the account — not a black box.”

**If PDF fails:** Walk the on-screen gauge and SHAP; mention export queue. Pre-downloaded PDF is acceptable backup.

---

### 7.3 Credit Limit Optimizer (CLO)

**Clicks**

1. Sidebar → **Credit Limit Optimizer** (`/clo`)  
2. Note **ComparisonView** at top (STEP_UP vs FREEZE summary cards)  
3. Filters: **Recommendation Type** = Step-Up (optional), **Status** = Pending  
4. Click a **STEP_UP** row with **PENDING** status  
5. On detail (`/clo/limits/:id`):
   - Current vs recommended limit (BDT with ৳)  
   - Utilization chart (12 months)  
   - Rationale and confidence bar  
6. Click **Approve Limit** — confirm banner shows reviewer name  
7. Optional: show **Freeze candidates** section for RED/AMBER stories  
8. Expand **Limit change history** at bottom

**Recommendation types**

| Type | Meaning |
|------|---------|
| STEP_UP | Healthy behavior — increase limit |
| FREEZE | Distress — hold exposure |
| MAINTAIN | No change |

**Say**

> “CLO turns EWS signals into limit decisions with a clear audit trail — approve or reject with rationale logged.”

**Demo tip:** Review id **`1`** is wired for a reliable approve path if you need a known-good row.

**If approve fails:** Explain production dual-control for large limits; try another PENDING row or refresh.

---

### 7.4 Regulatory Intelligence Assistant (RIA)

**Clicks**

1. Sidebar → **Regulatory Assistant** (`/ria`)  
2. Use **FAQ chips** (instant, no backend wait) **or** type in the chat box  
3. Point to **CitationCard** under each answer (circular name + date)  
4. Try one **Bangla** chip (teal badge on answer)  
5. Try an off-topic question to show graceful fallback

**Recommended FAQ clicks (English)**

| Chip | Topic |
|------|--------|
| Single borrower exposure limit? | BRPD-1 — 25% of capital until Jun 2028 |
| What is the penal interest rate? | BRPD-1 — max 0.5% penal rate |
| Usance bill purchase rules? | FEPD-1 — usance bills as funded exposure |

**Recommended typed questions**

- `What is the single borrower exposure limit?`  
- `What are the thresholds for NPL classification?` (may hit fallback if not in FAQ — use chips for guaranteed hits)  
- `penal interest` (keyword match)

**Say**

> “Staff stop searching PDF folders. Every answer cites the circular — compliance can verify the source.”

**Note:** Pilot RIA answers from a **fixed May 2026 circular set** (client-side matcher). Off-scope questions receive a polite fallback directing users to Compliance.

---

### 7.5 Close with exports

1. Return to **EWS** → **Export Watchlist**  
2. Open downloaded Excel briefly (columns populated, BDT formatted)  
3. Return to **Dashboard** for final KPI view  

**Say**

> “Everything you saw exports to Excel and PDF for committees and field visits — same data, governance-ready outputs.”

---

## 8. Role-specific highlights

### Switch to Karim Ahmed (RM) — ~5 minutes

1. Log out (or refresh and re-login) → **Karim Ahmed**  
2. **EWS:** Banner shows own portfolio (~62 borrowers); RM filter applied  
3. **Dashboard:** NPL chart and activity log **hidden**  
4. **CLO:** Reviews visible but **no approve** (read-only)  
5. **EWS:** Still export PDF for a borrower in his book  

**Say**

> “RMs see only their book; risk teams see the full bank.”

### Switch to Mohammed Rahman (Risk Head) — ~3 minutes

1. Login as **Mohammed Rahman**  
2. **Dashboard:** **Executive Summary** card above KPIs (RED / AMBER / model narrative)  
3. Full portfolio access like Risk Officer  

**Say**

> “Risk Head gets the narrative layer for board-ready conversations without drilling into every account first.”

---

## 9. UI features worth calling out

| Feature | Where | Demo tip |
|---------|--------|----------|
| Sidebar collapse | Left edge | Collapses to icons; state saved in browser |
| RED badge on EWS | Sidebar | Live count from API |
| Pending CLO badge | Sidebar | Pending review count |
| Notification bell | Top bar | Unread alerts; click → drawer → jump to borrower |
| Global search | Top bar | Type `Rahim` or `SME-DEMO` |
| Data freshness | EWS / CLO headers | “As of” timestamps |
| Virtualized watchlist | EWS table | Smooth scroll across large lists |
| BDT formatting | Tables, gauges | ৳ symbol, monospace numbers |
| Print view | Borrower detail | Browser print hides chrome (`#print-area`) |
| 404 handling | `/nonexistent` | Polished Not Found page (only if asked) |

---

## 10. Talking points by audience

### Credit / risk leadership

- Early intervention before NPL formation  
- Explainable ML (SHAP) for RM accountability  
- Limit governance with audit trail  
- Regulatory self-service reduces compliance bottlenecks  

### Relationship managers

- Prioritized watchlist and PDF for customer visits  
- Clear “why” on each flag  
- Portfolio-scoped view reduces noise  

### IT / architecture

- React + FastAPI + SQLite pilot; path to PostgreSQL, ETL, LDAP, RAG/LLM (see `docs/ARCHITECTURE_SUMMARY.md`)  
- No Docker/GPU required for demo  
- OpenAPI at `/docs` for integration discussions  

### Compliance / audit

- Citations on every RIA answer  
- Approve/reject logged  
- Synthetic data clearly labeled on login  

---

## 11. Troubleshooting

| Problem | Likely cause | Fix |
|---------|--------------|-----|
| Blank charts / “Error loading” | API not running or stale process on 8000 | Run `start.bat` again (kills old port 8000 listener) or restart uvicorn |
| Login works but all modules empty | DB not seeded | `cd backend && python seed_data.py && python ml/train_ews_model.py` |
| `npm run dev` fails | Node missing or wrong version | Install Node 18+ |
| Port already in use | Previous demo servers | Close old terminals or let `start.bat` kill listeners |
| SME-DEMO gauge looks wrong | Cached old frontend | Hard refresh (Ctrl+F5); expect **81.4** |
| PDF export error | API crash on export | Restart backend; retry; use on-screen SHAP as backup |
| RIA “can’t answer” | Question outside May 2026 FAQ set | Use FAQ chips or keywords: `exposure`, `penal`, `usance` |
| RM sees 0 borrowers | Wrong user / filter | Must be **Karim Ahmed**; check “Showing your portfolio” |
| Slow first load | Cold start + ML | Warm up once before audience arrives |

### Nuclear reset (dev machine only)

```bash
# Stop servers, then:
del backend\data\brac_crm.db
del backend\ml\ews_model.pkl
# Run start.bat or re-seed + train manually
```

---

## 12. Known limitations (be transparent)

State these proactively to build trust:

- **Synthetic data** — model performance on real BRAC portfolios not yet validated  
- **Mock auth** — roles are UI-only; API is not locked down for production  
- **SQLite** — fine for pilot (~10 concurrent users); production needs PostgreSQL  
- **RIA scope** — limited to demo circular corpus; not a replacement for Compliance sign-off  
- **PDF styling** — functional ReportLab output, not final brand design system  
- **Pilot date** — scores labeled Jun 2025 on login; narrative should match your presentation date if needed  

Phase 2 direction: core banking ETL, real-label XGBoost retrain, Claude + vector RAG for RIA, LDAP SSO, container deploy — see `HANDOVER.md`.

---

## 13. Quick reference card

```
START:     Double-click start.bat  →  http://localhost:5173/login
LOGIN:     Farhana Islam (Risk Officer)
STAR:      Rahim Textiles Ltd. / SME-DEMO / score 81.4 / RED
EWS:       /ews  →  filter RED  →  Download Risk Report + Export Watchlist
CLO:       /clo  →  PENDING + STEP_UP  →  Approve
RIA:       /ria  →  FAQ chip "Single borrower exposure limit?"
API DOCS:  http://localhost:8000/docs
ROLES:     RM = Karim (62 borrowers) | Head = Mohammed (exec summary)
```

---

*BRAC Bank Credit Risk Intelligence Platform — Internal Pilot v1.0 · May 2026*
