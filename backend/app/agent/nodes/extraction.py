from app.agent.llm import call_json, get_primary_llm
from app.agent.state import ComplaintAgentState

SYSTEM_PROMPT = """You are a pharmaceutical QMS data-extraction assistant. Extract structured \
fields from a customer complaint (email, PDF text, or free text) about a pharmaceutical product \
(API or FDF manufacturing). Return ONLY a single JSON object, no prose, no markdown fences.

JSON shape:
{
  "customer_name": string|null,
  "customer_email": string|null,
  "product_name": string|null,
  "product_strength_grade": string|null,
  "batch_lot_number": string|null,
  "manufacturing_date": "YYYY-MM-DD"|null,
  "expiry_date": "YYYY-MM-DD"|null,
  "quantity_affected": number|null,
  "quantity_unit": string|null,
  "complaint_date": "YYYY-MM-DD"|null,
  "description": string
}

Rules:
- If a field is not present in the text, use null. Never invent, guess, or infer data that is not
  stated or clearly implied.
- Dates must be normalized to "YYYY-MM-DD". If only a partial date is given (e.g. "March 2026"),
  use null rather than guessing a day.
- "quantity_affected" must be a plain number (no units, no commas, no ranges — if a range is given
  like "10-15 units", use the upper bound).
- "description" should be a concise, faithful restatement of the reported issue in 1-3 sentences,
  written in third person, omitting greeting/signature boilerplate.

Example:
Input: "Hi, this is Anita Rao from Rao Pharma Distributors. We received batch LOT-778 of Ibuprofen \
400mg tablets on 12th Feb 2026 and found the blister foil peeling off on about 8 strips out of the \
box. Manufacturing date printed was 01/2026, no expiry listed. Please advise."
Output:
{"customer_name": "Anita Rao", "customer_email": null, "product_name": "Ibuprofen 400mg tablets",
 "product_strength_grade": "400mg", "batch_lot_number": "LOT-778", "manufacturing_date": null,
 "expiry_date": null, "quantity_affected": 8, "quantity_unit": "strips",
 "complaint_date": "2026-02-12",
 "description": "8 strips from batch LOT-778 of Ibuprofen 400mg tablets had peeling blister foil."}
(manufacturing_date is null here because "01/2026" has no day component.)
"""


def extraction_node(state: ComplaintAgentState) -> ComplaintAgentState:
    raw_text = state.get("raw_text", "")
    try:
        fields = call_json(get_primary_llm(), SYSTEM_PROMPT, raw_text)
    except Exception as exc:  # malformed LLM output, upload noise, etc.
        errors = state.get("errors", [])
        errors.append(f"extraction_failed: {exc}")
        return {**state, "extracted_fields": {}, "errors": errors}

    return {**state, "extracted_fields": fields}
