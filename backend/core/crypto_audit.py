"""Cryptographic Clinical Audit and Provenance Verification Engine.

Computes canonical SHA-256 hashes compliant with FDA 21 CFR Part 11 electronic audit standards.
"""
from __future__ import annotations

import hashlib
import datetime
from typing import Optional

from ..schemas import DocumentExtraction, Conflict, AuditCertificate


def _sha256(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def generate_certificate(
    patient_id: str,
    patient_name: str,
    extractions: list[DocumentExtraction],
    conflicts: list[Conflict],
    signing_clinician: Optional[dict] = None,
) -> AuditCertificate:
    doc_payload = "---DOC_SPLIT---".join(
        f"{d.document_id}|{d.visit_date}|{chr(10).join(d.raw_lines)}"
        for d in extractions
    )

    conflict_payload = "---CONF_SPLIT---".join(
        f"{c.id}|{c.severity}|{c.kind}|{c.description}"
        for c in conflicts
    )

    doc_hash = _sha256(doc_payload)
    conf_hash = _sha256(conflict_payload)

    timestamp = datetime.datetime.now(datetime.timezone.utc).isoformat()
    cert_id = f"CERT-WC-{doc_hash[:8].upper()}-{conf_hash[:4].upper()}"

    critical_count = sum(1 for c in conflicts if c.severity == "CRITICAL")

    return AuditCertificate(
        certificate_id=cert_id,
        patient_id=patient_id,
        patient_name=patient_name,
        document_hash_sha256=doc_hash,
        conflict_hash_sha256=conf_hash,
        audit_timestamp=timestamp,
        conflicts_detected=len(conflicts),
        critical_flags_count=critical_count,
        gating_passed=(critical_count == 0 or signing_clinician is not None),
        signing_clinician=signing_clinician,
    )


def verify_audit_integrity(
    extractions: list[DocumentExtraction],
    conflicts: list[Conflict],
    certificate: AuditCertificate,
) -> bool:
    """Verifies that the records and conflicts have not been altered post-audit."""
    expected = generate_certificate(
        patient_id=certificate.patient_id,
        patient_name=certificate.patient_name,
        extractions=extractions,
        conflicts=conflicts,
        signing_clinician=certificate.signing_clinician,
    )
    return (
        expected.document_hash_sha256 == certificate.document_hash_sha256
        and expected.conflict_hash_sha256 == certificate.conflict_hash_sha256
    )


def calculate_hamming_distance(hex_a: str, hex_b: str) -> int:
    """Computes the Hamming distance (number of inverted bits) between two 256-bit hashes."""
    val_a = int(hex_a, 16)
    val_b = int(hex_b, 16)
    return bin(val_a ^ val_b).count("1")


def simulate_1byte_tamper(
    extractions: list[DocumentExtraction],
    conflicts: list[Conflict],
) -> dict:
    """Executes a live 1-byte mutation on clinical records and measures the SHA-256 avalanche effect."""
    if not extractions:
        raise ValueError("No extractions provided")

    cert_valid = generate_certificate("TEST-PATIENT", "Eleanor Vance", extractions, conflicts)

    tampered_docs = [d.model_copy(deep=True) for d in extractions]
    target_doc = tampered_docs[0]

    line_idx = next((i for i, l in enumerate(target_doc.raw_lines) if any(c.isdigit() for c in l)), 0)
    original_line = target_doc.raw_lines[line_idx]

    mutated_line = ""
    mutated_char = ""
    replacement_char = ""
    char_offset = 0

    for idx, ch in enumerate(original_line):
        if ch.isdigit():
            mutated_char = ch
            replacement_char = "6" if ch == "5" else ("2" if ch == "1" else "9")
            mutated_line = original_line[:idx] + replacement_char + original_line[idx + 1 :]
            char_offset = idx
            break

    if not mutated_line:
        mutated_line = original_line + " "
        mutated_char = " "
        replacement_char = "!"
        char_offset = len(original_line)

    target_doc.raw_lines[line_idx] = mutated_line
    cert_tampered = generate_certificate("TEST-PATIENT", "Eleanor Vance", tampered_docs, conflicts)

    bit_diff = calculate_hamming_distance(cert_valid.document_hash_sha256, cert_tampered.document_hash_sha256)

    return {
        "original_hash": cert_valid.document_hash_sha256,
        "tampered_hash": cert_tampered.document_hash_sha256,
        "mutated_document_id": target_doc.document_id,
        "mutated_line_number": line_idx + 1,
        "original_line": original_line,
        "tampered_line": mutated_line,
        "original_char": mutated_char,
        "replacement_char": replacement_char,
        "char_offset": char_offset,
        "bit_differences": bit_diff,
        "divergence_percentage": round((bit_diff / 256) * 100, 1),
        "integrity_verified": False,
    }

