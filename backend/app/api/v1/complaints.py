import math
from uuid import UUID

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.db.session import get_db
from app.models.enums import ComplaintStatus
from app.models.user import User
from app.schemas.capa import CAPACreate, CAPAOut
from app.schemas.comment import CommentCreate, CommentOut
from app.schemas.common import Page
from app.schemas.complaint import ComplaintCreate, ComplaintListItem, ComplaintOut, ComplaintUpdate
from app.schemas.history import ComplaintHistoryOut
from app.services.complaint_service import ComplaintService

router = APIRouter(prefix="/complaints", tags=["complaints"])


@router.get("", response_model=Page[ComplaintListItem])
def list_complaints(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    status: ComplaintStatus | None = None,
    search: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    service = ComplaintService(db)
    items, total = service.list(page=page, page_size=page_size, status=status, search=search)
    enriched = []
    for c in items:
        enriched.append(
            ComplaintListItem(
                id=c.id,
                complaint_number=c.complaint_number,
                customer_name=c.customer.name if c.customer else None,
                product_name=c.product.name if c.product else None,
                complaint_type=c.complaint_type,
                severity=c.severity,
                priority=c.priority,
                status=c.status,
                complaint_date=c.complaint_date,
                created_at=c.created_at,
            )
        )
    return Page(
        items=enriched,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=max(1, math.ceil(total / page_size)),
    )


@router.post("", response_model=ComplaintOut, status_code=201)
def create_complaint(
    payload: ComplaintCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return ComplaintService(db).create(payload, current_user)


@router.get("/{complaint_id}", response_model=ComplaintOut)
def get_complaint(
    complaint_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    return ComplaintService(db).get_or_404(complaint_id)


@router.patch("/{complaint_id}", response_model=ComplaintOut)
def update_complaint(
    complaint_id: UUID,
    payload: ComplaintUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return ComplaintService(db).update(complaint_id, payload, current_user)


@router.delete("/{complaint_id}", status_code=204)
def delete_complaint(
    complaint_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    ComplaintService(db).delete(complaint_id)


@router.get("/{complaint_id}/history", response_model=list[ComplaintHistoryOut])
def get_history(
    complaint_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    complaint = ComplaintService(db).get_or_404(complaint_id)
    return complaint.history


@router.get("/{complaint_id}/comments", response_model=list[CommentOut])
def list_comments(
    complaint_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    complaint = ComplaintService(db).get_or_404(complaint_id)
    return complaint.comments


@router.post("/{complaint_id}/comments", response_model=CommentOut, status_code=201)
def add_comment(
    complaint_id: UUID,
    payload: CommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    from app.models.comment import Comment

    ComplaintService(db).get_or_404(complaint_id)
    comment = Comment(
        complaint_id=complaint_id,
        author_id=current_user.id,
        body=payload.body,
        is_internal=payload.is_internal,
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)
    return comment


@router.get("/{complaint_id}/capas", response_model=list[CAPAOut])
def list_capas(
    complaint_id: UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    complaint = ComplaintService(db).get_or_404(complaint_id)
    return complaint.capas


@router.post("/{complaint_id}/capas", response_model=CAPAOut, status_code=201)
def add_capa(
    complaint_id: UUID,
    payload: CAPACreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    from app.models.capa import CAPA

    ComplaintService(db).get_or_404(complaint_id)
    capa = CAPA(complaint_id=complaint_id, **payload.model_dump())
    db.add(capa)
    db.commit()
    db.refresh(capa)
    return capa
