"""Integration tests against a real Postgres instance.

Run `docker compose up -d postgres` from the repo root before running these
(pytest -m integration), or they will fail to connect.
"""
from datetime import date

import pytest

from app.models.complaint import Complaint
from app.models.enums import ComplaintSource, ComplaintStatus, ComplaintType
from app.repositories.complaint_repository import ComplaintRepository

pytestmark = pytest.mark.integration


def _make_complaint(number: str, **overrides) -> Complaint:
    defaults = dict(
        complaint_number=number,
        source=ComplaintSource.MANUAL,
        complaint_type=ComplaintType.OTHER,
        complaint_date=date.today(),
        description="Test complaint description.",
        status=ComplaintStatus.DRAFT,
    )
    defaults.update(overrides)
    return Complaint(**defaults)


def test_create_and_get_complaint(db_session):
    repo = ComplaintRepository(db_session)
    complaint = _make_complaint("CMP-TEST-00001")
    repo.create(complaint)
    db_session.commit()

    fetched = repo.get(complaint.id)
    assert fetched is not None
    assert fetched.complaint_number == "CMP-TEST-00001"


def test_list_filters_by_status(db_session):
    repo = ComplaintRepository(db_session)
    repo.create(_make_complaint("CMP-TEST-00002", status=ComplaintStatus.DRAFT))
    repo.create(_make_complaint("CMP-TEST-00003", status=ComplaintStatus.CLOSED))
    db_session.commit()

    items, total = repo.list(status=ComplaintStatus.CLOSED)
    assert total >= 1
    assert all(c.status == ComplaintStatus.CLOSED for c in items)


def test_search_matches_description(db_session):
    repo = ComplaintRepository(db_session)
    repo.create(_make_complaint("CMP-TEST-00004", description="Unique searchable phrase xyz123"))
    db_session.commit()

    items, total = repo.list(search="xyz123")
    assert total == 1
    assert items[0].complaint_number == "CMP-TEST-00004"
