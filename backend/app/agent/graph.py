from langgraph.graph import END, StateGraph

from app.agent.nodes.capa_recommendation import capa_recommendation_node
from app.agent.nodes.classification import classification_node
from app.agent.nodes.completeness import completeness_node
from app.agent.nodes.duplicate_detection import duplicate_detection_node
from app.agent.nodes.extraction import extraction_node
from app.agent.nodes.risk_analysis import risk_analysis_node
from app.agent.nodes.root_cause import root_cause_node
from app.agent.nodes.summary import summary_node
from app.agent.nodes.validation import validation_node
from app.agent.state import ComplaintAgentState


def build_complaint_graph():
    graph = StateGraph(ComplaintAgentState)

    graph.add_node("extraction", extraction_node)
    graph.add_node("validation", validation_node)
    graph.add_node("completeness", completeness_node)
    graph.add_node("classification", classification_node)
    graph.add_node("duplicate_detection", duplicate_detection_node)
    graph.add_node("risk_analysis", risk_analysis_node)
    graph.add_node("root_cause", root_cause_node)
    graph.add_node("capa_recommendation", capa_recommendation_node)
    graph.add_node("summarization", summary_node)

    graph.set_entry_point("extraction")
    graph.add_edge("extraction", "validation")
    graph.add_edge("validation", "completeness")
    graph.add_edge("completeness", "classification")
    graph.add_edge("classification", "duplicate_detection")
    graph.add_edge("duplicate_detection", "risk_analysis")
    graph.add_edge("risk_analysis", "root_cause")
    graph.add_edge("root_cause", "capa_recommendation")
    graph.add_edge("capa_recommendation", "summarization")
    graph.add_edge("summarization", END)

    return graph.compile()


_compiled_graph = None


def get_complaint_graph():
    global _compiled_graph
    if _compiled_graph is None:
        _compiled_graph = build_complaint_graph()
    return _compiled_graph
