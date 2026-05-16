# Session 3 — Frontend Shell + EWS Module Complete

## Date Completed
Friday, May 15, 2026

## What Was Built
- Complete AppShell: Sidebar (navy, BRAC Bank branding), TopBar (role toggle, alerts, user)
- All shared components: TrafficLight, ScoreGauge, KPICard, DataTable, LoadingSkeleton, ExportButton, SectionHeader
- EWSFilters: search, zone, sector, RM filters
- BorrowerWatchlist: 11-column table with pagination, sort, row click navigation
- AlertFeed: colored left-border alert items with severity
- StressScoreHistory: Recharts line chart with zone-colored threshold lines
- ShapFactorChart: Horizontal bar chart with direction-colored bars
- BehavioralSignalCards: 6-signal grid with color coding
- EWSPage: Full page with filters, watchlist, alert feed, Excel export
- BorrowerDetailPage: Full detail with gauge, charts, SHAP, signals, PDF export

## Components Working
- Sidebar navigation works correctly with active state highlighting.
- TopBar correctly updates user name when switching roles via authStore.
- TrafficLight renders GREEN/AMBER/RED with correct colors for all 3 sizes.
- ScoreGauge renders an SVG semicircle with dynamic colors and DM Mono numbers.
- KPICard correctly displays icons, DM Mono values, and trend arrows.
- DataTable features sorting, hover states, and loading skeletons.
- ExportButton renders with the correct icons for both Excel and PDF variants.
- EWS Page successfully fetches borrowers from `/api/ews/borrowers`, rendering 50 rows on first load.
- Zone, Search, Sector, and RM filters are fully functional.
- Pagination correctly updates the borrower list.
- Clicking a row successfully navigates to `/ews/borrowers/:id`.
- AlertFeed renders on the right with colored left borders based on severity.
- Excel export button successfully triggers a file download.
- Borrower Detail Page successfully fetches data and renders all sections.
- Score history chart renders with correct data points and threshold lines.
- SHAP chart accurately renders horizontal bars with labels and direction-based colors.
- Behavioral signal cards display 6 signals with correct formatting.
- Borrower profile card correctly formats BDT values with the ৳ symbol.
- Recommended action text dynamically renders based on risk zone and SHAP factors.
- PDF export button successfully triggers a file download.
- Back button correctly returns to the EWS page.
- All monetary values show the ৳ symbol and comma formatting.
- All score numbers use the DM Mono font.
- Layout is responsive with no overflow or horizontal scrollbar issues.

## Known Issues / Notes
- BDT formatting was initially using standard `currency: 'BDT'` which outputs `BDT` instead of the `৳` symbol. This was fixed by manually prepending the `৳` symbol to the formatted number.
- The `authStore` was updated to dynamically change the `userName` based on the selected `role` in the TopBar toggle.
- The "Max DPD (12M)" behavioral signal card was updated to use the `dpd_current` value as `max_dpd_12m` is not available in the current API models.

## Next Session
Session 4 will build the CLO module, Executive Dashboard, and Regulatory Intelligence Assistant.

A3 Audit Fixes Applied
Excel export confirmed server-side (all 500 rows, not paginated)
TanStack Virtual installed and implemented in DataTable.tsx (threshold: >100 rows)
LoginPage.tsx created at /login with 3 demo user cards
RM role now defaults to own-portfolio filter in EWS
/ now redirects to /login instead of /dashboard
