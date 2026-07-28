import email
from email.policy import default as email_default_policy
from io import BytesIO

from docx import Document
from pypdf import PdfReader


def parse_pdf(content: bytes) -> str:
    reader = PdfReader(BytesIO(content))
    return "\n".join(page.extract_text() or "" for page in reader.pages).strip()


def parse_docx(content: bytes) -> str:
    document = Document(BytesIO(content))
    return "\n".join(p.text for p in document.paragraphs).strip()


def parse_eml(content: bytes) -> str:
    msg = email.message_from_bytes(content, policy=email_default_policy)
    parts = [f"Subject: {msg.get('subject', '')}", f"From: {msg.get('from', '')}"]
    body = msg.get_body(preferencelist=("plain",))
    if body:
        parts.append(body.get_content())
    return "\n".join(parts).strip()


def parse_txt(content: bytes) -> str:
    return content.decode("utf-8", errors="ignore").strip()


def extract_text(file_name: str, content: bytes) -> str:
    """Lightweight, best-effort text extraction — production OCR/parsing not required per spec."""
    lower = file_name.lower()
    if lower.endswith(".pdf"):
        return parse_pdf(content)
    if lower.endswith(".docx"):
        return parse_docx(content)
    if lower.endswith(".eml"):
        return parse_eml(content)
    if lower.endswith((".txt", ".md")):
        return parse_txt(content)
    # Images: no OCR — caller falls back to any pasted text / caption provided by the user.
    return ""
