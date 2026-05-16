import sqlite3
import os

db_path = os.path.join(os.path.dirname(__file__), 'data', 'brac_crm.db')
conn = sqlite3.connect(db_path)
row = conn.execute("SELECT risk_zone, stress_score FROM stress_scores WHERE borrower_id='SME-DEMO' ORDER BY score_date DESC LIMIT 1").fetchone()
print(f"SME-DEMO: {row}")
conn.close()