"""Google Agent2Agent (A2A) Protocol Cards for WeCare Sentinel.

Defines the roles, capabilities, and communication boundaries for multi-agent collaboration.
"""
from __future__ import annotations

A2A_AGENT_CARDS = [
    {
        "agent_id": "urn:wecare:agent:extractor",
        "name": "Clinical Document Extractor Agent",
        "version": "2.0.0",
        "description": "Extracts medications, dosages, frequencies, and allergies from unstructured hospital discharge summaries with verbatim line bindings.",
        "capabilities": [
            "medical_ner",
            "regex_fallback",
            "dosage_normalization_mg",
            "unclear_shorthand_detection",
        ],
        "input_mime_type": "text/plain",
        "output_schema": "DocumentExtraction",
    },
    {
        "agent_id": "urn:wecare:agent:auditor",
        "name": "Cross-Document Contradiction Auditor",
        "version": "2.0.0",
        "description": "Performs cross-visit reconciliation to detect dosage drift, buried allergies, and lethal drug-drug interactions.",
        "capabilities": [
            "atc_ontology_resolution",
            "cross_visit_dose_mismatch",
            "buried_allergy_detection",
            "bleeding_risk_evaluation",
        ],
        "input_schema": "List[DocumentExtraction]",
        "output_schema": "List[Conflict]",
    },
    {
        "agent_id": "urn:wecare:agent:qa_guardian",
        "name": "Confidence-Gated Citation Q&A Guardian",
        "version": "2.0.0",
        "description": "Evaluates patient inquiries against ground-truth records, generates line-level citation chips, and enforces zero-hallucination confidence gating.",
        "capabilities": [
            "line_level_grounding",
            "confidence_threshold_gating",
            "adverse_advice_interception",
            "pre_draft_clinical_reply",
        ],
        "input_schema": "AskRequest",
        "output_schema": "QAResponse",
    },
    {
        "agent_id": "urn:wecare:agent:triage_arbiter",
        "name": "Clinician Triage & Escalation Arbiter",
        "version": "2.0.0",
        "description": "Manages attending physician review queue, facilitates human-in-the-loop approval, and issues W3C WebCrypto SHA-256 audit certificates.",
        "capabilities": [
            "doctor_queue_management",
            "sha256_merkle_hashing",
            "fda_cfr11_audit_trail",
        ],
        "input_schema": "ApproveDraftRequest",
        "output_schema": "AuditCertificate",
    },
]
