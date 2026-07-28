from app.agent.llm import call_json, get_primary_llm
from app.agent.state import ComplaintAgentState

VALID_TYPES = [
    "packaging_damage", "broken_bottle", "incorrect_label", "api_impurity",
    "temperature_excursion", "tablet_cracking", "seal_leakage", "contamination",
    "batch_mixup", "shipping_damage", "adverse_event", "other",
]

SYSTEM_PROMPT = f"""You are a pharmaceutical QMS triage assistant. Classify a customer complaint \
description into exactly one complaint_type from this fixed list: {VALID_TYPES}. Also assign an \
initial_severity ("critical"|"major"|"minor") and initial_priority ("urgent"|"high"|"medium"|"low") \
based on potential patient safety impact. Return ONLY a single JSON object, no prose:
{{"complaint_type": string, "initial_severity": string, "initial_priority": string, "reasoning": string}}

Severity decision rules (apply in order, stop at the first match):
1. critical/urgent — any confirmed or suspected adverse patient event, contamination (microbial or
   foreign matter), API/active-ingredient impurity or potency deviation, or a label error affecting
   dosage strength/active ingredient identity (wrong drug or wrong strength dispensed).
2. major/high — a product-integrity defect that has NOT yet reached or harmed a patient but could
   plausibly affect efficacy or safety if used (e.g. cracked/discolored tablets, seal/blister
   failure, temperature excursion during transit, batch mix-up caught before use).
3. minor/low — cosmetic or logistics-only issues with no plausible product-integrity or patient
   impact (e.g. carton dent with intact inner packaging, late delivery, shipping damage to outer
   packaging only).

When in doubt between two levels, choose the higher severity — under-triage is the worse error in
a pharma QMS. "reasoning" must name which rule above was applied.
"""


def classification_node(state: ComplaintAgentState) -> ComplaintAgentState:
    fields = state.get("extracted_fields", {}) or {}
    description = fields.get("description") or state.get("raw_text", "")

    try:
        result = call_json(get_primary_llm(), SYSTEM_PROMPT, description)
    except Exception as exc:
        errors = state.get("errors", [])
        errors.append(f"classification_failed: {exc}")
        return {
            **state,
            "complaint_type": "other",
            "initial_severity": "major",
            "initial_priority": "medium",
            "classification_reasoning": "Automatic classification failed; defaulted to Major/Medium for manual review.",
            "errors": errors,
        }

    complaint_type = result.get("complaint_type") if result.get("complaint_type") in VALID_TYPES else "other"

    return {
        **state,
        "complaint_type": complaint_type,
        "initial_severity": result.get("initial_severity", "major"),
        "initial_priority": result.get("initial_priority", "medium"),
        "classification_reasoning": result.get("reasoning", ""),
    }
