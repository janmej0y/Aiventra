import json
import re
from typing import Any

from langchain_groq import ChatGroq
from tenacity import retry, stop_after_attempt, wait_exponential

from app.core.config import get_settings

settings = get_settings()

_primary_llm: ChatGroq | None = None
_context_llm: ChatGroq | None = None


def get_primary_llm() -> ChatGroq:
    global _primary_llm
    if _primary_llm is None:
        _primary_llm = ChatGroq(
            api_key=settings.groq_api_key,
            model=settings.groq_primary_model,
            temperature=0.1,
        )
    return _primary_llm


def get_context_llm() -> ChatGroq:
    """Larger model for heavier reasoning steps (risk analysis, root cause, CAPA)."""
    global _context_llm
    if _context_llm is None:
        _context_llm = ChatGroq(
            api_key=settings.groq_api_key,
            model=settings.groq_context_model,
            temperature=0.2,
        )
    return _context_llm


_JSON_BLOCK_RE = re.compile(r"\{.*\}", re.DOTALL)


@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=1, max=8))
def call_json(llm: ChatGroq, system_prompt: str, user_prompt: str) -> dict[str, Any]:
    """Invoke the LLM and parse a JSON object from its response, retrying on malformed output."""
    response = llm.invoke(
        [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ]
    )
    content = response.content if isinstance(response.content, str) else str(response.content)
    match = _JSON_BLOCK_RE.search(content)
    if not match:
        raise ValueError(f"No JSON object found in LLM response: {content[:200]}")
    return json.loads(match.group(0))
