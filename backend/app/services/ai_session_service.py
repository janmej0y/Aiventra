import time
from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.agent.graph import get_complaint_graph
from app.agent.state import ComplaintAgentState
from app.core.config import get_settings
from app.models.ai_session import AISession
from app.models.attachment import Attachment
from app.models.complaint import Complaint
from app.models.duplicate_mapping import DuplicateMapping
from app.models.enums import AISessionStatus
from app.models.risk_assessment import RiskAssessment
from app.models.user import User
from app.schemas.ai_session import AISessionResult, ComplaintIntakeRequest

settings = get_settings()


class AISessionService:
    def __init__(self, db: Session):
        self.db = db
        self.graph = get_complaint_graph()

    def _known_complaints(self) -> list[dict]:
        stmt = select(Complaint).limit(500)
        rows = self.db.execute(stmt).scalars().all()
        return [
            {
                "id": str(c.id),
                "complaint_number": c.complaint_number,
                "description": c.description,
                "batch_lot_number": c.batch_lot_number,
            }
            for c in rows
        ]

    def run_standalone_intake(self, payload: ComplaintIntakeRequest) -> ComplaintAgentState:
        """Run the pipeline WITHOUT an existing complaint — used by the intake form before creation."""
        raw_text = payload.raw_text or ""
        if payload.attachment_id:
            attachment = self.db.get(Attachment, payload.attachment_id)
            if attachment is None:
                raise HTTPException(status.HTTP_404_NOT_FOUND, "Attachment not found")
            raw_text = attachment.extracted_text or raw_text

        if not raw_text.strip():
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "No text available to analyze")

        initial_state: ComplaintAgentState = {
            "raw_text": raw_text,
            "known_complaint_numbers": self._known_complaints(),
            "errors": [],
        }
        return self.graph.invoke(initial_state)

    def run_for_complaint(self, complaint_id: UUID, actor: User) -> AISession:
        complaint = self.db.get(Complaint, complaint_id)
        if complaint is None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Complaint not found")

        raw_text = complaint.description
        for attachment in complaint.attachments:
            if attachment.extracted_text:
                raw_text += "\n\n" + attachment.extracted_text

        session = AISession(
            complaint_id=complaint.id,
            triggered_by_id=actor.id,
            model_used=settings.groq_primary_model,
            status=AISessionStatus.RUNNING,
        )
        self.db.add(session)
        self.db.flush()

        started = time.perf_counter()
        try:
            initial_state: ComplaintAgentState = {
                "raw_text": raw_text,
                "known_complaint_numbers": self._known_complaints(),
                "errors": [],
            }
            result = self.graph.invoke(initial_state)
        except Exception as exc:
            session.status = AISessionStatus.FAILED
            session.error_message = str(exc)
            self.db.commit()
            raise HTTPException(status.HTTP_502_BAD_GATEWAY, f"AI pipeline failed: {exc}") from exc

        duration_ms = int((time.perf_counter() - started) * 1000)
        self._persist_result(session, complaint, result, duration_ms)
        self.db.commit()
        self.db.refresh(session)
        return session

    def _persist_result(
        self, session: AISession, complaint: Complaint, result: ComplaintAgentState, duration_ms: int
    ) -> None:
        session.status = AISessionStatus.COMPLETED
        session.duration_ms = duration_ms
        session.extracted_fields = result.get("extracted_fields", {})
        session.classification = {
            "complaint_type": result.get("complaint_type"),
            "initial_severity": result.get("initial_severity"),
            "initial_priority": result.get("initial_priority"),
            "reasoning": result.get("classification_reasoning"),
        }
        session.risk_output = {
            "patient_safety_impact": result.get("patient_safety_impact"),
            "likelihood_of_recurrence": result.get("likelihood_of_recurrence"),
            "detectability": result.get("detectability"),
            "risk_score": result.get("risk_score"),
            "severity_classification": result.get("severity_classification"),
            "confidence": result.get("risk_confidence"),
            "reasoning": result.get("risk_reasoning"),
        }
        session.root_cause_suggestion = result.get("root_cause_suggestion")
        session.capa_suggestion = {"suggestions": result.get("capa_suggestions", [])}
        session.summary = result.get("summary")
        session.recommended_next_actions = {"actions": result.get("recommended_next_actions", [])}
        session.missing_fields = {
            "is_complete": result.get("is_complete"),
            "missing": result.get("missing_fields", []),
            "notes": result.get("completeness_notes"),
        }

        risk_assessment = RiskAssessment(
            complaint_id=complaint.id,
            ai_session_id=session.id,
            patient_safety_impact=result.get("patient_safety_impact", 3),
            likelihood_of_recurrence=result.get("likelihood_of_recurrence", 3),
            detectability=result.get("detectability", 3),
            risk_score=result.get("risk_score", 27),
            severity_classification=result.get("severity_classification", "major"),
            confidence=result.get("risk_confidence", 0.5),
            reasoning=result.get("risk_reasoning", ""),
            is_ai_generated=True,
        )
        self.db.add(risk_assessment)

        for match in result.get("duplicate_matches", []):
            self.db.add(
                DuplicateMapping(
                    complaint_id=complaint.id,
                    matched_complaint_id=match["complaint_id"],
                    ai_session_id=session.id,
                    similarity_score=match["similarity_score"],
                    reasoning=match["reasoning"],
                )
            )

    def to_result_schema(self, session: AISession) -> AISessionResult:
        duplicate_matches = []
        for m in session.duplicate_matches:
            matched = self.db.get(Complaint, m.matched_complaint_id)
            duplicate_matches.append(
                {
                    "complaint_id": m.matched_complaint_id,
                    "complaint_number": matched.complaint_number if matched else "",
                    "similarity_score": m.similarity_score,
                    "reasoning": m.reasoning or "",
                }
            )
        capa_suggestions = (session.capa_suggestion or {}).get("suggestions", [])
        missing = session.missing_fields or {}

        return AISessionResult(
            id=session.id,
            complaint_id=session.complaint_id,
            model_used=session.model_used,
            status=session.status,
            extracted_fields=session.extracted_fields,
            completeness={
                "is_complete": missing.get("is_complete", True),
                "missing_fields": missing.get("missing", []),
                "notes": missing.get("notes"),
            },
            classification=session.classification,
            duplicate_matches=duplicate_matches,
            risk_assessment=session.risk_output,
            root_cause_suggestion=session.root_cause_suggestion,
            capa_suggestions=capa_suggestions,
            summary=session.summary,
            recommended_next_actions=(session.recommended_next_actions or {}).get("actions", []),
            duration_ms=session.duration_ms,
            created_at=session.created_at,
        )
