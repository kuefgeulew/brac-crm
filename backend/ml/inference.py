import pickle
import os
import numpy as np

class EWSInference:
    def __init__(self, model_dir):
        with open(os.path.join(model_dir, "ews_model.pkl"), "rb") as f:
            self.xgb_model = pickle.load(f)
        with open(os.path.join(model_dir, "scorecard.pkl"), "rb") as f:
            self.scorecard = pickle.load(f)
        with open(os.path.join(model_dir, "shap_explainer.pkl"), "rb") as f:
            self.explainer = pickle.load(f)
        with open(os.path.join(model_dir, "scaler.pkl"), "rb") as f:
            self.scaler = pickle.load(f)
            
        self.FEATURE_LABELS = {
            'od_utilization_current': 'OD Utilization (Current)', 
            'adb_3m_trend': 'Avg Daily Balance Trend (3M)', 
            'salary_credit_gap': 'Salary Credit Gap (Days)', 
            'missed_payment_count_6m': 'Missed Payments (6M)', 
            'repayment_delay_avg': 'Repayment Delay (Avg Days)', 
            'dpd_history_max_12m': 'Max DPD (12M)', 
            'credit_turnover_trend': 'Credit Turnover Trend', 
            'od_utilization_trend': 'OD Utilization Trend', 
            'card_spend_velocity_3m': 'Card Spend Velocity (3M)',
            'adb_3m_avg': 'Avg Daily Balance (3M)',
            'adb_6m_trend': 'Avg Daily Balance Trend (6M)',
            'min_balance_breach_3m': 'Min Balance Breach (3M)',
            'od_utilization_3m_avg': 'OD Utilization Avg (3M)',
            'credit_turnover_3m': 'Credit Turnover (3M)',
            'debit_turnover_3m': 'Debit Turnover (3M)',
            'inward_outward_ratio': 'Inward/Outward Ratio',
            'repayment_consistency': 'Repayment Consistency',
            'card_spend_trend': 'Card Spend Trend',
            'facility_tenure_months': 'Facility Tenure (Months)',
            'product_count': 'Product Count'
        }
            
    def score_borrower(self, features_dict):
        FEATURE_SET = [
            'adb_3m_avg', 'adb_3m_trend', 'adb_6m_trend', 'min_balance_breach_3m',
            'od_utilization_current', 'od_utilization_3m_avg', 'od_utilization_trend',
            'credit_turnover_3m', 'credit_turnover_trend', 'debit_turnover_3m', 'inward_outward_ratio',
            'repayment_delay_avg', 'repayment_consistency', 'missed_payment_count_6m',
            'salary_credit_gap', 'card_spend_velocity_3m', 'card_spend_trend',
            'facility_tenure_months', 'product_count', 'dpd_history_max_12m'
        ]
        
        feature_vals = [features_dict.get(k, 0) for k in FEATURE_SET]
        X = np.array([feature_vals])
        X_scaled = self.scaler.transform(X)
        
        xgb_prob = self.xgb_model.predict_proba(X_scaled)[0][1]
        stress_score = xgb_prob * 100
        
        scorecard_score = self.scorecard.predict_proba(X_scaled)[0][1] * 100
        
        if stress_score < 40:
            risk_zone = 'GREEN'
        elif stress_score <= 70:
            risk_zone = 'AMBER'
        else:
            risk_zone = 'RED'
            
        shap_values_raw = self.explainer.shap_values(X_scaled)
        if isinstance(shap_values_raw, list):
            sv = shap_values_raw[1][0]
        else:
            sv = shap_values_raw[0]
            
        top_indices = np.argsort(np.abs(sv))[-3:][::-1]
        
        shap_factors = []
        for idx in top_indices:
            feat_name = FEATURE_SET[idx]
            shap_factors.append({
                'factor': feat_name,
                'value': float(sv[idx]),
                'label': self.FEATURE_LABELS.get(feat_name, feat_name)
            })
            
        return {
            'stress_score': float(stress_score),
            'risk_zone': risk_zone,
            'scorecard_score': float(scorecard_score),
            'shap_factors': shap_factors
        }
        
    def score_all_borrowers(self, db_path):
        import sqlite3
        import pandas as pd
        conn = sqlite3.connect(db_path)
        # Placeholder for full batch scoring
        return []