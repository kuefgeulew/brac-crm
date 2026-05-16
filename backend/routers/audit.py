from fastapi import APIRouter, Query
from typing import List, Optional
from pydantic import BaseModel
from database import get_db
import json

router = APIRouter()

class AuditLogItem(BaseModel):
    id: int
    action_type: str
    entity_type: Optional[str] = None
    entity_id: Optional[str] = None
    performed_by: Optional[str] = None
    detail_json: Optional[str] = None
    performed_at: str

@router.get("/log", response_model=List[AuditLogItem])
def get_audit_log(
    action_type: Optional[str] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100)
):
    with get_db() as db:
        query = "SELECT * FROM audit_log WHERE 1=1"
        params = []
        
        if action_type:
            query += " AND action_type = ?"
            params.append(action_type)
            
        query += " ORDER BY performed_at DESC LIMIT ? OFFSET ?"
        params.extend([limit, (page - 1) * limit])
        
        cursor = db.execute(query, params)
        rows = cursor.fetchall()
        
        logs = []
        for row in rows:
            logs.append(AuditLogItem(
                id=row['id'],
                action_type=row['action_type'],
                entity_type=row['entity_type'],
                entity_id=row['entity_id'],
                performed_by=row['performed_by'],
                detail_json=row['detail_json'],
                performed_at=row['performed_at']
            ))
            
        return logs