from datetime import date

from app.agent.state import ComplaintAgentState


def validation_node(state: ComplaintAgentState) -> ComplaintAgentState:
    """Deterministic sanity checks on extracted fields — no LLM call needed here."""
    fields = state.get("extracted_fields", {}) or {}
    errors: list[str] = []

    mfg = fields.get("manufacturing_date")
    exp = fields.get("expiry_date")
    if mfg and exp:
        try:
            if date.fromisoformat(exp) <= date.fromisoformat(mfg):
                errors.append("expiry_date must be after manufacturing_date")
        except ValueError:
            errors.append("manufacturing_date or expiry_date is not a valid date")

    qty = fields.get("quantity_affected")
    if qty is not None and isinstance(qty, (int, float)) and qty < 0:
        errors.append("quantity_affected cannot be negative")

    return {**state, "validation_errors": errors}
