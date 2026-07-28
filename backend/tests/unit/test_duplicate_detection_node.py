from app.agent.nodes.duplicate_detection import duplicate_detection_node


def test_matches_on_identical_batch_number():
    state = {
        "extracted_fields": {"batch_lot_number": "B1234A", "description": "Bottle cracked in transit."},
        "known_complaint_numbers": [
            {
                "id": "c1",
                "complaint_number": "CMP-2026-00001",
                "description": "Completely unrelated issue text.",
                "batch_lot_number": "B1234A",
            }
        ],
    }
    result = duplicate_detection_node(state)
    assert len(result["duplicate_matches"]) == 1
    assert result["duplicate_matches"][0]["complaint_id"] == "c1"
    assert "batch" in result["duplicate_matches"][0]["reasoning"].lower()


def test_no_match_below_threshold():
    state = {
        "extracted_fields": {"batch_lot_number": "B9999Z", "description": "Totally different problem here."},
        "known_complaint_numbers": [
            {
                "id": "c1",
                "complaint_number": "CMP-2026-00001",
                "description": "Nothing at all alike.",
                "batch_lot_number": "B1111A",
            }
        ],
    }
    result = duplicate_detection_node(state)
    assert result["duplicate_matches"] == []


def test_matches_on_similar_description_without_batch():
    description = "Tablets arrived cracked and chipped in the bottle, roughly 15 percent affected."
    state = {
        "extracted_fields": {"batch_lot_number": "", "description": description},
        "known_complaint_numbers": [
            {
                "id": "c1",
                "complaint_number": "CMP-2026-00002",
                "description": description,
                "batch_lot_number": "B2222B",
            }
        ],
    }
    result = duplicate_detection_node(state)
    assert len(result["duplicate_matches"]) == 1


def test_handles_no_known_complaints():
    state = {"extracted_fields": {"description": "Some issue"}, "known_complaint_numbers": []}
    result = duplicate_detection_node(state)
    assert result["duplicate_matches"] == []


def test_results_capped_and_sorted_descending():
    known = [
        {"id": f"c{i}", "complaint_number": f"CMP-{i}", "description": "cracked tablet bottle issue", "batch_lot_number": "BX"}
        for i in range(10)
    ]
    state = {
        "extracted_fields": {"batch_lot_number": "BX", "description": "cracked tablet bottle issue"},
        "known_complaint_numbers": known,
    }
    result = duplicate_detection_node(state)
    assert len(result["duplicate_matches"]) <= 5
    scores = [m["similarity_score"] for m in result["duplicate_matches"]]
    assert scores == sorted(scores, reverse=True)
