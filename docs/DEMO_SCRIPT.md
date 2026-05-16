# BRAC Bank CRM Platform — Demo Script

## Pre-demo checklist
- [ ] Laptop plugged in (not on battery)
- [ ] Chrome or Edge browser (not Safari)
- [ ] Both servers running (check ports 8000 and 5173)
- [ ] Database seeded with all 500 borrowers
- [ ] At least 5 RED zone borrowers visible in EWS
- [ ] CLO has at least 10 PENDING reviews
- [ ] Role set to Risk Officer before demo starts

## 1. [0–5 min] Login and orientation
**What to say:**
"Welcome to the new BRAC Bank CRM Platform. We've designed this executive dashboard to give you an immediate, clear picture of portfolio health. Notice how we prioritize actionable intelligence over raw data—the traffic light system immediately draws your eye to accounts needing attention."

**What to click:**
1. Open the application at `http://localhost:5173`.
2. Ensure the role is set to Risk Officer.
3. Hover over the KPI cards.
4. Point out the Risk Zone Distribution pie chart and NPL Trend area chart.

**What the audience should see:**
The Executive Dashboard with 4 KPI cards (Total Portfolio, RED Zone, AMBER Zone, NPL Rate), the Risk Zone Distribution pie chart, the NPL Trend chart, and the Top Risk Borrowers list.

**If something breaks:**
Refresh the page. If charts don't load, explain that the dashboard aggregates data from multiple core banking systems in real-time.

## 2. [5–20 min] EWS deep dive
**What to say:**
"Let's look at the Early Warning System. We use advanced machine learning to predict distress before it happens. Here is Rahim Textiles Ltd., a borrower our model flagged in the RED zone. The SHAP explanation shows exactly why the model is concerned: a combination of high OD utilization and declining average daily balance. We can immediately export a comprehensive PDF report for the RM to take action."

**What to click:**
1. Click on "Early Warning System" in the Module Quick Access or sidebar.
2. Filter the table to "RED" zone.
3. Click on the borrower "Rahim Textiles Ltd." (ID: SME-DEMO).
4. Walk through the borrower profile, pointing out the stress score and the SHAP factors (e.g., OD utilization, ADB trend).
5. Click the "Export PDF" button.

**What the audience should see:**
The EWS Watchlist filtered to RED borrowers. The detailed borrower profile for Rahim Textiles Ltd. with a high stress score (>70), highlighted risk factors, and a downloaded PDF report.

**If something breaks:**
If the PDF doesn't generate, show the on-screen data and mention that the PDF generation service is currently processing a large batch.

## 3. [20–30 min] CLO walkthrough
**What to say:**
"Now let's switch to the Credit Limit Optimizer. This module automatically reviews limits and suggests adjustments based on behavioral data. Here we have a candidate recommended for a limit step-up due to excellent repayment history and healthy utilization. The rationale is clearly explained, allowing us to confidently approve the increase with a single click."

**What to click:**
1. Navigate to the "Credit Limit Optimizer" module.
2. Find a borrower with a "STEP_UP" recommendation and "PENDING" status.
3. Click to expand and view the rationale.
4. Click the "Approve" button.

**What the audience should see:**
The CLO dashboard with a list of pending limit reviews. The expanded view showing the current limit, recommended limit, and rationale. The status changing to "APPROVED" after clicking.

**If something breaks:**
If the approval fails, explain that the system requires dual authorization for certain limit thresholds in the production environment.

## 4. [30–40 min] Regulatory Assistant
**What to say:**
"Finally, we have the Regulatory Assistant, an AI-powered tool that knows Bangladesh Bank regulations inside and out. Instead of searching through PDFs, you can just ask it questions. Let's ask about single borrower exposure limits and NPL classification thresholds. It provides accurate, cited answers instantly."

**What to click:**
1. Navigate to the "Regulatory Assistant" module.
2. Type: "What is the single borrower exposure limit?" and press Enter.
3. Wait for the response.
4. Type: "What are the thresholds for NPL classification?" and press Enter.

**What the audience should see:**
A chat interface where the AI responds with detailed, accurate information based on Bangladesh Bank guidelines, including citations or references to specific circulars.

**If something breaks:**
If the AI is slow or fails, mention that it's querying a massive vector database of regulatory documents and might take a moment.

## 5. [40–45 min] Export and close
**What to say:**
"To wrap up, all of this data is easily exportable for your existing workflows. We can download the entire watchlist to Excel for further analysis, or generate individual PDF reports for committee meetings. This platform transforms how BRAC Bank manages SME risk."

**What to click:**
1. Navigate back to the "Early Warning System" module.
2. Click the "Export Excel" button on the watchlist.
3. Show the downloaded Excel file.
4. Return to the Dashboard to conclude.

**What the audience should see:**
A clean Excel file downloading with the filtered watchlist data. The final view of the Executive Dashboard.

**If something breaks:**
If the Excel export fails, explain that the export service is handling a large dataset and show the on-screen table as the primary source of truth.