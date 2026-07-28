from app.agent.llm import call_json, get_context_llm
from app.agent.state import ComplaintAgentState

SYSTEM_PROMPT = """You are a pharmaceutical QMS risk assessment expert performing an FMEA-style \
scoring of a customer complaint. Score three dimensions on a 1-5 integer scale (5 = worst):
- patient_safety_impact: potential harm to a patient if this issue is real and unaddressed.
  1 = no plausible harm (e.g. cosmetic carton damage), 3 = possible but unconfirmed harm,
  5 = confirmed or highly plausible serious harm (contamination, wrong drug/strength, adverse event).
- likelihood_of_recurrence: how likely this is a systemic/batch-wide issue vs. an isolated unit.
  1 = clearly isolated to one unit, 3 = unclear, 5 = evidence of a batch/process-wide pattern
  (e.g. duplicate matches found, multiple units affected).
- detectability: 5 = would NOT be caught by existing controls before reaching the patient (hard to
  detect), 1 = trivially caught by routine inspection.

Do not compute risk_score yourself — it will be computed deterministically from your three scores.
Provide a confidence (0.0-1.0) reflecting how much information was available to make this judgment
(low confidence if key facts like quantity affected or duplicate history are missing), and a
concise reasoning paragraph explaining the three scores in terms a QA manager would find useful.

Return ONLY a single JSON object, no prose:
{"patient_safety_impact": int, "likelihood_of_recurrence": int, "detectability": int,
 "confidence": float, "reasoning": string}
"""

_MIN_DIM, _MAX_DIM = 1, 5


def _clamp_dim(value: object, default: int = 3) -> int:
    try:
        n = int(value)  # type: ignore[arg-type]
    except (TypeError, ValueError):
        return default
    return max(_MIN_DIM, min(_MAX_DIM, n))


def _classify_severity(risk_score: int, patient_safety_impact: int) -> str:
    if risk_score >= 60 or patient_safety_impact >= 4:
        return "critical"
    if risk_score >= 20:
        return "major"
    return "minor"


def risk_analysis_node(state: ComplaintAgentState) -> ComplaintAgentState:
    fields = state.get("extracted_fields", {}) or {}
    context = (
        f"Complaint type: {state.get('complaint_type')}\n"
        f"Description: {fields.get('description') or state.get('raw_text', '')}\n"
        f"Duplicate matches found: {len(state.get('duplicate_matches', []))}\n"
        f"Quantity affected: {fields.get('quantity_affected')} {fields.get('quantity_unit') or ''}"
    )

    try:
        result = call_json(get_context_llm(), SYSTEM_PROMPT, context)
    except Exception as exc:
        errors = state.get("errors", [])
        errors.append(f"risk_analysis_failed: {exc}")
        return {
            **state,
            "patient_safety_impact": 3,
            "likelihood_of_recurrence": 3,
            "detectability": 3,
            "risk_score": 27,
            "severity_classification": "major",
            "risk_confidence": 0.3,
            "risk_reasoning": "Automatic risk scoring failed; defaulted to Major pending manual review.",
            "errors": errors,
        }

    patient_safety_impact = _clamp_dim(result.get("patient_safety_impact"))
    likelihood_of_recurrence = _clamp_dim(result.get("likelihood_of_recurrence"))
    detectability = _clamp_dim(result.get("detectability"))
    risk_score = patient_safety_impact * likelihood_of_recurrence * detectability

    try:
        confidence = float(result.get("confidence", 0.5))
    except (TypeError, ValueError):
        confidence = 0.5
    confidence = max(0.0, min(1.0, confidence))

    return {
        **state,
        "patient_safety_impact": patient_safety_impact,
        "likelihood_of_recurrence": likelihood_of_recurrence,
        "detectability": detectability,
        "risk_score": risk_score,
        "severity_classification": _classify_severity(risk_score, patient_safety_impact),
        "risk_confidence": confidence,
        "risk_reasoning": result.get("reasoning", ""),
    }
