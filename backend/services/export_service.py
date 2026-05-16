import io
import sqlite3
import openpyxl
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.units import inch

from database import DB_PATH
from services.ews_service import generate_recommended_action, SHAP_FEATURE_LABELS

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def generate_borrower_pdf(borrower_id: str) -> io.BytesIO:
    conn = get_db_connection()
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM borrowers WHERE id = ?", (borrower_id,))
    borrower = cursor.fetchone()
    
    if not borrower:
        conn.close()
        return None
        
    cursor.execute("SELECT * FROM stress_scores WHERE borrower_id = ? ORDER BY score_date DESC LIMIT 6", (borrower_id,))
    scores = cursor.fetchall()
    latest_score = scores[0] if scores else None
    
    cursor.execute("SELECT * FROM behavioral_features WHERE borrower_id = ? ORDER BY feature_date DESC LIMIT 1", (borrower_id,))
    latest_bf = cursor.fetchone()
    
    conn.close()
    
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=72, leftMargin=72, topMargin=72, bottomMargin=72)
    styles = getSampleStyleSheet()
    
    # Custom Styles
    title_style = ParagraphStyle(
        'TitleStyle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=24,
        textColor=colors.HexColor('#002147'), # Navy Blue
        alignment=1,
        spaceAfter=6
    )
    subtitle_style = ParagraphStyle(
        'SubtitleStyle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=12,
        textColor=colors.HexColor('#0055A5'),
        alignment=1,
        spaceAfter=12
    )
    report_title_style = ParagraphStyle(
        'ReportTitle',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=16,
        alignment=1,
        spaceAfter=12
    )
    meta_style = ParagraphStyle(
        'MetaStyle',
        parent=styles['Normal'],
        fontName='Helvetica-Oblique',
        fontSize=9,
        textColor=colors.gray,
        alignment=1,
        spaceAfter=24
    )
    section_title_style = ParagraphStyle(
        'SectionTitle',
        parent=styles['Heading3'],
        fontName='Helvetica-Bold',
        fontSize=14,
        textColor=colors.HexColor('#002147'),
        spaceBefore=18,
        spaceAfter=12
    )
    normal_style = styles['Normal']
    
    story = []
    
    # Header
    story.append(Paragraph("BRAC Bank PLC", title_style))
    story.append(Paragraph("Wholesale Credit Risk Intelligence Platform", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#002147'), spaceBefore=0, spaceAfter=12))
    
    story.append(Paragraph("BORROWER RISK REPORT", report_title_style))
    story.append(Paragraph(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')} | Model Version: v1.0 | Classification: Internal", meta_style))
    
    # Borrower Details Table
    story.append(Paragraph("Borrower Details", section_title_style))
    
    b_data = [
        ['ID:', borrower['id'], 'Name:', borrower['name']],
        ['Sector:', borrower['sector'], 'RM:', borrower['rm_name']],
        ['Facility Type:', borrower['facility_type'], 'Current Limit:', f"BDT {borrower['limit_bdt']:,.2f}" if borrower['limit_bdt'] else "N/A"],
        ['Outstanding:', f"BDT {borrower['outstanding_bdt']:,.2f}" if borrower['outstanding_bdt'] else "N/A", 'DPD:', str(borrower['dpd_current'])],
        ['Onboarded:', str(borrower['onboarded_date'] or 'N/A'), 'Report ID:', f"EWS-{borrower['id']}-{datetime.now().strftime('%Y%m%d')}"],
    ]
    
    b_table = Table(b_data, colWidths=[1.2*inch, 2.3*inch, 1.2*inch, 2.3*inch])
    b_table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTNAME', (2, 0), (2, -1), 'Helvetica-Bold'),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(b_table)
    
    if latest_score:
        # Stress Score Section
        story.append(Paragraph("Stress Score", section_title_style))
        
        zone_color = colors.green
        if latest_score['risk_zone'] == 'RED':
            zone_color = colors.red
        elif latest_score['risk_zone'] == 'AMBER':
            zone_color = colors.orange
            
        score_text = f"<font size=24><b>{latest_score['stress_score']:.2f} / 100</b></font>  <font color='{zone_color.hexval()}'><b>({latest_score['risk_zone']})</b></font>"
        story.append(Paragraph(score_text, ParagraphStyle('Score', parent=normal_style, alignment=1, spaceAfter=12)))
        
        # Score History
        story.append(Paragraph("Score History (Last 6 Months)", section_title_style))
        hist_data = [['Date', 'Score', 'Zone']]
        for s in scores:
            hist_data.append([s['score_date'], f"{s['stress_score']:.2f}", s['risk_zone']])
            
        hist_table = Table(hist_data, colWidths=[2*inch, 1.5*inch, 1.5*inch])
        hist_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#002147')),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
            ('TOPPADDING', (0, 0), (-1, 0), 8),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
        ]))
        story.append(hist_table)
        
        # Top 3 SHAP Factors
        story.append(Paragraph("Top Risk Factors", section_title_style))
        shap_data = [['Factor', 'Direction', 'Impact']]
        shap_factors = []
        for i in range(1, 4):
            factor = latest_score[f'shap_factor_{i}']
            val = latest_score[f'shap_value_{i}']
            if factor:
                label = SHAP_FEATURE_LABELS.get(factor, factor.replace('_', ' ').title())
                direction = "Positive" if val > 0 else "Negative"
                shap_data.append([label, direction, f"{val:.4f}"])
                shap_factors.append({'label': label, 'value': val})
                
        if len(shap_data) > 1:
            shap_table = Table(shap_data, colWidths=[3*inch, 1.5*inch, 1.5*inch])
            shap_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#002147')),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                ('ALIGN', (0, 1), (0, -1), 'LEFT'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
                ('TOPPADDING', (0, 0), (-1, 0), 8),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
            ]))
            story.append(shap_table)
            
        # Behavioral Signals
        if latest_bf:
            story.append(Paragraph("Behavioral Signals (Latest)", section_title_style))
            bf_data = [
                ['ADB Trend (3M):', f"{latest_bf['adb_3m_trend']:.2f}%" if latest_bf['adb_3m_trend'] else "N/A", 'OD Utilization:', f"{latest_bf['od_utilization_pct']:.2f}%" if latest_bf['od_utilization_pct'] else "N/A"],
                ['Salary Credit Gap:', f"{latest_bf['salary_credit_gap_days']} days" if latest_bf['salary_credit_gap_days'] else "N/A", 'Missed Payments:', str(latest_bf['min_balance_breach_count']) if latest_bf['min_balance_breach_count'] is not None else "N/A"]
            ]
            bf_table = Table(bf_data, colWidths=[1.5*inch, 2*inch, 1.5*inch, 2*inch])
            bf_table.setStyle(TableStyle([
                ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
                ('FONTNAME', (2, 0), (2, -1), 'Helvetica-Bold'),
                ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
                ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
                ('TOPPADDING', (0, 0), (-1, -1), 6),
            ]))
            story.append(bf_table)
            
        # Recommended Action
        story.append(Paragraph("Recommended Action", section_title_style))
        action_text = generate_recommended_action(latest_score['risk_zone'], shap_factors)
        
        action_style = ParagraphStyle(
            'ActionStyle',
            parent=normal_style,
            fontName='Helvetica-Bold',
            textColor=colors.black,
            backColor=colors.HexColor('#F0F0F0'),
            borderPadding=(10, 10, 10, 10),
            borderColor=colors.grey,
            borderWidth=1,
            borderRadius=5
        )
        story.append(Paragraph(action_text, action_style))

        if latest_score['scorecard_score'] is not None:
            story.append(Spacer(1, 12))
            story.append(Paragraph(
                f"Traditional scorecard (FICO-aligned): <b>{int(latest_score['scorecard_score'])}</b> / 850",
                normal_style,
            ))

    if borrower['rm_meeting_notes']:
        story.append(Paragraph("RM Field Notes", section_title_style))
        notes_style = ParagraphStyle(
            'NotesStyle',
            parent=normal_style,
            fontSize=10,
            leading=14,
            leftIndent=6,
            rightIndent=6,
        )
        story.append(Paragraph(str(borrower['rm_meeting_notes']), notes_style))

    story.append(Spacer(1, 18))
    story.append(Paragraph(
        "This report is generated from the BRAC Bank Credit Risk Intelligence pilot using synthetic "
        "behavioral features and machine-learning stress scores. It is intended for internal credit "
        "monitoring only and does not replace Bangladesh Bank regulatory filings or audited financial "
        "statements. Relationship Managers should validate all field observations before escalation. "
        "For limit changes, refer to Credit Limit Optimizer recommendations and Bangladesh Bank BRPD "
        "circulars on single-borrower exposure and NPL classification (BRPD-1 Circular Letter No. 18, May 2026). "
        "Distribution: Internal — Wholesale Credit Risk, Relationship Management, and Compliance only.",
        ParagraphStyle('Disclaimer', parent=normal_style, fontSize=8, textColor=colors.gray, leading=11),
    ))
        
    story.append(Spacer(1, 36))
    footer_style = ParagraphStyle(
        'FooterStyle',
        parent=normal_style,
        fontName='Helvetica-Oblique',
        fontSize=8,
        textColor=colors.gray,
        alignment=1
    )
    story.append(Paragraph("DISCLAIMER: This report is generated by an analytics model and requires RM judgment before any credit action. Not for external distribution. BRAC Bank PLC — Internal Use Only", footer_style))
    
    doc.build(story)
    buffer.seek(0)
    return buffer

def generate_limit_pdf(review_id: str) -> io.BytesIO:
    conn = get_db_connection()
    cursor = conn.cursor()
    
    query = """
        SELECT lr.*, b.name, b.sector, b.rm_name, b.facility_type 
        FROM limit_reviews lr
        JOIN borrowers b ON lr.borrower_id = b.id
        WHERE lr.id = ?
    """
    cursor.execute(query, (review_id,))
    review = cursor.fetchone()
    
    if not review:
        conn.close()
        return None
        
    conn.close()
    
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, rightMargin=72, leftMargin=72, topMargin=72, bottomMargin=72)
    styles = getSampleStyleSheet()
    
    # Custom Styles
    title_style = ParagraphStyle(
        'TitleStyle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=24,
        textColor=colors.HexColor('#002147'),
        alignment=1,
        spaceAfter=6
    )
    subtitle_style = ParagraphStyle(
        'SubtitleStyle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=12,
        textColor=colors.HexColor('#0055A5'),
        alignment=1,
        spaceAfter=12
    )
    report_title_style = ParagraphStyle(
        'ReportTitle',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=16,
        alignment=1,
        spaceAfter=12
    )
    meta_style = ParagraphStyle(
        'MetaStyle',
        parent=styles['Normal'],
        fontName='Helvetica-Oblique',
        fontSize=9,
        textColor=colors.gray,
        alignment=1,
        spaceAfter=24
    )
    section_title_style = ParagraphStyle(
        'SectionTitle',
        parent=styles['Heading3'],
        fontName='Helvetica-Bold',
        fontSize=14,
        textColor=colors.HexColor('#002147'),
        spaceBefore=18,
        spaceAfter=12
    )
    normal_style = styles['Normal']
    
    story = []
    
    # Header
    story.append(Paragraph("BRAC Bank PLC", title_style))
    story.append(Paragraph("Wholesale Credit Risk Intelligence Platform", subtitle_style))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#002147'), spaceBefore=0, spaceAfter=12))
    
    story.append(Paragraph("LIMIT REVIEW REPORT", report_title_style))
    story.append(Paragraph(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M')} | Review ID: {review['id']} | Classification: Internal", meta_style))
    
    # Borrower Details Table
    story.append(Paragraph("Borrower Details", section_title_style))
    
    b_data = [
        ['Borrower ID:', review['borrower_id'], 'Name:', review['name']],
        ['Sector:', review['sector'], 'RM:', review['rm_name']],
        ['Facility Type:', review['facility_type'], '', '']
    ]
    
    b_table = Table(b_data, colWidths=[1.2*inch, 2.3*inch, 1.2*inch, 2.3*inch])
    b_table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('FONTNAME', (2, 0), (2, -1), 'Helvetica-Bold'),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('TEXTCOLOR', (0, 0), (-1, -1), colors.black),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(b_table)
    
    # Review Details
    story.append(Paragraph("Review Details", section_title_style))
    
    r_data = [
        ['Review Date:', review['review_date']],
        ['Current Limit:', f"BDT {review['current_limit_bdt']:,.2f}"],
        ['Recommended Limit:', f"BDT {review['recommended_limit']:,.2f}"],
        ['Recommendation Type:', review['recommendation_type']],
        ['Confidence Score:', f"{review['confidence_score'] * 100:.1f}%"],
        ['Status:', review['status']]
    ]
    
    r_table = Table(r_data, colWidths=[2.5*inch, 4.5*inch])
    r_table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(r_table)
    
    # Rationale
    story.append(Paragraph("Rationale", section_title_style))
    
    rationale_style = ParagraphStyle(
        'RationaleStyle',
        parent=normal_style,
        borderPadding=(10, 10, 10, 10),
        borderColor=colors.grey,
        borderWidth=0.5,
        borderRadius=3,
        spaceAfter=12
    )
    story.append(Paragraph(review['rationale'], rationale_style))
    
    story.append(Spacer(1, 36))
    footer_style = ParagraphStyle(
        'FooterStyle',
        parent=normal_style,
        fontName='Helvetica-Oblique',
        fontSize=8,
        textColor=colors.gray,
        alignment=1
    )
    story.append(Paragraph("DISCLAIMER: This report is generated by an analytics model and requires RM judgment before any credit action. Not for external distribution. BRAC Bank PLC — Internal Use Only", footer_style))
    
    doc.build(story)
    buffer.seek(0)
    return buffer

def generate_watchlist_excel() -> io.BytesIO:
    conn = get_db_connection()
    cursor = conn.cursor()
    
    query = """
        WITH LatestScores AS (
            SELECT borrower_id, stress_score, risk_zone, score_date, shap_factor_1,
                   ROW_NUMBER() OVER(PARTITION BY borrower_id ORDER BY score_date DESC) as rn
            FROM stress_scores
        )
        SELECT b.id, b.name, b.sector, b.rm_name, ls.stress_score, ls.risk_zone, ls.shap_factor_1, ls.score_date
        FROM borrowers b
        JOIN LatestScores ls ON b.id = ls.borrower_id AND ls.rn = 1
        ORDER BY ls.stress_score DESC
    """
    cursor.execute(query)
    rows = cursor.fetchall()
    conn.close()
    
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Watchlist"
    
    headers = [
        "Borrower ID", "Name", "Sector", "RM", "Stress Score", 
        "Risk Zone", "Top Factor", "Recommended Action", "Score Date"
    ]
    ws.append(headers)
    
    for row in rows:
        zone = row['risk_zone']
        shap_factors = []
        if row['shap_factor_1']:
            top_factor_label = SHAP_FEATURE_LABELS.get(row['shap_factor_1'], row['shap_factor_1'].replace('_', ' ').title())
            shap_factors.append({'label': top_factor_label})
        
        action = generate_recommended_action(zone, shap_factors)
        top_factor_label_out = shap_factors[0]['label'] if shap_factors else ''
            
        ws.append([
            row['id'],
            row['name'],
            row['sector'],
            row['rm_name'],
            row['stress_score'],
            zone,
            top_factor_label_out,
            action,
            row['score_date']
        ])
        
    buffer = io.BytesIO()
    wb.save(buffer)
    buffer.seek(0)
    return buffer
