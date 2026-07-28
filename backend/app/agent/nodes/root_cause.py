from app.agent.llm import call_json, get_context_llm
from app.agent.state import ComplaintAgentState

SYSTEM_PROMPT = """You are a pharmaceutical QMS investigator. Given a complaint description and its \
classification, suggest the SINGLE most probable root cause category using standard RCA thinking \
(5-Why / Fishbone categories: Man, Machine, Material, Method, Measurement, Environment). Be specific \
to pharmaceutical manufacturing (e.g. "seal press pressure out of calibration", "raw material \
supplier deviation", "cold-chain logistics failure during transit") — never answer with a vague \
phrase like "manufacturing defect" or "quality issue" alone. This is a SUGGESTION for the \
investigator to verify — not a final determination, so phrase it as a hypothesis to check against \
batch records, not a confirmed fact.

Return ONLY a single JSON object, no prose:
{"root_cause_suggestion": string}
"""


def root_cause_node(state: ComplaintAgentState) -> ComplaintAgentState:
    fields = state.get("extracted_fields", {}) or {}
    context = (
        f"Complaint type: {state.get('complaint_type')}\n"
        f"Description: {fields.get('description') or state.get('raw_text', '')}\n"
        f"Risk reasoning: {state.get('risk_reasoning', '')}"
    )

    try:
        result = call_json(get_context_llm(), SYSTEM_PROMPT, context)
        suggestion = result.get("root_cause_suggestion", "Unable to determine — requires manual investigation.")
    except Exception as exc:
        errors = state.get("errors", [])
        errors.append(f"root_cause_failed: {exc}")
        return {
            **state,
            "root_cause_suggestion": "Unable to determine — requires manual investigation.",
            "errors": errors,
        }

    return {**state, "root_cause_suggestion": suggestion}
