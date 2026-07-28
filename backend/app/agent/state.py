from typing import Any, TypedDict


class DuplicateCandidateDict(TypedDict):
    complaint_id: str
    complaint_number: str
    similarity_score: float
    reasoning: str


class ComplaintAgentState(TypedDict, total=False):
    # Input
    raw_text: str
    known_complaint_numbers: list[dict[str, str]]  # [{id, complaint_number, description, batch_lot_number}]

    # Extraction
    extracted_fields: dict[str, Any]

    # Validation
    validation_errors: list[str]

    # Completeness
    is_complete: bool
    missing_fields: list[str]
    completeness_notes: str

    # Classification
    complaint_type: str
    initial_severity: str
    initial_priority: str
    classification_reasoning: str

    # Duplicate detection
    duplicate_matches: list[DuplicateCandidateDict]

    # Risk analysis
    patient_safety_impact: int
    likelihood_of_recurrence: int
    detectability: int
    risk_score: int
    severity_classification: str
    risk_confidence: float
    risk_reasoning: str

    # Root cause
    root_cause_suggestion: str

    # CAPA
    capa_suggestions: list[dict[str, str]]

    # Summary
    summary: str
    recommended_next_actions: list[str]

    # Bookkeeping
    errors: list[str]
    model_used: str
