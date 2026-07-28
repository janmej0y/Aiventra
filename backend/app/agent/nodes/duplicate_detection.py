from difflib import SequenceMatcher

from app.agent.state import ComplaintAgentState

SIMILARITY_THRESHOLD = 0.45


def _similarity(a: str, b: str) -> float:
    return SequenceMatcher(None, a.lower().strip(), b.lower().strip()).ratio()


def duplicate_detection_node(state: ComplaintAgentState) -> ComplaintAgentState:
    """Lightweight, deterministic similarity scoring against known complaints — no LLM call.

    Matches on batch/lot number (strong signal) blended with description text similarity.
    Production-grade semantic search (embeddings) is out of scope per assignment; this
    demonstrates the workflow with an inexpensive, explainable heuristic.
    """
    fields = state.get("extracted_fields", {}) or {}
    batch = (fields.get("batch_lot_number") or "").strip().lower()
    description = fields.get("description") or state.get("raw_text", "")

    candidates = state.get("known_complaint_numbers", []) or []
    matches = []

    for c in candidates:
        text_sim = _similarity(description, c.get("description", ""))
        batch_match = bool(batch) and batch == (c.get("batch_lot_number") or "").strip().lower()
        score = 0.5 * text_sim + (0.5 if batch_match else 0.0)

        if score >= SIMILARITY_THRESHOLD:
            reasoning_parts = []
            if batch_match:
                reasoning_parts.append(f"same batch/lot number ({c.get('batch_lot_number')})")
            if text_sim > 0.3:
                reasoning_parts.append(f"description similarity {text_sim:.0%}")
            matches.append(
                {
                    "complaint_id": c["id"],
                    "complaint_number": c["complaint_number"],
                    "similarity_score": round(score, 2),
                    "reasoning": "Matched on " + " and ".join(reasoning_parts) if reasoning_parts else "Similar description",
                }
            )

    matches.sort(key=lambda m: m["similarity_score"], reverse=True)
    return {**state, "duplicate_matches": matches[:5]}
