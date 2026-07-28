from unittest.mock import patch

from app.agent.nodes.risk_analysis import risk_analysis_node


def test_risk_analysis_uses_llm_result():
    fake_result = {
        "patient_safety_impact": 5,
        "likelihood_of_recurrence": 4,
        "detectability": 4,
        "risk_score": 80,
        "severity_classification": "critical",
        "confidence": 0.9,
        "reasoning": "High patient safety impact due to contamination.",
    }
    state = {"extracted_fields": {"description": "Contamination found."}, "complaint_type": "contamination"}
    with patch("app.agent.nodes.risk_analysis.get_context_llm", return_value=object()), patch(
        "app.agent.nodes.risk_analysis.call_json", return_value=fake_result
    ):
        result = risk_analysis_node(state)

    assert result["risk_score"] == 80
    assert result["severity_classification"] == "critical"


def test_risk_analysis_falls_back_on_failure():
    state = {"extracted_fields": {"description": "issue"}, "complaint_type": "other"}
    with patch("app.agent.nodes.risk_analysis.get_context_llm", return_value=object()), patch(
        "app.agent.nodes.risk_analysis.call_json", side_effect=Exception("groq down")
    ):
        result = risk_analysis_node(state)

    assert result["severity_classification"] == "major"
    assert result["risk_confidence"] == 0.3
    assert "risk_analysis_failed" in result["errors"][0]
