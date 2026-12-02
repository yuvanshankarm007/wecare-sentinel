"""Multi-Format Clinical Ingestion & Zip Archive Extractor Engine.

Extracts text and structured medical data from:
- .zip (batch archives of multiple patient files)
- .pdf (discharge summaries, lab records)
- .docx (clinical notes, referral letters)
- .txt / .md (raw EHR text)
- .json / .csv (structured records)

Extracts clinical entities, detects patient metadata, saves everything to
persistent SQLite database, and runs real-time contradiction detection.
"""
from __future__ import annotations

import csv
import io
import json
import os
import re
import zipfile
import hashlib
from typing import Any, Optional

from .schemas import DocumentExtraction, Conflict, AuditCertificate
from .core.extractor import extract_document
from .core.conflict_engine import detect_conflicts
from .core.crypto_audit import generate_certificate
from .database import (
    save_patient,
    save_document,
    get_patient,
    get_patient_documents,
    save_conflicts,
    save_audit_certificate,
)


def compute_bytes_hash(content: bytes) -> str:
    return hashlib.sha256(content).hexdigest()


def extract_text_from_file_bytes(file_name: str, file_bytes: bytes) -> list[tuple[str, str]]:
    """Extracts (sub_file_name, text_content) pairs from raw file bytes.
    If the file is a .zip archive, it unpacks and returns all contained documents.
    """
    lower_name = file_name.lower()
    results: list[tuple[str, str]] = []

    # 1. ZIP Archive Handling
    if lower_name.endswith(".zip"):
        try:
            with zipfile.ZipFile(io.BytesIO(file_bytes)) as zf:
                for entry in zf.infolist():
                    if entry.is_dir():
                        continue
                    fname = os.path.basename(entry.filename)
                    # Ignore system/hidden files
                    if fname.startswith(".") or fname.startswith("__MACOSX"):
                        continue
                    entry_bytes = zf.read(entry)
                    sub_results = extract_text_from_file_bytes(fname, entry_bytes)
                    results.extend(sub_results)
        except Exception as e:
            results.append((file_name, f"[Error extracting ZIP archive: {e}]"))
        return results

    # 2. PDF Extraction
    if lower_name.endswith(".pdf"):
        try:
            import pypdf
            reader = pypdf.PdfReader(io.BytesIO(file_bytes))
            pages_text = []
            for idx, page in enumerate(reader.pages):
                text = page.extract_text() or ""
                if text.strip():
                    pages_text.append(f"--- PAGE {idx+1} ---\n{text}")
            full_text = "\n\n".join(pages_text) if pages_text else "[Empty or non-extractable PDF]"
            results.append((file_name, full_text))
        except Exception as e:
            results.append((file_name, f"[PDF Extraction Error: {e}]"))
        return results

    # 3. DOCX Extraction
    if lower_name.endswith(".docx"):
        try:
            import docx
            doc = docx.Document(io.BytesIO(file_bytes))
            paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
            for table in doc.tables:
                for row in table.rows:
                    row_text = " | ".join([cell.text.strip() for cell in row.cells if cell.text.strip()])
                    if row_text:
                        paragraphs.append(row_text)
            full_text = "\n".join(paragraphs) if paragraphs else "[Empty DOCX document]"
            results.append((file_name, full_text))
        except Exception as e:
            results.append((file_name, f"[DOCX Extraction Error: {e}]"))
        return results

    # 4. JSON Extraction
    if lower_name.endswith(".json"):
        try:
            raw_str = file_bytes.decode("utf-8", errors="ignore")
            parsed = json.loads(raw_str)
            if isinstance(parsed, dict) and "raw_lines" in parsed:
                full_text = "\n".join(parsed["raw_lines"])
            else:
                full_text = json.dumps(parsed, indent=2)
            results.append((file_name, full_text))
        except Exception as e:
            results.append((file_name, f"[JSON Extraction Error: {e}]"))
        return results

    # 5. CSV Extraction
    if lower_name.endswith(".csv"):
        try:
            raw_str = file_bytes.decode("utf-8", errors="ignore")
            reader = csv.reader(io.StringIO(raw_str))
            lines = [" | ".join(row) for row in reader if row]
            results.append((file_name, "\n".join(lines)))
        except Exception as e:
            results.append((file_name, f"[CSV Extraction Error: {e}]"))
        return results

    # 6. TXT / Markdown / Generic Text
    try:
        raw_text = file_bytes.decode("utf-8")
    except UnicodeDecodeError:
        raw_text = file_bytes.decode("latin-1", errors="ignore")

    results.append((file_name, raw_text))
    return results


def infer_patient_metadata(text: str, default_name: Optional[str] = None, default_mrn: Optional[str] = None) -> dict[str, Any]:
    """Inspects text for patient identifiers like Patient: <name>, MRN: <mrn>, Age, Gender."""
    name = default_name or ""
    mrn = default_mrn or ""
    age = 50
    gender = "Unknown"

    # Match Patient Name
    if not name:
        match_name = re.search(r"(?:Patient(?:\s*Name)?|Name)\s*[:—\-]\s*([A-Za-z\s]+?)(?:\s*[\|\n,]|$)", text, re.IGNORECASE)
        if match_name and len(match_name.group(1).strip()) > 2:
            name = match_name.group(1).strip()

    # Match MRN
    if not mrn:
        match_mrn = re.search(r"MRN\s*[:—\-#]?\s*([A-Za-z0-9\-]+)", text, re.IGNORECASE)
        if match_mrn:
            mrn = match_mrn.group(1).strip()

    # Match Age
    match_age = re.search(r"(?:Age|DOB).*?(\d{1,3})\s*(?:yo|years|y/o)", text, re.IGNORECASE)
    if match_age:
        try:
            age = int(match_age.group(1))
        except ValueError:
            pass

    # Match Gender
    if re.search(r"\b(female|woman)\b", text, re.IGNORECASE):
        gender = "Female"
    elif re.search(r"\b(male|man)\b", text, re.IGNORECASE):
        gender = "Male"

    # Default fallbacks
    if not name:
        name = "Ingested Patient Record"
    if not mrn:
        hash_slug = hashlib.md5(text[:200].encode("utf-8")).hexdigest()[:7].upper()
        mrn = f"MRN-{hash_slug}"

    patient_id = f"PAT-{mrn.replace(' ', '-').upper()}"

    return {
        "id": patient_id,
        "name": name,
        "mrn": mrn,
        "age": age,
        "gender": gender,
    }


def process_uploaded_file(
    file_name: str,
    file_bytes: bytes,
    target_patient_id: Optional[str] = None,
    clinician_name: str = "Attending Physician",
    facility: str = "General Hospital",
) -> dict[str, Any]:
    """Main ingestion coordinator:
    1. Extracts all text files (including from within .zip archives).
    2. Infers or assigns patient profile.
    3. Extracts clinical entities using extract_document.
    4. Saves patient and documents to SQLite database.
    5. Re-runs contradiction audit across all records for the patient.
    6. Stores audit certificate and returns ingestion summary.
    """
    extracted_files = extract_text_from_file_bytes(file_name, file_bytes)
    if not extracted_files:
        raise ValueError(f"No extractable text found in '{file_name}'")

    overall_hash = compute_bytes_hash(file_bytes)

    # Determine patient profile
    first_text = extracted_files[0][1]
    if target_patient_id:
        existing = get_patient(target_patient_id)
        if existing:
            patient_profile = existing
        else:
            inferred = infer_patient_metadata(first_text, default_mrn=target_patient_id)
            patient_profile = inferred
    else:
        patient_profile = infer_patient_metadata(first_text)

    # Save/update patient in database
    pid = save_patient(patient_profile)
    patient_profile["id"] = pid

    saved_documents: list[DocumentExtraction] = []

    for idx, (sub_name, sub_text) in enumerate(extracted_files):
        # Create deterministic document ID from filename or counter
        clean_sub = re.sub(r"[^A-Za-z0-9\-]", "", os.path.splitext(sub_name)[0].upper())
        doc_id = f"DOC-{clean_sub}" if clean_sub else f"DOC-EXTRACTED-{idx+1}"

        # Determine visit date or fallback
        date_match = re.search(r"(?:Date|Encounter|Visit)\s*[:—\-]?\s*(\d{4}-\d{2}-\d{2})", sub_text, re.IGNORECASE)
        visit_date = date_match.group(1) if date_match else "2026-11-27"

        doc_type_match = re.search(r"([A-Za-z\s]+(?:SUMMARY|NOTE|ORDERS|RECORD|DISCHARGE|ENCOUNTER))", sub_text)
        doc_type = doc_type_match.group(1).strip() if doc_type_match else f"Extracted {os.path.splitext(sub_name)[1].upper()} Record"

        extraction = extract_document(
            document_id=doc_id,
            raw_text=sub_text,
            document_type=doc_type,
            visit_date=visit_date,
            facility=facility,
            clinician=clinician_name,
        )

        save_document(
            doc=extraction,
            patient_id=pid,
            file_name=sub_name,
            file_hash=compute_bytes_hash(sub_text.encode("utf-8")),
        )
        saved_documents.append(extraction)

    # Pull all active documents for this patient (including previously saved ones)
    all_patient_docs = get_patient_documents(pid)

    # Run clinical contradiction engine
    conflicts = detect_conflicts(all_patient_docs)
    save_conflicts(pid, conflicts)

    # Generate and store cryptographic audit certificate
    cert = generate_certificate(
        patient_id=patient_profile.get("mrn", pid),
        patient_name=patient_profile.get("name", "Patient"),
        extractions=all_patient_docs,
        conflicts=conflicts,
    )
    save_audit_certificate(cert)

    return {
        "success": True,
        "patient": patient_profile,
        "files_processed": [f[0] for f in extracted_files],
        "documents_extracted_count": len(saved_documents),
        "total_patient_documents": len(all_patient_docs),
        "conflicts_detected_count": len(conflicts),
        "critical_conflicts_count": sum(1 for c in conflicts if c.severity == "CRITICAL"),
        "certificate_id": cert.certificate_id,
        "sha256_hash": cert.document_hash_sha256,
    }
