from app.agent.llm import call_json, get_primary_llm
from app.agent.state import ComplaintAgentState

SYSTEM_PROMPT = """You are an AI Copilot for pharmaceutical QMS complaint investigators. Given the \
full analysis of a complaint (extraction, classification, risk, root cause, CAPA, duplicates), write:
1. summary: a 2-4 sentence executive summary suitable for a QA manager scanning an inbox. Lead with
   the single most important fact (what happened + severity), then risk/recurrence context, then
   status. Do not restate every field verbatim — synthesize.
2. recommended_next_actions: 2-4 short, concrete next steps for the investigator, ordered by
   urgency. Each action should be something a human can literally go do today (e.g. "Pull batch
   manufacturing record for lot X", "Escalate to Pharmacovigilance", "Request photos from
   customer") — not a restatement of the CAPA preventive action.

If missing_fields is non-empty, the first next action must be to request that specific information
from the customer/complainant.

Return ONLY a single JSON object, no prose:
{"summary": string, "recommended_next_actions": [string, ...]}
"""


def summary_node(state: ComplaintAgentState) -> ComplaintAgentState:
    fields = state.get("extracted_fields", {}) or {}
    context = (
        f"Description: {fields.get('description') or state.get('raw_text', '')}\n"
        f"Complaint type: {state.get('complaint_type')}\n"
        f"Severity: {state.get('severity_classification')} (risk score {state.get('risk_score')})\n"
        f"Risk reasoning: {state.get('risk_reasoning', '')}\n"
        f"Root cause suggestion: {state.get('root_cause_suggestion', '')}\n"
        f"Duplicate matches: {len(state.get('duplicate_matches', []))}\n"
        f"Missing fields: {state.get('missing_fields', [])}"
    )

    try:
        result = call_json(get_primary_llm(), SYSTEM_PROMPT, context)
        summary = result.get("summary", "")
        actions = result.get("recommended_next_actions", [])
    except Exception as exc:
        errors = state.get("errors", [])
        errors.append(f"summary_failed: {exc}")
        return {
            **state,
            "summary": "AI summary generation failed. Please review the extracted fields manually.",
            "recommended_next_actions": ["Manually review complaint details."],
            "errors": errors,
        }

    return {**state, "summary": summary, "recommended_next_actions": actions}
