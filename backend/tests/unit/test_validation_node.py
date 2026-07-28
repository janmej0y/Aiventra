from app.agent.nodes.validation import validation_node


def test_validation_passes_when_dates_are_consistent():
    state = {
        "extracted_fields": {
            "manufacturing_date": "2024-01-01",
            "expiry_date": "2026-01-01",
            "quantity_affected": 10,
        }
    }
    result = validation_node(state)
    assert result["validation_errors"] == []


def test_validation_flags_expiry_before_manufacturing():
    state = {
        "extracted_fields": {
            "manufacturing_date": "2026-01-01",
            "expiry_date": "2024-01-01",
        }
    }
    result = validation_node(state)
    assert any("expiry_date" in e for e in result["validation_errors"])


def test_validation_flags_negative_quantity():
    state = {"extracted_fields": {"quantity_affected": -5}}
    result = validation_node(state)
    assert any("quantity_affected" in e for e in result["validation_errors"])


def test_validation_handles_missing_fields_gracefully():
    state = {"extracted_fields": {}}
    result = validation_node(state)
    assert result["validation_errors"] == []


def test_validation_handles_malformed_dates():
    state = {
        "extracted_fields": {
            "manufacturing_date": "not-a-date",
            "expiry_date": "2026-01-01",
        }
    }
    result = validation_node(state)
    assert len(result["validation_errors"]) == 1
