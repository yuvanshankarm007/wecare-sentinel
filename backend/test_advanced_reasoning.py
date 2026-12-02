"""Unit and integration tests for Advanced Cognitive Meta-Orchestrator (GoT, LATS/MCTS, MoT, BoT, Self-RAG).
"""
import pytest
from fastapi.testclient import TestClient

from backend.api import app
from backend.core.advanced_reasoning_orchestrator import advanced_reasoning_orchestrator
from backend.core.conflict_engine import detect_conflicts
from backend.schemas import DocumentExtraction
from backend.synthetic_data import BENCHMARK_SCENARIOS


@pytest.fixture
def client():
    return TestClient(app)


@pytest.fixture
def case1_docs():
    scenario = next(s for s in BENCHMARK_SCENARIOS if s["id"] == "CASE-1-CARDIOLOGY")
    return [DocumentExtraction(**d) for d in scenario["documents"]]


def test_got_dag_merging_and_loopback(case1_docs):
    conflicts = detect_conflicts(case1_docs)
    nodes, edges = advanced_reasoning_orchestrator.build_graph_of_thoughts(
        patient_id="CASE-1-CARDIOLOGY",
        docs=case1_docs,
        conflicts=conflicts
    )

    assert len(nodes) >= 6
    assert len(edges) >= 6

    # Verify thought aggregation node exists and merges multiple inputs
    agg_node = next(n for n in nodes if n.thought_type == "AGGREGATE")
    assert agg_node.is_merged is True
    assert len(agg_node.merged_sources) >= 3
    assert "Synergistic" in agg_node.label
    assert agg_node.confidence >= 0.95

    # Verify cyclic feedback loop edge exists
    loopback_edge = next(e for e in edges if e.is_feedback_loop is True)
    assert loopback_edge.from_node == "got-5"
    assert loopback_edge.to_node == "got-4"


def test_lats_mcts_simulation_and_ucb1(case1_docs):
    conflicts = detect_conflicts(case1_docs)
    mcts_tree, optimal_path = advanced_reasoning_orchestrator.execute_lats_mcts(
        patient_id="CASE-1-CARDIOLOGY",
        docs=case1_docs,
        conflicts=conflicts
    )

    assert len(mcts_tree) >= 5
    assert len(optimal_path) >= 2

    # Root node check
    root = next(n for n in mcts_tree if n.node_id == "mcts-root")
    assert root.visits == 64

    # Verify UCB1 values and pruning
    pruned = [n for n in mcts_tree if n.is_pruned]
    assert len(pruned) >= 2

    # Optimal path node
    optimal_leaf = next(n for n in mcts_tree if n.node_id == "mcts-a4")
    assert optimal_leaf.value_q >= 0.95
    assert optimal_leaf.visits >= 20
    assert "Rollout Simulation" in optimal_leaf.clinical_rollout_outcome
    assert "Acetaminophen" in optimal_leaf.action_description


def test_metacognitive_audit(case1_docs):
    conflicts = detect_conflicts(case1_docs)
    meta = advanced_reasoning_orchestrator.run_metacognitive_audit(
        patient_id="CASE-1-CARDIOLOGY",
        conflicts=conflicts
    )

    assert meta.anchoring_bias_risk_pct < 20.0
    assert meta.premature_closure_risk_pct < 15.0
    assert meta.epistemic_uncertainty_score < 0.10
    assert meta.cognitive_depth_allocated == "DEEP_MCTS_EXPLORATION"
    assert "mitigation" in meta.bias_mitigation_applied.lower()


def test_bot_templates(case1_docs):
    conflicts = detect_conflicts(case1_docs)
    templates = advanced_reasoning_orchestrator.retrieve_bot_templates(
        patient_id="CASE-1-CARDIOLOGY",
        conflicts=conflicts
    )

    assert len(templates) >= 3
    anticoag = next(t for t in templates if "ANTICOAG" in t.template_id)
    assert anticoag.applicability_score >= 0.95
    assert len(anticoag.instantiated_rules) >= 3


def test_self_rag_reflection_tokens(case1_docs):
    steps = advanced_reasoning_orchestrator.execute_self_rag_verification(
        patient_id="CASE-1-CARDIOLOGY",
        query="Can I take Advil / Ibuprofen with my current medications?",
        docs=case1_docs
    )

    assert len(steps) == 4
    tokens = [s.trigger_token for s in steps]
    assert "[Retrieve]" in tokens
    assert "[IsRel:High]" in tokens
    assert "[IsSup:Direct]" in tokens
    assert "[IsUse:Critical]" in tokens


def test_advanced_reasoning_api_endpoints(client):
    res_get = client.get("/api/advanced-reasoning/audit?patient_id=CASE-1-CARDIOLOGY")
    assert res_get.status_code == 200
    data = res_get.json()

    assert data["patient_id"] == "CASE-1-CARDIOLOGY"
    assert len(data["got_nodes"]) >= 6
    assert len(data["got_edges"]) >= 6
    assert len(data["mcts_tree"]) >= 5
    assert data["metacognitive_audit"]["cognitive_depth_allocated"] == "DEEP_MCTS_EXPLORATION"
    assert len(data["matched_bot_templates"]) >= 3
    assert len(data["self_rag_trace"]) == 4
    assert data["reasoning_provenance_hash"].startswith("ADV-COG-SHA256-")

    res_post = client.post("/api/advanced-reasoning/query", json={
        "patient_id": "CASE-1-CARDIOLOGY",
        "query": "Is Advil safe?"
    })
    assert res_post.status_code == 200
    post_data = res_post.json()
    assert "MULTI-CHAIN" in post_data["meta_synthesis_verdict"]


def test_advanced_reasoning_adapts_to_case2(client):
    res = client.get("/api/advanced-reasoning/audit?patient_id=CASE-2-DIABETES-ALLERGY")
    assert res.status_code == 200
    data = res.json()
    assert data["patient_id"] == "CASE-2-DIABETES-ALLERGY"
    got_text = " ".join(n["content"] + " " + n["label"] for n in data["got_nodes"])
    assert "Metformin" in got_text or "Penicillin" in got_text
    assert "Warfarin" not in got_text

