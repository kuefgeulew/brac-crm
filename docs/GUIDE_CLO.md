# Using the Credit Limit Optimizer (CLO)

## How Recommendations are Generated
The CLO automatically reviews borrower accounts and suggests limit adjustments based on behavioral data and EWS stress scores:
*   **STEP_UP**: Recommended for healthy borrowers (GREEN zone) with good utilization and zero missed payments.
*   **FREEZE**: Recommended for distressed borrowers (AMBER/RED zone) to prevent further exposure.
*   **MAINTAIN**: Recommended for stable borrowers where no change is necessary.

## How to Review and Approve/Reject
1.  Navigate to the CLO module.
2.  Click on a pending review to expand the details.
3.  Review the rationale, current limit, and recommended limit.
4.  Click **Approve Limit** to accept the recommendation, or **Reject** (and provide a reason) to decline it.

## What the Confidence Score Means
The confidence score (e.g., 85%) indicates the model's certainty in its recommendation based on historical data patterns. A higher score means the borrower's behavior strongly aligns with the recommended action.

## FAQ
**Q: Can I override a recommendation?**
A: Yes. If you disagree with a STEP_UP or FREEZE recommendation, you can click "Reject" and provide a rationale. This action is logged in the audit trail for governance purposes.