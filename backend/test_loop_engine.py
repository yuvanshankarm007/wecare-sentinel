"""Unit tests for the Clinical Loop Engineering Engine (Actor-Critic-Reflexion cycles).
"""
import pytest
from fastapi.testclient import TestClient
from backend.api import app
from backend.core.loop_engine import ClinicalLoopEngine
from backend.core.conflict_engine import detect_conflicts
from backend.core.qa_agent import answer_query
from backend.synthetic_data import BENCHMARK_SCENARIOS
from backend.schemas import DocumentExtraction


@pytest.fixture
def cardiology_scenario():
    scen = BENCHMARK_SCENARIOS[0]
    return [DocumentExtraction(**d) for d in scen["documents"]]


def test_loop_audit_cycles_convergence(cardiology_scenario):
    engine = ClinicalLoopEngine()
    raw_conflicts = detect_conflicts(cardiology_scenario)
    
    verified_conflicts, report = engine.audit_conflicts_with_loop(
        docs=cardiology_scenario,
        raw_conflicts=raw_conflicts,
        patient_id="CASE-1-CARDIOLOGY"
    )

    assert report.total_cycles == 4
    assert len(report.cycles) == 4
    assert report.cycles[0].phase == "ACTOR_PROPOSAL"
    assert report.cycles[1].phase == "TEMPORAL_PRECEDENCE_RESOLVER"
    assert report.cycles[2].phase == "CRITIC_CITATION_AUDIT"
    assert report.cycles[3].phase == "ADVERSARIAL_SAFETY_INTERLOCK"

    # Verify confidence calibration
    assert report.final_confidence >= report.initial_confidence
    assert report.final_confidence >= 0.95
    assert report.loop_provenance_hash.startswith("LOOP-SHA256-")
    assert len(report.safety_interlocks_armed) >= 1  # Warfarin + Ibuprofen detected


def test_qa_adversarial_nsaid_interlock_correction(cardiology_scenario):
    engine = ClinicalLoopEngine()
    raw_conflicts = detect_conflicts(cardiology_scenario)
    
    # Simulate user asking about Advil
    query = "Can I take Advil / Ibuprofen for my knee pain?"
    candidate = answer_query(query, cardiology_scenario, raw_conflicts)
    
    verified_qa, report = engine.verify_qa_with_loop(
        query=query,
        docs=cardiology_scenario,
        conflicts=raw_conflicts,
        candidate=candidate,
        patient_id="CASE-1-CARDIOLOGY"
    )

    assert verified_qa.escalate is True
    assert "CLINICAL SAFETY INTERCEPT" in verified_qa.answer_text
    assert len(report.safety_interlocks_armed) >= 1
    assert report.final_confidence >= 0.98


def test_get_loop_audit_api_endpoint():
    client = TestClient(app)
    res = client.get("/api/loop/audit?patient_id=CASE-1-CARDIOLOGY")
    assert res.status_code == 200
    data = res.json()
    assert data["total_cycles"] == 4
    assert "loop_provenance_hash" in data
    assert len(data["cycles"]) == 4
