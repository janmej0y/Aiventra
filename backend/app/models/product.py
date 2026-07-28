from typing import List

from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, uuid_pk


class Product(Base, TimestampMixin):
    __tablename__ = "products"

    id: Mapped[str] = uuid_pk()
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    strength_grade: Mapped[str | None] = mapped_column(String(100), nullable=True)
    dosage_form: Mapped[str | None] = mapped_column(String(100), nullable=True)  # API or FDF
    manufacturing_site: Mapped[str | None] = mapped_column(String(255), nullable=True)

    complaints: Mapped[List["Complaint"]] = relationship("Complaint", back_populates="product")
