from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.complaint import Complaint
from app.models.complaint_history import ComplaintHistory
from app.models.customer import Customer
from app.models.enums import ComplaintStatus
from app.models.product import Product
from app.models.user import User
from app.repositories.complaint_repository import ComplaintRepository
from app.schemas.complaint import ComplaintCreate, ComplaintUpdate

# Valid forward transitions in the complaint lifecycle state machine.
ALLOWED_TRANSITIONS: dict[ComplaintStatus, set[ComplaintStatus]] = {
    ComplaintStatus.DRAFT: {ComplaintStatus.PENDING_TRIAGE},
    ComplaintStatus.PENDING_TRIAGE: {
        ComplaintStatus.PENDING_INFORMATION,
        ComplaintStatus.UNDER_INVESTIGATION,
    },
    ComplaintStatus.PENDING_INFORMATION: {ComplaintStatus.PENDING_TRIAGE},
    ComplaintStatus.UNDER_INVESTIGATION: {ComplaintStatus.PENDING_CAPA, ComplaintStatus.CLOSED},
    ComplaintStatus.PENDING_CAPA: {ComplaintStatus.CLOSED},
    ComplaintStatus.CLOSED: {ComplaintStatus.REOPENED},
    ComplaintStatus.REOPENED: {ComplaintStatus.UNDER_INVESTIGATION},
}


class ComplaintService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = ComplaintRepository(db)

    def get_or_404(self, complaint_id: UUID) -> Complaint:
        complaint = self.repo.get(complaint_id)
        if complaint is None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Complaint not found")
        return complaint

    def list(self, **kwargs):
        return self.repo.list(**kwargs)

    def create(self, payload: ComplaintCreate, actor: User) -> Complaint:
        customer = None
        if payload.customer_name:
            customer = Customer(name=payload.customer_name, email=payload.customer_email)
            self.db.add(customer)
            self.db.flush()

        product = None
        if payload.product_name:
            product = Product(
                name=payload.product_name, strength_grade=payload.product_strength_grade
            )
            self.db.add(product)
            self.db.flush()

        complaint = Complaint(
            complaint_number=self.repo.next_complaint_number(),
            source=payload.source,
            customer_id=customer.id if customer else None,
            product_id=product.id if product else None,
            batch_lot_number=payload.batch_lot_number,
            manufacturing_date=payload.manufacturing_date,
            expiry_date=payload.expiry_date,
            quantity_affected=payload.quantity_affected,
            quantity_unit=payload.quantity_unit,
            complaint_type=payload.complaint_type,
            complaint_date=payload.complaint_date,
            description=payload.description,
            severity=payload.severity,
            priority=payload.priority,
            status=ComplaintStatus.DRAFT,
        )
        self.repo.create(complaint)
        self._log_history(complaint.id, actor.id, "created", None, None, None)

        if payload.attachment_ids:
            from app.models.attachment import Attachment

            self.db.query(Attachment).filter(Attachment.id.in_(payload.attachment_ids)).update(
                {"complaint_id": complaint.id}, synchronize_session=False
            )

        self.db.commit()
        self.db.refresh(complaint)
        return complaint

    def update(self, complaint_id: UUID, payload: ComplaintUpdate, actor: User) -> Complaint:
        complaint = self.get_or_404(complaint_id)
        updates = payload.model_dump(exclude_unset=True)

        if "status" in updates and updates["status"] is not None:
            self._validate_transition(complaint.status, updates["status"])

        for field, new_value in updates.items():
            old_value = getattr(complaint, field)
            if old_value != new_value:
                self._log_history(
                    complaint.id, actor.id, "field_updated", field, str(old_value), str(new_value)
                )
                setattr(complaint, field, new_value)

        if updates.get("status") == ComplaintStatus.CLOSED:
            from datetime import datetime, timezone

            complaint.closed_at = datetime.now(timezone.utc)

        self.db.commit()
        self.db.refresh(complaint)
        return complaint

    def delete(self, complaint_id: UUID) -> None:
        complaint = self.get_or_404(complaint_id)
        self.repo.delete(complaint)
        self.db.commit()

    def _validate_transition(self, current: ComplaintStatus, target: ComplaintStatus) -> None:
        if target == current:
            return
        allowed = ALLOWED_TRANSITIONS.get(current, set())
        if target not in allowed:
            raise HTTPException(
                status.HTTP_400_BAD_REQUEST,
                f"Cannot transition complaint from '{current.value}' to '{target.value}'",
            )

    def _log_history(
        self,
        complaint_id: UUID,
        actor_id: UUID | None,
        event_type: str,
        field_name: str | None,
        old_value: str | None,
        new_value: str | None,
    ) -> None:
        self.db.add(
            ComplaintHistory(
                complaint_id=complaint_id,
                actor_id=actor_id,
                event_type=event_type,
                field_name=field_name,
                old_value=old_value,
                new_value=new_value,
            )
        )
