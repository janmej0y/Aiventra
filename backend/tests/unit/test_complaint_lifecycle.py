import pytest
from fastapi import HTTPException

from app.models.enums import ComplaintStatus
from app.services.complaint_service import ComplaintService


def _validator():
    return ComplaintService.__dict__["_validate_transition"]


@pytest.mark.parametrize(
    "current,target",
    [
        (ComplaintStatus.DRAFT, ComplaintStatus.PENDING_TRIAGE),
        (ComplaintStatus.PENDING_TRIAGE, ComplaintStatus.UNDER_INVESTIGATION),
        (ComplaintStatus.PENDING_TRIAGE, ComplaintStatus.PENDING_INFORMATION),
        (ComplaintStatus.UNDER_INVESTIGATION, ComplaintStatus.CLOSED),
        (ComplaintStatus.UNDER_INVESTIGATION, ComplaintStatus.PENDING_CAPA),
        (ComplaintStatus.PENDING_CAPA, ComplaintStatus.CLOSED),
        (ComplaintStatus.CLOSED, ComplaintStatus.REOPENED),
        (ComplaintStatus.REOPENED, ComplaintStatus.UNDER_INVESTIGATION),
    ],
)
def test_allowed_transitions_pass(current, target):
    validator = _validator()
    validator(None, current, target)  # should not raise


@pytest.mark.parametrize(
    "current,target",
    [
        (ComplaintStatus.DRAFT, ComplaintStatus.CLOSED),
        (ComplaintStatus.CLOSED, ComplaintStatus.UNDER_INVESTIGATION),
        (ComplaintStatus.PENDING_TRIAGE, ComplaintStatus.CLOSED),
        (ComplaintStatus.DRAFT, ComplaintStatus.REOPENED),
    ],
)
def test_illegal_transitions_raise(current, target):
    validator = _validator()
    with pytest.raises(HTTPException) as exc_info:
        validator(None, current, target)
    assert exc_info.value.status_code == 400


def test_same_status_is_a_noop():
    validator = _validator()
    validator(None, ComplaintStatus.DRAFT, ComplaintStatus.DRAFT)  # should not raise
