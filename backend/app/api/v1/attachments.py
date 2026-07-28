import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.config import get_settings
from app.db.session import get_db
from app.models.attachment import Attachment
from app.models.enums import AttachmentType
from app.models.user import User
from app.schemas.attachment import AttachmentOut
from app.services.document_parser import extract_text

router = APIRouter(prefix="/attachments", tags=["attachments"])
settings = get_settings()

EXTENSION_TYPE_MAP = {
    ".pdf": AttachmentType.PDF,
    ".docx": AttachmentType.DOCX,
    ".txt": AttachmentType.TXT,
    ".eml": AttachmentType.EML,
    ".png": AttachmentType.IMAGE,
    ".jpg": AttachmentType.IMAGE,
    ".jpeg": AttachmentType.IMAGE,
}


@router.post("/upload", response_model=AttachmentOut, status_code=201)
async def upload_attachment(
    file: UploadFile,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    suffix = Path(file.filename or "").suffix.lower()
    file_type = EXTENSION_TYPE_MAP.get(suffix)
    if file_type is None:
        raise HTTPException(
            status.HTTP_400_BAD_REQUEST,
            f"Unsupported file type '{suffix}'. Supported: PDF, DOCX, TXT, EML, PNG, JPG.",
        )

    content = await file.read()
    max_bytes = settings.max_upload_size_mb * 1024 * 1024
    if len(content) > max_bytes:
        raise HTTPException(
            status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            f"File exceeds the {settings.max_upload_size_mb}MB limit",
        )

    upload_dir = Path(settings.upload_dir)
    upload_dir.mkdir(parents=True, exist_ok=True)
    stored_name = f"{uuid.uuid4()}{suffix}"
    storage_path = upload_dir / stored_name
    storage_path.write_bytes(content)

    extracted_text = extract_text(file.filename or "", content)

    attachment = Attachment(
        complaint_id=None,
        file_name=file.filename or stored_name,
        file_type=file_type,
        file_size_bytes=len(content),
        storage_path=str(storage_path),
        extracted_text=extracted_text or None,
    )
    db.add(attachment)
    db.commit()
    db.refresh(attachment)
    return attachment
