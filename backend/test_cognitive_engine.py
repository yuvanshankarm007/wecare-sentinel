"""Unit and integration tests for WeCare Sentinel Cognitive Clinical Engine (ToT, ReAct, CoT).
"""
import pytest
from fastapi.testclient import TestClient

from backend.api import app
from backend.core.cognitive_engine import cognitive_engine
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


def test_chain_of_thought_derivation(case1_docs):
    conflicts = detect_conflicts(case1_docs)
    cot_steps = cognitive_engine.build_chain_of_thought(
        patient_id="CASE-1-CARDIOLOGY",
        docs=case1_docs,
        conflicts=conflicts,
        query="Can I take Advil / Ibuprofen for my knee pain?"
    )

    assert len(cot_steps) == 4
    assert cot_steps[0].step_number == 1
    assert "Context" in cot_steps[0].title
    assert cot_steps[1].step_number == 2
    assert "Reconciliation" in cot_steps[1].title
    assert cot_steps[2].step_number == 3
    assert "Pharmacodynamic" in cot_steps[2].title
    assert cot_steps[3].step_number == 4
    assert "Interlock" in cot_steps[3].title

    # Verify citation grounding and confidence scores
    for step in cot_steps:
        assert step.confidence_score >= 0.90
        assert len(step.reasoning) > 20
        assert len(step.clinical_evidence) > 10


def test_react_tool_execution_loop(case1_docs):
    conflicts = detect_conflicts(case1_docs)
    react_steps = cognitive_engine.execute_react_loop(
        patient_id="CASE-1-CARDIOLOGY",
        docs=case1_docs,
        conflicts=conflicts,
        query="Can I take Advil / Ibuprofen for my knee pain?"
    )

    assert len(react_steps) >= 4
    tool_names = [s.action.tool_name for s in react_steps if s.action]
    assert "query_ehr_timeline" in tool_names
    assert "evaluate_cyp450_interaction" in tool_names
    assert "audit_allergy_profile" in tool_names
    assert "check_qnx_hardware_interlock" in tool_names

    # Check that tool execution returned meaningful observations
    cyp_step = next(s for s in react_steps if s.action and s.action.tool_name == "evaluate_cyp450_interaction")
    assert cyp_step.action.observation["interaction_severity"] == "CRITICAL"
    assert cyp_step.action.observation["relative_risk_multiplier"] > 3.0
    assert "CRITICAL" in cyp_step.reflection


def test_tree_of_thoughts_search_and_pruning(case1_docs):
    conflicts = detect_conflicts(case1_docs)
    nodes, optimal_path = cognitive_engine.execute_tree_of_thoughts(
        patient_id="CASE-1-CARDIOLOGY",
        docs=case1_docs,
        conflicts=conflicts,
        query="Can I take Advil / Ibuprofen with my current medications?"
    )

    assert len(nodes) >= 6
    assert len(optimal_path) >= 3

    # Check root node
    root = next(n for n in nodes if n.status == "ROOT")
    assert root.depth == 0
    assert root.node_id == "tot-root"

    # Verify heuristic state evaluations V(s) are bounded in [0.0, 1.0]
    for n in nodes:
        assert 0.0 <= n.evaluation_score <= 1.0

    # Verify pruned branches have explicit clinical pruning reasons
    pruned_nodes = [n for n in nodes if n.status == "PRUNED"]
    assert len(pruned_nodes) >= 3
    for p in pruned_nodes:
        assert p.pruning_reason is not None
        assert len(p.pruning_reason) > 10

    # Verify optimal path leads to Action Option B (Hardware E-Stop + Counterfactual)
    optimal_nodes = [n for n in nodes if n.status == "OPTIMAL_PATH"]
    assert len(optimal_nodes) >= 2
    leaf = next(n for n in optimal_nodes if n.depth == 2)
    assert "Counterfactual" in leaf.hypothesis_title
    assert leaf.evaluation_score >= 0.95


def test_cognitive_audit_api_endpoint(client):
    response = client.get("/api/cognitive/audit?patient_id=CASE-1-CARDIOLOGY")
    assert response.status_code == 200
    data = response.json()

    assert data["patient_id"] == "CASE-1-CARDIOLOGY"
    assert len(data["cot_steps"]) == 4
    assert len(data["react_steps"]) >= 4
    assert len(data["tot_nodes"]) >= 6
    assert len(data["optimal_tot_path_ids"]) >= 3
    assert data["qnx_interlock_armed"] is True
    assert data["provenance_hash"].startswith("COG-SHA256-")


def test_cognitive_query_post_endpoint(client):
    payload = {
        "patient_id": "CASE-1-CARDIOLOGY",
        "query": "Is it safe to take Motrin for joint pain?"
    }
    response = client.post("/api/cognitive/query", json=payload)
    assert response.status_code == 200
    data = response.json()

    assert data["patient_id"] == "CASE-1-CARDIOLOGY"
    assert "CRITICAL CONTRADICTION" in data["final_verdict"]
    assert data["confidence_level"] >= 0.95
