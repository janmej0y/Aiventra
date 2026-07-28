from datetime import datetime
from uuid import UUID

from pydantic import BaseModel

from app.models.enums import AISessionStatus, Severity
from app.schemas.complaint import ComplaintExtractedFields
from app.schemas.common import ORMModel


class ComplaintIntakeRequest(BaseModel):
    """Input to the AI intake pipeline: raw pasted text, or a reference to an uploaded attachment."""

    raw_text: str | None = None
    attachment_id: UUID | None = None


class DuplicateCandidate(BaseModel):
    complaint_id: UUID
    complaint_number: str
    similarity_score: float
    reasoning: str


class RiskAssessmentOut(BaseModel):
    patient_safety_impact: int
    likelihood_of_recurrence: int
    detectability: int
    risk_score: int
    severity_classification: Severity
    confidence: float
    reasoning: str


class CAPASuggestion(BaseModel):
    capa_type: str
    description: str
    rationale: str


class CompletenessCheck(BaseModel):
    is_complete: bool
    missing_fields: list[str]
    notes: str | None = None


class AISessionResult(ORMModel):
    """Full structured output of one LangGraph run — powers the AI Copilot panel."""

    id: UUID
    complaint_id: UUID
    model_used: str
    status: AISessionStatus
    extracted_fields: ComplaintExtractedFields | None = None
    completeness: CompletenessCheck | None = None
    classification: dict | None = None
    duplicate_matches: list[DuplicateCandidate] = []
    risk_assessment: RiskAssessmentOut | None = None
    root_cause_suggestion: str | None = None
    capa_suggestions: list[CAPASuggestion] = []
    summary: str | None = None
    recommended_next_actions: list[str] = []
    duration_ms: int | None = None
    created_at: datetime


class CopilotAskRequest(BaseModel):
    complaint_id: UUID
    question: str


class CopilotAskResponse(BaseModel):
    answer: str
    references: list[str] = []
