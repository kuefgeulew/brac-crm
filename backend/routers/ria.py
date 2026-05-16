from fastapi import APIRouter, Depends
from models.api_models import RIAResponse, DocumentItem
from services import ria_service
from database import get_db_dep
import json
import uuid
from datetime import datetime

router = APIRouter()


def derive_category(ref: str) -> str:
    """Map circular reference to a display category."""
    if 'Circular Letter No. 18' in ref or 'Circular No. 01/2022' in ref:
        return 'Large Loan & Single Borrower Limits'
    if 'Circular Letter No. 17' in ref or 'Circular No. 10/2024' in ref:
        return 'Penal Interest Policy'
    if 'FEPD' in ref or 'FE Circular' in ref:
        return 'Foreign Exchange & Trade Finance'
    if 'Circular No. 12' in ref or 'QR' in ref.upper():
        return 'Digital Banking & Compliance'
    if 'Basel' in ref or 'RBCA' in ref or 'Capital' in ref:
        return 'Capital Adequacy'
    return 'General Regulatory'


@router.post('/query', response_model=RIAResponse)
def ria_query(body: dict, db=Depends(get_db_dep)):
    user_input = body.get('query', '').strip()
    queried_by = body.get('user', 'risk.demo')

    if not user_input:
        return RIAResponse(
            answer="Please enter a question.",
            confidence=0.0,
            confidence_level='low',
            language='English',
        )

    result = ria_service.query(user_input)

    query_uuid = str(uuid.uuid4())
    cursor = db.execute(
        """INSERT INTO ria_queries
           (id, query_text, response_text, citation_source, citation_ref, queried_by, queried_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)""",
        (
            query_uuid,
            user_input,
            result['answer'],
            result.get('citation_source'),
            result.get('citation_ref'),
            queried_by,
            datetime.utcnow().isoformat(),
        )
    )
    db.commit()
    query_id = cursor.lastrowid

    try:
        db.execute(
            """INSERT INTO audit_log (action_type, entity_type, entity_id, performed_by, detail_json)
               VALUES ('RIA_QUERY', 'ria_query', ?, ?, ?)""",
            (str(query_id), queried_by, json.dumps({'query': user_input[:120], 'confidence': result['confidence']}))
        )
        db.commit()
    except Exception:
        pass

    return RIAResponse(
        answer=result['answer'],
        citation_source=result.get('citation_source'),
        citation_ref=result.get('citation_ref'),
        confidence=result['confidence'],
        confidence_level=result['confidence_level'],
        matched_question=result.get('matched_question'),
        qa_id=result.get('qa_id'),
        language=result.get('language', 'English'),
        latency_ms=result.get('latency_ms'),
        query_id=query_id,
    )


@router.get('/history')
def ria_history(db=Depends(get_db_dep)):
    rows = db.execute(
        """SELECT id, query_text, citation_source, queried_at
           FROM ria_queries
           ORDER BY queried_at DESC
           LIMIT 20"""
    ).fetchall()
    return [dict(r) for r in rows]


@router.get('/documents')
def ria_documents():
    """Return all 100 Q&A topics as the document library."""
    topics = ria_service.get_topics()
    result = []
    for t in topics:
        category = derive_category(t['ref'])
        title = t['question'][:80] + ('...' if len(t['question']) > 80 else '')
        item = DocumentItem(
            id=t['id'],
            title=title,
            ref=t['ref'],
            source=t['source'],
            language=t['language'],
            type=t['type'],
            category=category,
        )
        result.append(item.model_dump() if hasattr(item, 'model_dump') else item.dict())
    return result


@router.get('/topics/count')
def ria_topic_count():
    """Quick endpoint for the frontend to show topic count."""
    return {'count': len(ria_service.get_topics())}


@router.get('/qa-bank')
def get_qa_bank():
    """
    Returns all 100 Bangladesh Bank Q&A pairs.
    Used by the frontend as a static knowledge base — no ML involved.
    """
    import json
    from pathlib import Path
    qa_path = Path(__file__).parent.parent / 'data' / 'bb_circular_qa_100.json'
    with open(qa_path, encoding='utf-8') as f:
        data = json.load(f)
    return data
