# Using the Early Warning System (EWS)

## What the Stress Score Means
The EWS assigns a stress score to each borrower on a scale of 0 to 100:
*   **0-39 (GREEN)**: Healthy borrower, low risk of default.
*   **40-70 (AMBER)**: Moderate risk. Borrower is showing early signs of stress.
*   **71-100 (RED)**: High risk. Borrower is in distress and requires immediate attention.

## How to Read SHAP Factors
SHAP factors explain *why* the model assigned a specific score. 
*   **Red bars (+)** indicate factors pushing the stress score higher (increasing risk).
*   **Blue bars (-)** indicate factors pushing the score lower (decreasing risk).
*   The UI provides plain English context, such as "94% OD utilization," so you understand the exact behavior driving the risk.

## What to Do Based on Risk Zones
*   **GREEN**: Continue standard monitoring.
*   **AMBER**: Schedule an RM visit within 2 weeks. Review repayment terms and monitor closely.
*   **RED**: Immediate field visit required. Initiate restructuring conversations and escalate to the credit committee.

## How to Export the PDF Report
1.  Click on a borrower in the EWS Watchlist to open their detail page.
2.  In the "Recommended Action" card on the right, click the **"Download Risk Report"** button.
3.  A PDF containing the stress analysis, score history, and behavioral signals will be downloaded.

## FAQ
**Q: Why is my borrower AMBER this month when they were GREEN last month?**
A: Look at the "Key Risk Drivers" and "Score History" charts. The model detects subtle behavioral changes, such as a declining average daily balance or an increase in overdraft utilization, before a missed payment occurs.