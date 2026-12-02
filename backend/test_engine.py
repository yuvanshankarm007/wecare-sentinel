"""Comprehensive 10-Point Technical Verification Suite for WeCare Sentinel.

Run:
    python -m pytest backend/test_engine.py -v
"""
import pytest
from backend.schemas import DocumentExtraction, Medication, Allergy, Conflict
from backend.core.ontology import resolve_drug, parse_dose_mg
from backend.core.conflict_engine import detect_conflicts, diff_visits
from backend.core.qa_agent import answer_query
from backend.core.crypto_audit import (
    generate_certificate,
    verify_audit_integrity,
    simulate_1byte_tamper,
    calculate_hamming_distance,
)
from backend.core.escalation import enqueue, load_queue, approve_item
from backend.protocols.mcp_server import handle_mcp_call
from backend.protocols.a2a_cards import A2A_AGENT_CARDS
from backend.synthetic_data import BENCHMARK_SCENARIOS


def test_01_trade_brand_name_resolution():
    """Verify colloquial consumer trade names resolve to standardized pharmacologic classes."""
    advil = resolve_drug("advil")
    assert advil is not None
    assert advil.generic_name == "ibuprofen"
    assert advil.drug_class == "NSAID"

    coumadin = resolve_drug("coumadin")
    assert coumadin is not None
    assert coumadin.drug_class == "ANTICOAGULANT"

    glucophage = resolve_drug("glucophage")
    assert glucophage is not None
    assert glucophage.generic_name == "metformin"


def test_02_dose_parsing_and_unit_normalization():
    """Verify dosage strings normalize accurately into milligrams."""
    assert parse_dose_mg("500 mg") == 500.0
    assert parse_dose_mg("1 g") == 1000.0
    assert parse_dose_mg("250 mcg") == 0.25
    assert parse_dose_mg("invalid") is None


def test_03_critical_bleeding_contraindication_interception():
    """Verify Warfarin + Ibuprofen triggers an immediate CRITICAL bleeding conflict."""
    scenario = BENCHMARK_SCENARIOS[0]
    extractions = [DocumentExtraction(**d) for d in scenario["documents"]]
    conflicts = detect_conflicts(extractions)

    bleeding = next((c for c in conflicts if c.id == "CONF-INTERACTION-BLEEDING"), None)
    assert bleeding is not None
    assert bleeding.severity == "CRITICAL"
    assert "WARFARIN" in bleeding.title
    assert "IBUPROFEN" in bleeding.title
    assert len(bleeding.source_lines) == 2


def test_04_buried_allergy_omission_detection():
    """Verify an allergy documented in an earlier visit but omitted later is flagged."""
    scenario = BENCHMARK_SCENARIOS[1]  # Marcus Thorne (Penicillin Anaphylaxis)
    extractions = [DocumentExtraction(**d) for d in scenario["documents"]]
    conflicts = detect_conflicts(extractions)

    allergy_conf = next((c for c in conflicts if c.kind == "buried_allergy"), None)
    assert allergy_conf is not None
    assert allergy_conf.severity == "CRITICAL"
    assert "PENICILLIN" in allergy_conf.title


def test_05_cross_visit_dose_mismatch_detection():
    """Verify unexplained dosage jumps across visits trigger a HIGH discrepancy flag."""
    scenario = BENCHMARK_SCENARIOS[1]  # Metformin 500mg vs 1000mg
    extractions = [DocumentExtraction(**d) for d in scenario["documents"]]
    conflicts = detect_conflicts(extractions)

    dose_conf = next((c for c in conflicts if c.kind == "dose_mismatch"), None)
    assert dose_conf is not None
    assert dose_conf.severity == "HIGH"
    assert "METFORMIN" in dose_conf.title


def test_06_citation_grounded_qa_with_bleeding_interception():
    """Verify asking about Advil intercepts the query, quotes line 7, and forces doctor escalation."""
    scenario = BENCHMARK_SCENARIOS[0]
    extractions = [DocumentExtraction(**d) for d in scenario["documents"]]
    conflicts = detect_conflicts(extractions)

    resp = answer_query("Can I take Advil for knee pain?", extractions, conflicts)
    assert resp.escalate is True
    assert "DO NOT TAKE IBUPROFEN" in resp.answer_text
    assert len(resp.citations) >= 1
    assert resp.citations[0].document_id == "DOC-2026-10-14-CARDIO"
    assert resp.citations[0].line_number == 7


def test_07_confidence_gating_and_hallucination_refusal():
    """Verify ungrounded out-of-scope questions are refused rather than hallucinated."""
    scenario = BENCHMARK_SCENARIOS[0]
    extractions = [DocumentExtraction(**d) for d in scenario["documents"]]
    conflicts = detect_conflicts(extractions)

    resp = answer_query("What was my lung CT scan result in 2021?", extractions, conflicts)
    assert resp.confidence < 0.30
    assert resp.escalate is True
    assert "could not locate clear, grounded clinical documentation" in resp.answer_text


def test_08_sha256_cryptographic_audit_and_tamper_detection():
    """Verify SHA-256 certificate generation and tamper detection."""
    scenario = BENCHMARK_SCENARIOS[0]
    extractions = [DocumentExtraction(**d) for d in scenario["documents"]]
    conflicts = detect_conflicts(extractions)

    cert = generate_certificate(
        patient_id=scenario["mrn"],
        patient_name=scenario["name"],
        extractions=extractions,
        conflicts=conflicts,
    )

    assert cert.certificate_id.startswith("CERT-WC-")
    assert len(cert.document_hash_sha256) == 64
    assert len(cert.conflict_hash_sha256) == 64

    # Verification passes on unaltered records
    assert verify_audit_integrity(extractions, conflicts, cert) is True

    # Tamper simulation: Altering a single character in the raw record
    tampered_extractions = [d.model_copy(deep=True) for d in extractions]
    tampered_extractions[0].raw_lines[0] = "ALTERED TAMPERED HEADER"
    assert verify_audit_integrity(tampered_extractions, conflicts, cert) is False


def test_09_mcp_protocol_tool_dispatch():
    """Verify Anthropic Model Context Protocol (MCP) tool dispatch."""
    scenario = BENCHMARK_SCENARIOS[0]
    payload = {
        "tool_name": "audit_clinical_records",
        "arguments": {"records": scenario["documents"]},
    }
    result = handle_mcp_call(payload["tool_name"], payload["arguments"])
    assert "conflicts" in result
    assert result["total_conflicts"] >= 1
    assert result["critical_flags"] >= 1


def test_10_a2a_agent_cards_conformance():
    """Verify Google Agent2Agent (A2A) protocol declarations."""
    assert len(A2A_AGENT_CARDS) == 4
    agent_ids = [a["agent_id"] for a in A2A_AGENT_CARDS]
    assert "urn:wecare:agent:extractor" in agent_ids
    assert "urn:wecare:agent:auditor" in agent_ids
    assert "urn:wecare:agent:qa_guardian" in agent_ids
    assert "urn:wecare:agent:triage_arbiter" in agent_ids


def test_11_avalanche_effect_and_hamming_distance():
    """Verify 1-byte mutation flips roughly half of the 256 hash bits (avalanche effect)."""
    scenario = BENCHMARK_SCENARIOS[0]
    extractions = [DocumentExtraction(**d) for d in scenario["documents"]]
    conflicts = detect_conflicts(extractions)
    report = simulate_1byte_tamper(extractions, conflicts)
    assert report["integrity_verified"] is False
    assert report["bit_differences"] > 80  # Significant divergence from single byte
    assert 30.0 < report["divergence_percentage"] < 70.0


def test_12_qnx_microkernel_interlock_bridge():
    """Verify QNX 8.0 real-time interlock tripping, pulse watchdog, and reset."""
    from backend.protocols.qnx_bridge import qnx_bridge

    # Initial state
    t1 = qnx_bridge.get_telemetry()
    assert t1.device_path == "/dev/infusion_pump"
    assert t1.kernel_jitter_us < 20.0  # Real-time bounded jitter (<20 us)

    # Trip interlock
    t2 = qnx_bridge.trip_interlock("Warfarin + Ibuprofen fatal contradiction")
    assert t2.status == "HARD_LOCKED_CONTRADICTION"
    assert t2.flow_rate_ml_hr == 0.0
    assert t2.safety_interlock_tripped is True
    assert t2.trip_latency_us is not None
    assert t2.trip_latency_us < 30.0  # Microsecond cutoff

    # Physician override reset
    t3 = qnx_bridge.reset_interlock("Dr. Sarah Lin, MD", "AUTH-9921")
    assert t3.status == "DISPENSING"
    assert t3.flow_rate_ml_hr == 15.0
    assert t3.safety_interlock_tripped is False

    # Simulate network sever / watchdog timeout
    t4 = qnx_bridge.sever_heartbeat(duration_seconds=1.0)
    assert t4.status == "FAILSAFE_TIMEOUT"
    assert t4.flow_rate_ml_hr == 0.0
    assert t4.heartbeat_active is False


