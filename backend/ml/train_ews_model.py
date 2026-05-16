import sqlite3
import pandas as pd
import numpy as np
import os
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import roc_auc_score
from xgboost import XGBClassifier
from sklearn.linear_model import LogisticRegression
import shap
import pickle
import uuid
from datetime import datetime, timedelta
import warnings
warnings.filterwarnings('ignore')

DB_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
DB_PATH = os.path.join(DB_DIR, "brac_crm.db")

conn = sqlite3.connect(DB_PATH)

# Load data
query = """
    SELECT b.facility_type, b.onboarded_date, f.* 
    FROM borrowers b 
    JOIN behavioral_features f ON b.id = f.borrower_id
    ORDER BY b.id, f.feature_date
"""
df_raw = pd.read_sql_query(query, conn)

features_list = []
labels = []
borrower_ids = []

for borrower_id, group in df_raw.groupby('borrower_id'):
    group = group.sort_values('feature_date').reset_index(drop=True)
    if len(group) < 6:
        continue
    
    last_6 = group.iloc[-6:].reset_index(drop=True)
    last_12 = group.iloc[-12:].reset_index(drop=True)
    
    # Label: identify if they had severe delays recently
    label = 1 if last_6['repayment_delay_days'].max() >= 15 else 0
    labels.append(label)
    borrower_ids.append(borrower_id)
    
    # Compute features
    adb_3m_avg = last_6['avg_daily_balance'].iloc[-3:].mean()
    
    adb_1 = last_6['avg_daily_balance'].iloc[-1]
    adb_4 = group['avg_daily_balance'].iloc[-4]
    adb_7 = group['avg_daily_balance'].iloc[-7] if len(group) >= 7 else group['avg_daily_balance'].iloc[-6]
    
    adb_3m_trend = (adb_1 - adb_4) / (adb_4 + 1e-5) * 100
    adb_6m_trend = (adb_1 - adb_7) / (adb_7 + 1e-5) * 100
    
    min_balance_breach_3m = last_6['min_balance_breach_count'].iloc[-3:].sum()
    od_utilization_current = last_6['od_utilization_pct'].iloc[-1]
    od_utilization_3m_avg = last_6['od_utilization_pct'].iloc[-3:].mean()
    
    od_4 = group['od_utilization_pct'].iloc[-4]
    od_utilization_trend = 1 if (od_utilization_current - od_4) > 0.10 else 0
    
    ct_1_3 = last_6['credit_turnover_3m'].iloc[-3:].sum()
    ct_4_6 = last_6['credit_turnover_3m'].iloc[:3].sum()
    credit_turnover_trend = (ct_1_3 - ct_4_6) / (ct_4_6 + 1e-5) * 100
    
    credit_turnover_3m = last_6['credit_turnover_3m'].iloc[-1]
    debit_turnover_3m = last_6['outward_transfer_vol'].iloc[-1]
    
    in_trans = last_6['inward_transfer_vol'].iloc[-1]
    out_trans = last_6['outward_transfer_vol'].iloc[-1]
    inward_outward_ratio = in_trans / (out_trans + 1e-5)
    
    repayment_delay_avg = last_6['repayment_delay_days'].mean()
    repayment_consistency = last_6['repayment_delay_days'].std()
    missed_payment_count_6m = (last_6['repayment_delay_days'] > 10).sum()
    
    salary_credit_gap = last_6['salary_credit_gap_days'].iloc[-1]
    
    card_spend_velocity_3m = last_6['card_spend_velocity'].iloc[-3:].mean()
    cv_1_3 = last_6['card_spend_velocity'].iloc[-3:].sum()
    cv_4_6 = last_6['card_spend_velocity'].iloc[:3].sum()
    card_spend_trend = (cv_1_3 - cv_4_6) / (cv_4_6 + 1e-5) * 100
    
    onboarded = pd.to_datetime(group['onboarded_date'].iloc[0])
    feature_date = pd.to_datetime(last_6['feature_date'].iloc[-1])
    facility_tenure_months = (feature_date.year - onboarded.year) * 12 + (feature_date.month - onboarded.month)
    
    facility = group['facility_type'].iloc[0]
    product_count = 2 if facility in ['OD', 'CC'] else 1 
    
    dpd_history_max_12m = last_12['repayment_delay_days'].max()
    
    features_list.append({
        'adb_3m_avg': adb_3m_avg,
        'adb_3m_trend': adb_3m_trend,
        'adb_6m_trend': adb_6m_trend,
        'min_balance_breach_3m': min_balance_breach_3m,
        'od_utilization_current': od_utilization_current,
        'od_utilization_3m_avg': od_utilization_3m_avg,
        'od_utilization_trend': od_utilization_trend,
        'credit_turnover_3m': credit_turnover_3m,
        'credit_turnover_trend': credit_turnover_trend,
        'debit_turnover_3m': debit_turnover_3m,
        'inward_outward_ratio': inward_outward_ratio,
        'repayment_delay_avg': repayment_delay_avg,
        'repayment_consistency': repayment_consistency,
        'missed_payment_count_6m': missed_payment_count_6m,
        'salary_credit_gap': salary_credit_gap,
        'card_spend_velocity_3m': card_spend_velocity_3m,
        'card_spend_trend': card_spend_trend,
        'facility_tenure_months': facility_tenure_months,
        'product_count': product_count,
        'dpd_history_max_12m': dpd_history_max_12m
    })

FEATURE_SET = [
    'adb_3m_avg', 'adb_3m_trend', 'adb_6m_trend', 'min_balance_breach_3m',
    'od_utilization_current', 'od_utilization_3m_avg', 'od_utilization_trend',
    'credit_turnover_3m', 'credit_turnover_trend', 'debit_turnover_3m', 'inward_outward_ratio',
    'repayment_delay_avg', 'repayment_consistency', 'missed_payment_count_6m',
    'salary_credit_gap', 'card_spend_velocity_3m', 'card_spend_trend',
    'facility_tenure_months', 'product_count', 'dpd_history_max_12m'
]

df = pd.DataFrame(features_list)
# Ensure columns match FEATURE_SET order
df = df[FEATURE_SET]
df = df.fillna(0)
X = df.values
y = np.array(labels)

scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

X_train, X_test, y_train, y_test = train_test_split(X_scaled, y, test_size=0.2, stratify=y, random_state=42)

# Model 1: XGBoost
xgb = XGBClassifier(n_estimators=200, max_depth=4, learning_rate=0.05, subsample=0.8,
                    colsample_bytree=0.8, scale_pos_weight=5.67, eval_metric='auc', random_state=42)
xgb.fit(X_train, y_train)

preds = xgb.predict_proba(X_test)[:, 1]
auc = roc_auc_score(y_test, preds)
gini = 2 * auc - 1

# Model 2: Logistic Regression Scorecard
lr = LogisticRegression(C=0.1, class_weight='balanced', max_iter=1000, solver='lbfgs')
lr.fit(X_train, y_train)

import math
# Convert to points-based scorecard (300–850 range, FICO-aligned)
def convert_to_points(log_odds, pdo=20, base_score=600, base_odds=50):
    factor = pdo / math.log(2)
    offset = base_score - factor * math.log(base_odds)
    return offset + factor * log_odds

def generate_score_history(current_score, is_distressed, months=6):
    if is_distressed:
        # Rising trajectory — start lower, end at current
        start = max(20, current_score - np.random.uniform(30, 55))
        trajectory = np.linspace(start, current_score, months)
        noise = np.random.normal(0, 2, months)
        return np.clip(trajectory + noise, 5, 100)
    else:
        # Stable or slightly improving
        start = current_score + np.random.uniform(-8, 5)
        trajectory = np.linspace(start, current_score, months)
        noise = np.random.normal(0, 3, months)
        return np.clip(trajectory + noise, 0, 65)


# Save models
ml_dir = os.path.dirname(__file__)
os.makedirs(ml_dir, exist_ok=True)
with open(os.path.join(ml_dir, "ews_model.pkl"), "wb") as f:
    pickle.dump(xgb, f)
with open(os.path.join(ml_dir, "scorecard.pkl"), "wb") as f:
    pickle.dump(lr, f)
with open(os.path.join(ml_dir, "scaler.pkl"), "wb") as f:
    pickle.dump(scaler, f)

# SHAP
explainer = shap.TreeExplainer(xgb)
shap_values_raw = explainer.shap_values(X_scaled)
with open(os.path.join(ml_dir, "shap_explainer.pkl"), "wb") as f:
    pickle.dump(explainer, f)

# Calculate KS Statistic
y_prob = xgb.predict_proba(X_test)[:, 1]
from scipy.stats import ks_2samp
pos_scores = y_prob[y_test == 1]
neg_scores = y_prob[y_test == 0]
ks_stat, _ = ks_2samp(pos_scores, neg_scores)
if ks_stat < 0.40:
    print(f"WARNING: KS Statistic is below 0.40: {ks_stat:.4f}")

# Populate stress_scores
scores = xgb.predict_proba(X_scaled)[:, 1] * 100
lr_log_odds = lr.decision_function(X_scaled)
today = datetime.now()

stress_records = []
red_count = 0
amber_count = 0
green_count = 0

feature_names = df.columns.tolist()

for i, borrower_id in enumerate(borrower_ids):
    base_score = scores[i]
    is_dist = labels[i] == 1

    if borrower_id == 'SME-DEMO':
        is_dist = True
        base_score = max(base_score, 78.0)
    
    # Inject simulation noise to achieve realistic GREEN/AMBER distribution
    if not is_dist:
        if np.random.random() < 0.12:  # ~12% of healthy borrowers into AMBER
            base_score = np.random.uniform(41, 69)
            
    base_log_odds = lr_log_odds[i]
    base_points = int(convert_to_points(base_log_odds))
    base_points = np.clip(base_points, 300, 850)
    
    # Extract SHAP top 3
    if isinstance(shap_values_raw, list):
        sv = shap_values_raw[1][i]
    else:
        sv = shap_values_raw[i]
        
    top_indices = np.argsort(np.abs(sv))[-3:][::-1]
    
    factors = []
    vals = []
    for idx in top_indices:
        factors.append(feature_names[idx])
        vals.append(sv[idx])
        
    score_history = generate_score_history(base_score, is_dist, months=7)
    
    for m in range(7): # 0 is current month, 1-6 are historical
        score = score_history[6 - m] # Reverse so index 0 is current (end of trajectory)
        
        if m == 0:
            points = base_points
        else:
            if is_dist:
                points = base_points + int(m * np.random.uniform(10, 30))
            else:
                points = base_points + int(np.random.normal(0, 10))
                
        score = np.clip(score, 0, 100)
        points = int(np.clip(points, 300, 850))
        
        if score < 40:
            zone = 'GREEN'
            if m == 0: green_count += 1
        elif score <= 70:
            zone = 'AMBER'
            if m == 0: amber_count += 1
        else:
            zone = 'RED'
            if m == 0: red_count += 1
            
        score_date = (today - timedelta(days=m*30)).strftime("%Y-%m-%d")
        
        stress_records.append((
            str(uuid.uuid4()), borrower_id, score_date, round(score, 2), points, zone,
            factors[0], float(vals[0]),
            factors[1], float(vals[1]),
            factors[2], float(vals[2]),
            "1.0.0"
        ))

cursor = conn.cursor()
cursor.execute("DELETE FROM stress_scores")
cursor.executemany("""
    INSERT INTO stress_scores (
        id, borrower_id, score_date, stress_score, scorecard_score, risk_zone,
        shap_factor_1, shap_value_1, shap_factor_2, shap_value_2,
        shap_factor_3, shap_value_3, model_version
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
""", stress_records)
conn.commit()
conn.close()

print(f"RED zone borrowers: {red_count}")
print(f"AMBER zone borrowers: {amber_count}")
print(f"GREEN zone borrowers: {green_count}")
print(f"Model AUC-ROC: {auc:.4f}")
print(f"Gini coefficient: {gini:.4f}")
print(f"KS Statistic: {ks_stat:.4f}")
print(f"Total stress score rows: {len(stress_records)}")