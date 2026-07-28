from app.agent.llm import call_json, get_context_llm
from app.agent.state import ComplaintAgentState

SYSTEM_PROMPT = """You are a pharmaceutical QMS CAPA (Corrective and Preventive Action) advisor. \
Given a complaint, its classification, and a suggested root cause, propose exactly one CORRECTIVE \
action (addresses this specific occurrence — the affected batch/units/customer) and exactly one \
PREVENTIVE action (addresses the systemic root cause so it does not recur in future batches). \
Each action must name a concrete owner/department where possible (e.g. "Packaging Engineering", \
"Warehouse QA", "Supplier Quality") and be specific enough to act on directly — avoid generic \
phrasing like "investigate further" or "improve quality controls" with no detail on how.

Return ONLY a single JSON object, no prose:
{"corrective": {"description": string, "rationale": string},
 "preventive": {"description": string, "rationale": string}}
"""


def capa_recommendation_node(state: ComplaintAgentState) -> ComplaintAgentState:
    fields = state.get("extracted_fields", {}) or {}
    context = (
        f"Complaint type: {state.get('complaint_type')}\n"
        f"Description: {fields.get('description') or state.get('raw_text', '')}\n"
        f"Suggested root cause: {state.get('root_cause_suggestion', '')}"
    )

    try:
        result = call_json(get_context_llm(), SYSTEM_PROMPT, context)
        corrective = result.get("corrective", {})
        preventive = result.get("preventive", {})
        suggestions = [
            {
                "capa_type": "corrective",
                "description": corrective.get("description", ""),
                "rationale": corrective.get("rationale", ""),
            },
            {
                "capa_type": "preventive",
                "description": preventive.get("description", ""),
                "rationale": preventive.get("rationale", ""),
            },
        ]
    except Exception as exc:
        errors = state.get("errors", [])
        errors.append(f"capa_recommendation_failed: {exc}")
        return {**state, "capa_suggestions": [], "errors": errors}

    return {**state, "capa_suggestions": suggestions}
