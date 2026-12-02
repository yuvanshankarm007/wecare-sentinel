"""Persistent SQLite Database Engine for WeCare Sentinel.

Stores extracted patient records, clinical documents, detected conflicts,
Q&A query histories, and tamper-evident audit certificates.
"""
from __future__ import annotations

import json
import os
import sqlite3
import datetime
from pathlib import Path
from typing import Any, Optional

from .schemas import DocumentExtraction, Conflict, QAResponse, AuditCertificate, ConflictSourceLine, QACitation
from .synthetic_data import BENCHMARK_SCENARIOS

DB_DIR = Path(__file__).resolve().parent.parent / "data"
DB_DIR.mkdir(parents=True, exist_ok=True)
DB_PATH = DB_DIR / "wecare_sentinel.db"


def get_db_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Initializes tables and seeds initial benchmark patients if empty."""
    with get_db_connection() as conn:
        cursor = conn.cursor()

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS patients (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                age INTEGER,
                gender TEXT,
                mrn TEXT UNIQUE,
                diagnosis_summary TEXT,
                key_hazards_summary TEXT,
                created_at TEXT
            )
        """)

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS documents (
                document_id TEXT PRIMARY KEY,
                patient_id TEXT NOT NULL,
                document_type TEXT,
                visit_date TEXT,
                facility TEXT,
                clinician TEXT,
                raw_lines_json TEXT,
                medications_json TEXT,
                allergies_json TEXT,
                diagnoses_json TEXT,
                unclear_lines_json TEXT,
                vitals_json TEXT,
                file_name TEXT,
                file_hash TEXT,
                created_at TEXT,
                FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
            )
        """)

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS conflicts (
                id TEXT PRIMARY KEY,
                patient_id TEXT NOT NULL,
                kind TEXT,
                severity TEXT,
                title TEXT,
                description TEXT,
                source_doc_a TEXT,
                source_doc_b TEXT,
                source_lines_json TEXT,
                clinical_risk_explanation TEXT,
                recommended_action TEXT,
                resolved INTEGER DEFAULT 0,
                FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
            )
        """)

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS qa_history (
                id TEXT PRIMARY KEY,
                patient_id TEXT NOT NULL,
                question TEXT NOT NULL,
                answer_text TEXT NOT NULL,
                confidence REAL,
                escalate INTEGER,
                escalation_reason TEXT,
                citations_json TEXT,
                clinician_status TEXT,
                timestamp TEXT,
                FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE
            )
        """)

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS audit_certificates (
                certificate_id TEXT PRIMARY KEY,
                patient_id TEXT NOT NULL,
                patient_name TEXT,
                document_hash_sha256 TEXT,
                conflict_hash_sha256 TEXT,
                audit_timestamp TEXT,
                conflicts_detected INTEGER,
                critical_flags_count INTEGER,
                gating_passed INTEGER,
                signing_clinician_json TEXT
            )
        """)

        conn.commit()

        # Seed initial benchmark scenarios if patients table is empty
        cursor.execute("SELECT COUNT(*) FROM patients")
        count = cursor.fetchone()[0]
        if count == 0:
            seed_initial_benchmarks(conn)


def seed_initial_benchmarks(conn: sqlite3.Connection) -> None:
    """Pre-populates the 3 clinical benchmark scenarios into SQLite."""
    now = datetime.datetime.now(datetime.timezone.utc).isoformat()
    cursor = conn.cursor()

    for s in BENCHMARK_SCENARIOS:
        cursor.execute("""
            INSERT OR REPLACE INTO patients (id, name, age, gender, mrn, diagnosis_summary, key_hazards_summary, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            s["id"],
            s["name"],
            s["age"],
            s["gender"],
            s["mrn"],
            s.get("diagnosis_summary", ""),
            s.get("key_hazards_summary", ""),
            now
        ))

        for d in s["documents"]:
            cursor.execute("""
                INSERT OR REPLACE INTO documents (
                    document_id, patient_id, document_type, visit_date, facility, clinician,
                    raw_lines_json, medications_json, allergies_json, diagnoses_json,
                    unclear_lines_json, vitals_json, file_name, file_hash, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                d["document_id"],
                s["id"],
                d.get("document_type", "Clinical Summary"),
                d.get("visit_date", "2026-11-27"),
                d.get("facility", "Hospital"),
                d.get("clinician", "Physician"),
                json.dumps(d.get("raw_lines", [])),
                json.dumps(d.get("medications", [])),
                json.dumps(d.get("allergies", [])),
                json.dumps(d.get("diagnoses", [])),
                json.dumps(d.get("unclear_lines", [])),
                json.dumps(d.get("vitals", {})),
                f"{d['document_id']}.txt",
                "SEED_HASH",
                now
            ))

    conn.commit()


# ---------------------------------------------------------------------------
# Database Queries & Mutation Helpers
# ---------------------------------------------------------------------------

def get_all_patients() -> list[dict[str, Any]]:
    with get_db_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM patients ORDER BY created_at ASC")
        patients = [dict(r) for r in cursor.fetchall()]

        # Attach documents to each patient
        for p in patients:
            cursor.execute("SELECT * FROM documents WHERE patient_id = ?", (p["id"],))
            p["documents"] = [document_row_to_dict(r) for r in cursor.fetchall()]

        return patients


def get_patient(patient_id_or_mrn: str) -> Optional[dict[str, Any]]:
    with get_db_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM patients WHERE id = ? OR mrn = ?", (patient_id_or_mrn, patient_id_or_mrn))
        row = cursor.fetchone()
        if not row:
            return None
        patient = dict(row)
        cursor.execute("SELECT * FROM documents WHERE patient_id = ?", (patient["id"],))
        patient["documents"] = [document_row_to_dict(r) for r in cursor.fetchall()]
        return patient


def save_patient(patient: dict[str, Any]) -> str:
    now = datetime.datetime.now(datetime.timezone.utc).isoformat()
    pid = patient.get("id") or f"PAT-{int(datetime.datetime.now().timestamp())}"
    mrn = patient.get("mrn") or f"MRN-{int(datetime.datetime.now().timestamp())}"

    with get_db_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT OR REPLACE INTO patients (id, name, age, gender, mrn, diagnosis_summary, key_hazards_summary, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            pid,
            patient.get("name", "Unknown Patient"),
            patient.get("age", 50),
            patient.get("gender", "Unknown"),
            mrn,
            patient.get("diagnosis_summary", "Extracted Clinical Record"),
            patient.get("key_hazards_summary", "Audit pending"),
            now
        ))
        conn.commit()
    return pid


def save_document(doc: DocumentExtraction, patient_id: str, file_name: str = "", file_hash: str = "") -> None:
    now = datetime.datetime.now(datetime.timezone.utc).isoformat()
    with get_db_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT OR REPLACE INTO documents (
                document_id, patient_id, document_type, visit_date, facility, clinician,
                raw_lines_json, medications_json, allergies_json, diagnoses_json,
                unclear_lines_json, vitals_json, file_name, file_hash, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            doc.document_id,
            patient_id,
            doc.document_type,
            doc.visit_date,
            doc.facility,
            doc.clinician,
            json.dumps(doc.raw_lines),
            json.dumps([m.model_dump() for m in doc.medications]),
            json.dumps([a.model_dump() for a in doc.allergies]),
            json.dumps(doc.diagnoses),
            json.dumps(doc.unclear_lines),
            json.dumps(doc.vitals),
            file_name or f"{doc.document_id}.txt",
            file_hash or "SHA256_EXTRACTED",
            now
        ))
        conn.commit()


def get_patient_documents(patient_id_or_mrn: str) -> list[DocumentExtraction]:
    with get_db_connection() as conn:
        cursor = conn.cursor()
        # Find canonical patient_id first
        cursor.execute("SELECT id FROM patients WHERE id = ? OR mrn = ?", (patient_id_or_mrn, patient_id_or_mrn))
        prow = cursor.fetchone()
        if not prow:
            return []
        canonical_id = prow["id"]

        cursor.execute("SELECT * FROM documents WHERE patient_id = ?", (canonical_id,))
        rows = cursor.fetchall()
        return [document_row_to_extraction(r) for r in rows]


def save_conflicts(patient_id: str, conflicts: list[Conflict]) -> None:
    with get_db_connection() as conn:
        cursor = conn.cursor()
        # Clear existing conflicts for this patient before replacing
        cursor.execute("DELETE FROM conflicts WHERE patient_id = ?", (patient_id,))
        for c in conflicts:
            cursor.execute("""
                INSERT INTO conflicts (
                    id, patient_id, kind, severity, title, description,
                    source_doc_a, source_doc_b, source_lines_json,
                    clinical_risk_explanation, recommended_action, resolved
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                c.id,
                patient_id,
                c.kind,
                c.severity,
                c.title,
                c.description,
                c.source_doc_a,
                c.source_doc_b,
                json.dumps([s.model_dump() for s in c.source_lines]),
                c.clinical_risk_explanation,
                c.recommended_action,
                1 if c.resolved else 0
            ))
        conn.commit()


def get_conflicts_from_db(patient_id_or_mrn: str) -> list[Conflict]:
    with get_db_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT id FROM patients WHERE id = ? OR mrn = ?", (patient_id_or_mrn, patient_id_or_mrn))
        prow = cursor.fetchone()
        if not prow:
            return []
        canonical_id = prow["id"]

        cursor.execute("SELECT * FROM conflicts WHERE patient_id = ?", (canonical_id,))
        rows = cursor.fetchall()
        results = []
        for r in rows:
            source_lines = [ConflictSourceLine(**item) for item in json.loads(r["source_lines_json"] or "[]")]
            results.append(Conflict(
                id=r["id"],
                kind=r["kind"],
                severity=r["severity"],
                title=r["title"],
                description=r["description"],
                source_doc_a=r["source_doc_a"],
                source_doc_b=r["source_doc_b"],
                source_lines=source_lines,
                clinical_risk_explanation=r["clinical_risk_explanation"],
                recommended_action=r["recommended_action"],
                resolved=bool(r["resolved"])
            ))
        return results


def save_qa_record(patient_id: str, qa: QAResponse) -> None:
    with get_db_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT OR REPLACE INTO qa_history (
                id, patient_id, question, answer_text, confidence,
                escalate, escalation_reason, citations_json, clinician_status, timestamp
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            qa.id,
            patient_id,
            qa.question,
            qa.answer_text,
            qa.confidence,
            1 if qa.escalate else 0,
            qa.escalation_reason,
            json.dumps([c.model_dump() for c in qa.citations]),
            qa.clinician_status,
            qa.timestamp
        ))
        conn.commit()


def get_qa_history(patient_id_or_mrn: str) -> list[dict[str, Any]]:
    with get_db_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT id FROM patients WHERE id = ? OR mrn = ?", (patient_id_or_mrn, patient_id_or_mrn))
        prow = cursor.fetchone()
        if not prow:
            return []
        canonical_id = prow["id"]

        cursor.execute("SELECT * FROM qa_history WHERE patient_id = ? ORDER BY timestamp DESC", (canonical_id,))
        rows = cursor.fetchall()
        results = []
        for r in rows:
            results.append({
                "id": r["id"],
                "question": r["question"],
                "answer_text": r["answer_text"],
                "confidence": r["confidence"],
                "escalate": bool(r["escalate"]),
                "escalation_reason": r["escalation_reason"],
                "citations": json.loads(r["citations_json"] or "[]"),
                "clinician_status": r["clinician_status"],
                "timestamp": r["timestamp"],
            })
        return results


def save_audit_certificate(cert: AuditCertificate) -> None:
    with get_db_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT OR REPLACE INTO audit_certificates (
                certificate_id, patient_id, patient_name, document_hash_sha256,
                conflict_hash_sha256, audit_timestamp, conflicts_detected,
                critical_flags_count, gating_passed, signing_clinician_json
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            cert.certificate_id,
            cert.patient_id,
            cert.patient_name,
            cert.document_hash_sha256,
            cert.conflict_hash_sha256,
            cert.audit_timestamp,
            cert.conflicts_detected,
            cert.critical_flags_count,
            1 if cert.gating_passed else 0,
            json.dumps(cert.signing_clinician) if cert.signing_clinician else None
        ))
        conn.commit()


def document_row_to_dict(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "document_id": row["document_id"],
        "document_type": row["document_type"],
        "visit_date": row["visit_date"],
        "facility": row["facility"],
        "clinician": row["clinician"],
        "raw_lines": json.loads(row["raw_lines_json"] or "[]"),
        "medications": json.loads(row["medications_json"] or "[]"),
        "allergies": json.loads(row["allergies_json"] or "[]"),
        "diagnoses": json.loads(row["diagnoses_json"] or "[]"),
        "unclear_lines": json.loads(row["unclear_lines_json"] or "[]"),
        "vitals": json.loads(row["vitals_json"] or "{}"),
    }


def document_row_to_extraction(row: sqlite3.Row) -> DocumentExtraction:
    d = document_row_to_dict(row)
    return DocumentExtraction(**d)
