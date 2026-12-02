"""Test multi-format file extraction, in-memory zip unpacking, SQLite persistence, and upload API.
"""
import io
import zipfile
import pytest
from fastapi.testclient import TestClient
from backend.api import app
from backend.file_extractor import extract_text_from_file_bytes, infer_patient_metadata, process_uploaded_file
from backend.database import get_patient, get_patient_documents, get_conflicts_from_db


def test_infer_patient_metadata():
    text = """CLINICAL PROGRESS NOTE
Patient: Arthur Pendelton | Age: 71 yo | Gender: Male | MRN: 9021843
Facility: St. Jude Neurological Center
Diagnosis: Vascular Dementia, Hypertension
"""
    meta = infer_patient_metadata(text)
    assert meta["name"] == "Arthur Pendelton"
    assert meta["mrn"] == "9021843"
    assert meta["age"] == 71
    assert meta["gender"] == "Male"


def test_zip_archive_multi_document_extraction():
    # Build an in-memory zip archive with two notes
    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, "w") as zf:
        zf.writestr(
            "Encounter_1.txt",
            "Patient: Diana Prince | MRN: 555-1234\nDate: 2026-10-01\nMedications: Warfarin 5mg daily PO\nAllergies: Penicillin"
        )
        zf.writestr(
            "Encounter_2.txt",
            "Patient: Diana Prince | MRN: 555-1234\nDate: 2026-11-01\nMedications: Ibuprofen 600mg TID prn"
        )

    zip_bytes = zip_buffer.getvalue()
    extracted = extract_text_from_file_bytes("patient_archive.zip", zip_bytes)
    assert len(extracted) == 2
    assert "Encounter_1.txt" in extracted[0][0] or "Encounter_1.txt" in extracted[1][0]


def test_process_uploaded_file_into_sqlite():
    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, "w") as zf:
        zf.writestr(
            "Discharge_Summary.txt",
            "Patient: James Gordon | MRN: 888-9999\nDate: 2026-10-15\nPrescribed: Warfarin 5mg daily PO\nAllergy: Sulfa drugs"
        )
        zf.writestr(
            "Clinic_Visit.txt",
            "Patient: James Gordon | MRN: 888-9999\nDate: 2026-11-02\nPrescribed: Ibuprofen 800mg daily PO\nNo known allergies"
        )

    zip_bytes = zip_buffer.getvalue()
    summary = process_uploaded_file("james_gordon_records.zip", zip_bytes)

    assert summary["success"] is True
    assert summary["documents_extracted_count"] == 2
    assert summary["conflicts_detected_count"] >= 1  # Should flag Warfarin + Ibuprofen and missing sulfa allergy

    # Verify SQLite persistence
    pat = get_patient(summary["patient"]["id"])
    assert pat is not None
    assert pat["name"] == "James Gordon"

    docs = get_patient_documents(summary["patient"]["id"])
    assert len(docs) >= 2


def test_fastapi_upload_endpoint():
    client = TestClient(app)
    
    file_content = b"Patient: Selina Kyle | MRN: 777-6666 | Age: 42 yo\nDate: 2026-11-20\nMedications: Metformin 500mg daily"
    files = {"file": ("selina_discharge.txt", file_content, "text/plain")}
    
    res = client.post("/api/upload", files=files)
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert data["patient"]["name"] == "Selina Kyle"
    assert data["documents_extracted_count"] == 1
