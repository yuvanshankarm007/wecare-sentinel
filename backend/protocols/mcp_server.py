"""Anthropic Model Context Protocol (MCP) Server for WeCare Sentinel.

Exposes medical record audit, line-level citation Q&A, and conflict detection
as standard MCP tools for integration into external AI agent swarms and clinical copilots.
"""
from __future__ import annotations

import json
from typing import Any

from ..core.conflict_engine import detect_conflicts, diff_visits
from ..core.qa_agent import answer_query
from ..core.crypto_audit import generate_certificate, verify_audit_integrity
from ..schemas import DocumentExtraction, AskRequest


MCP_TOOLS = [
    {
        "name": "audit_clinical_records",
        "description": "Performs cross-document contradiction auditing across hospital visits to detect dose mismatches, buried allergies, and lethal drug interactions.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "records": {
                    "type": "array",
                    "description": "List of extracted clinical documents across patient visits",
                    "items": {"type": "object"},
                }
            },
            "required": ["records"],
        },
    },
    {
        "name": "grounded_clinical_qa",
        "description": "Answers patient or clinician questions with strict line-level citations and confidence gating. Refuses to hallucinate.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "question": {"type": "string", "description": "The medical question to evaluate"},
                "records": {"type": "array", "description": "List of patient documents"},
            },
            "required": ["question", "records"],
        },
    },
    {
        "name": "verify_audit_certificate",
        "description": "Cryptographically verifies SHA-256 Merkle integrity of patient records and conflict logs.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "certificate": {"type": "object", "description": "AuditCertificate object to verify"},
                "records": {"type": "array", "description": "Raw clinical documents"},
            },
            "required": ["certificate", "records"],
        },
    },
]


def handle_mcp_call(tool_name: str, arguments: dict[str, Any]) -> dict[str, Any]:
    """Dispatches incoming MCP tool calls."""
    if tool_name == "audit_clinical_records":
        raw_recs = arguments.get("records", [])
        extractions = [DocumentExtraction(**r) for r in raw_recs]
        conflicts = detect_conflicts(extractions)
        diff = diff_visits(extractions)
        return {
            "conflicts": [c.model_dump() for c in conflicts],
            "diff": [d.model_dump() for d in diff],
            "total_conflicts": len(conflicts),
            "critical_flags": sum(1 for c in conflicts if c.severity == "CRITICAL"),
        }

    elif tool_name == "grounded_clinical_qa":
        question = arguments.get("question", "")
        raw_recs = arguments.get("records", [])
        extractions = [DocumentExtraction(**r) for r in raw_recs]
        conflicts = detect_conflicts(extractions)
        response = answer_query(question, extractions, conflicts)
        return response.model_dump()

    elif tool_name == "verify_audit_certificate":
        cert_data = arguments.get("certificate", {})
        raw_recs = arguments.get("records", [])
        extractions = [DocumentExtraction(**r) for r in raw_recs]
        conflicts = detect_conflicts(extractions)
        from ..schemas import AuditCertificate
        cert = AuditCertificate(**cert_data)
        is_valid = verify_audit_integrity(extractions, conflicts, cert)
        return {"valid": is_valid, "certificate_id": cert.certificate_id}

    raise ValueError(f"Unknown MCP tool: {tool_name}")
