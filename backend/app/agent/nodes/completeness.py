from app.agent.state import ComplaintAgentState

REQUIRED_FIELDS = [
    "customer_name",
    "product_name",
    "batch_lot_number",
    "complaint_date",
    "description",
]

FIELD_LABELS = {
    "customer_name": "Customer Name",
    "product_name": "Product Name",
    "batch_lot_number": "Batch/Lot Number",
    "complaint_date": "Complaint Date",
    "description": "Detailed Complaint Description",
}


def completeness_node(state: ComplaintAgentState) -> ComplaintAgentState:
    """Deterministic completeness check against the mandatory intake form fields."""
    fields = state.get("extracted_fields", {}) or {}
    missing = [FIELD_LABELS[f] for f in REQUIRED_FIELDS if not fields.get(f)]

    is_complete = len(missing) == 0
    notes = (
        "All mandatory fields were extracted."
        if is_complete
        else f"{len(missing)} mandatory field(s) could not be extracted from the source document."
    )

    return {
        **state,
        "is_complete": is_complete,
        "missing_fields": missing,
        "completeness_notes": notes,
    }
