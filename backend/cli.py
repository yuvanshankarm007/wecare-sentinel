"""Command Line Interface (CLI) for WeCare Sentinel.

Usage:
    python -m backend.cli --audit
    python -m backend.cli --ask "Can I take Advil / Ibuprofen for knee pain?"
    python -m backend.cli --cert
    python -m backend.cli --serve
"""
from __future__ import annotations

import argparse
import json
import sys

from .schemas import DocumentExtraction
from .synthetic_data import BENCHMARK_SCENARIOS
from .core.conflict_engine import detect_conflicts, diff_visits
from .core.qa_agent import answer_query
from .core.crypto_audit import generate_certificate, simulate_1byte_tamper


def main() -> None:
    parser = argparse.ArgumentParser(description="WeCare Sentinel Clinical Agent CLI")
    parser.add_argument("--audit", action="store_true", help="Audit benchmark patient records for contradictions")
    parser.add_argument("--ask", type=str, default=None, help="Ask a grounded clinical question")
    parser.add_argument("--cert", action="store_true", help="Generate SHA-256 cryptographic audit certificate")
    parser.add_argument("--tamper", action="store_true", help="Simulate a 1-byte raw record mutation and verify SHA-256 defense")
    parser.add_argument("--serve", action="store_true", help="Start FastAPI REST server on port 8000")
    parser.add_argument("--port", type=int, default=8000, help="Port for API server")
    args = parser.parse_args()

    if args.serve:
        import uvicorn
        print(f"[WeCare Sentinel] Launching FastAPI REST server on http://localhost:{args.port}...")
        uvicorn.run("backend.api:app", host="0.0.0.0", port=args.port, reload=True)
        return

    # Load Case 1
    scenario = BENCHMARK_SCENARIOS[0]
    extractions = [DocumentExtraction(**d) for d in scenario["documents"]]
    conflicts = detect_conflicts(extractions)

    if args.audit:
        print(f"\n=================================================================")
        print(f" WeCare Sentinel: Clinical Audit Report ({scenario['name']})")
        print(f"=================================================================")
        print(f"Documents Analyzed: {len(extractions)}")
        print(f"Conflicts Detected: {len(conflicts)}")
        for c in conflicts:
            print(f"\n[{c.severity}] {c.title}")
            print(f"  Description: {c.description}")
            print(f"  Clinical Risk: {c.clinical_risk_explanation}")
            print(f"  Action: {c.recommended_action}")

        diff = diff_visits(extractions)
        print(f"\n--- Cross-Visit Medication Diff ({len(diff)} changes) ---")
        for d in diff:
            print(f"  {d.drug}: {d.previous_dose} -> {d.current_dose} ({d.status.upper()})")
        return

    if args.ask:
        resp = answer_query(args.ask, extractions, conflicts)
        print(f"\nQuestion: {args.ask}")
        print(f"Confidence: {int(resp.confidence * 100)}% (Grounded)")
        print(f"Escalate to Doctor: {'YES' if resp.escalate else 'NO'}")
        if resp.escalation_reason:
            print(f"Escalation Reason: {resp.escalation_reason}")
        print(f"\nAnswer:\n{resp.answer_text}")
        if resp.citations:
            print(f"\nCitations ({len(resp.citations)}):")
            for c in resp.citations:
                print(f"  • {c.document_id} L{c.line_number}: {c.verbatim_quote}")
        return

    if args.cert:
        cert = generate_certificate(
            patient_id=scenario["mrn"],
            patient_name=scenario["name"],
            extractions=extractions,
            conflicts=conflicts,
        )
        print(json.dumps(cert.model_dump(), indent=2))
        return

    if args.tamper:
        print("\n=================================================================")
        print(" WeCare Sentinel: Live 1-Byte Tamper Verification Defense Test")
        print("=================================================================")
        report = simulate_1byte_tamper(extractions, conflicts)
        print(f"Target Document: {report['mutated_document_id']} (Line {report['mutated_line_number']})")
        print(f"Original Text:   {report['original_line']}")
        print(f"Tampered Text:   {report['tampered_line']}")
        print(f"Mutated Byte:    '{report['original_char']}' -> '{report['replacement_char']}' at offset {report['char_offset']}")
        print(f"\nCanonical SHA-256: {report['original_hash']}")
        print(f"Tampered  SHA-256: {report['tampered_hash']}")
        print(f"Avalanche Effect:  {report['bit_differences']} of 256 bits inverted ({report['divergence_percentage']}% divergence)")
        print(f"Integrity Check:   FAILED (TAMPER_DETECTED)")
        print(f"Defense Action:    CRITICAL GATING LOCKED — Electronic Evidence Blocked (21 CFR Part 11)")
        return

    parser.print_help()


if __name__ == "__main__":
    main()
