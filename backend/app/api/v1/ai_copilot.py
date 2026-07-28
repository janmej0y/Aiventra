from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.agent.copilot_qa import ask_copilot
from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.ai_session import AISession
from app.models.user import User
from app.schemas.ai_session import AISessionResult, ComplaintIntakeRequest, CopilotAskRequest, CopilotAskResponse
from app.schemas.complaint import ComplaintExtractedFields
from app.services.ai_session_service import AISessionService
from app.services.complaint_service import ComplaintService

router = APIRouter(prefix="/ai", tags=["ai-copilot"])


@router.post("/intake/analyze")
def analyze_intake(
    payload: ComplaintIntakeRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Standalone analysis run BEFORE a complaint exists — powers the intake form autofill."""
    result = AISessionService(db).run_standalone_intake(payload)
    return {
        "extracted_fields": ComplaintExtractedFields(**(result.get("extracted_fields") or {})),
        "completeness": {
            "is_complete": result.get("is_complete", True),
            "missing_fields": result.get("missing_fields", []),
            "notes": result.get("completeness_notes"),
        },
        "classification": {
            "complaint_type": result.get("complaint_type"),
            "initial_severity": result.get("initial_severity"),
            "initial_priority": result.get("initial_priority"),
            "reasoning": result.get("classification_reasoning"),
        },
        "duplicate_matches": result.get("duplicate_matches", []),
        "risk_assessment": {
            "patient_safety_impact": result.get("patient_safety_impact"),
            "likelihood_of_recurrence": result.get("likelihood_of_recurrence"),
            "detectability": result.get("detectability"),
            "risk_score": result.get("risk_score"),
            "severity_classification": result.get("severity_classification"),
            "confidence": result.get("risk_confidence"),
            "reasoning": result.get("risk_reasoning"),
        },
        "root_cause_suggestion": result.get("root_cause_suggestion"),
        "capa_suggestions": result.get("capa_suggestions", []),
        "summary": result.get("summary"),
        "recommended_next_actions": result.get("recommended_next_actions", []),
    }


@router.post("/complaints/{complaint_id}/analyze", response_model=AISessionResult)
def analyze_complaint(
    complaint_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Re-run (or run) the full LangGraph pipeline against an existing, persisted complaint."""
    service = AISessionService(db)
    session = service.run_for_complaint(complaint_id, current_user)
    return service.to_result_schema(session)


@router.get("/complaints/{complaint_id}/sessions", response_model=list[AISessionResult])
def list_sessions(
    complaint_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    service = AISessionService(db)
    stmt = (
        select(AISession)
        .where(AISession.complaint_id == complaint_id)
        .order_by(AISession.created_at.desc())
    )
    sessions = db.execute(stmt).scalars().all()
    return [service.to_result_schema(s) for s in sessions]


@router.post("/ask", response_model=CopilotAskResponse)
def ask(
    payload: CopilotAskRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Conversational Q&A grounded in a specific complaint's record and latest AI analysis."""
    complaint = ComplaintService(db).get_or_404(payload.complaint_id)

    stmt = (
        select(AISession)
        .where(AISession.complaint_id == payload.complaint_id)
        .order_by(AISession.created_at.desc())
        .limit(1)
    )
    latest_session = db.execute(stmt).scalars().first()

    answer = ask_copilot(complaint, latest_session, payload.question)
    return CopilotAskResponse(answer=answer, references=[complaint.complaint_number])
