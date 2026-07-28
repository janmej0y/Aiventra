from unittest.mock import patch

from app.agent.nodes.classification import classification_node


def test_classification_uses_llm_result():
    fake_result = {
        "complaint_type": "contamination",
        "initial_severity": "critical",
        "initial_priority": "urgent",
        "reasoning": "Foreign particulate matter observed.",
    }
    state = {"extracted_fields": {"description": "Dark specks found in suspension."}}
    with patch("app.agent.nodes.classification.get_primary_llm", return_value=object()), patch(
        "app.agent.nodes.classification.call_json", return_value=fake_result
    ):
        result = classification_node(state)

    assert result["complaint_type"] == "contamination"
    assert result["initial_severity"] == "critical"
    assert result["initial_priority"] == "urgent"


def test_classification_rejects_invalid_type_from_llm():
    fake_result = {
        "complaint_type": "not_a_real_type",
        "initial_severity": "major",
        "initial_priority": "medium",
        "reasoning": "Edge case.",
    }
    state = {"extracted_fields": {"description": "Some issue."}}
    with patch("app.agent.nodes.classification.get_primary_llm", return_value=object()), patch(
        "app.agent.nodes.classification.call_json", return_value=fake_result
    ):
        result = classification_node(state)

    assert result["complaint_type"] == "other"


def test_classification_falls_back_gracefully_on_llm_failure():
    state = {"extracted_fields": {"description": "Some issue."}}
    with patch("app.agent.nodes.classification.get_primary_llm", return_value=object()), patch(
        "app.agent.nodes.classification.call_json", side_effect=ValueError("bad json")
    ):
        result = classification_node(state)

    assert result["complaint_type"] == "other"
    assert result["initial_severity"] == "major"
    assert "classification_failed" in result["errors"][0]
