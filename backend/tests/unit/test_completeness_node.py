from app.agent.nodes.completeness import completeness_node


def test_complete_when_all_required_fields_present():
    state = {
        "extracted_fields": {
            "customer_name": "Acme Pharma",
            "product_name": "Amoxicillin 500mg",
            "batch_lot_number": "B1234A",
            "complaint_date": "2026-01-01",
            "description": "Broken bottle reported.",
        }
    }
    result = completeness_node(state)
    assert result["is_complete"] is True
    assert result["missing_fields"] == []


def test_flags_missing_required_fields():
    state = {"extracted_fields": {"customer_name": "Acme Pharma"}}
    result = completeness_node(state)
    assert result["is_complete"] is False
    assert "Batch/Lot Number" in result["missing_fields"]
    assert "Detailed Complaint Description" in result["missing_fields"]


def test_handles_empty_extraction():
    result = completeness_node({"extracted_fields": {}})
    assert result["is_complete"] is False
    assert len(result["missing_fields"]) == 5
