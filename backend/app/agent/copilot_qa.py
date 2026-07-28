from app.agent.llm import get_primary_llm
from app.models.ai_session import AISession
from app.models.complaint import Complaint

SYSTEM_PROMPT = """You are the Aiventra AI Copilot, an assistant embedded in a pharmaceutical QMS \
complaint investigation tool. Answer the investigator's question using ONLY the complaint record \
and AI analysis context provided below. Be concise, factual, and cite which part of the record you \
drew from (e.g. "per the risk assessment", "per the extracted batch number"). If the context does \
not contain the answer, say so plainly rather than guessing.
"""


def build_context(complaint: Complaint, latest_session: AISession | None) -> str:
    parts = [
        f"Complaint {complaint.complaint_number} — {complaint.complaint_type.value}",
        f"Status: {complaint.status.value}, Severity: {complaint.severity}, Priority: {complaint.priority}",
        f"Batch/Lot: {complaint.batch_lot_number}",
        f"Description: {complaint.description}",
    ]
    if latest_session:
        if latest_session.summary:
            parts.append(f"AI Summary: {latest_session.summary}")
        if latest_session.risk_output:
            parts.append(f"Risk Assessment: {latest_session.risk_output}")
        if latest_session.root_cause_suggestion:
            parts.append(f"Root Cause Suggestion: {latest_session.root_cause_suggestion}")
        if latest_session.capa_suggestion:
            parts.append(f"CAPA Suggestions: {latest_session.capa_suggestion}")
    return "\n".join(parts)


def ask_copilot(complaint: Complaint, latest_session: AISession | None, question: str) -> str:
    context = build_context(complaint, latest_session)
    llm = get_primary_llm()
    response = llm.invoke(
        [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"CONTEXT:\n{context}\n\nQUESTION: {question}"},
        ]
    )
    return response.content if isinstance(response.content, str) else str(response.content)
