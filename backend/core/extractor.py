"""Document Extractor Agent: parses raw clinical text into structured DocumentExtraction.

Operates in dual mode:
- Live LLM Mode: structured JSON extraction via any OpenAI-compatible API (OpenAI, Gemini, vLLM).
- Deterministic Extraction / Sample Mode: zero-network fallback for hackathon evaluation.
"""
from __future__ import annotations

import json
import re
from typing import Any

from ..config import OPENAI_API_KEY, OPENAI_BASE_URL, OPENAI_MODEL, SAMPLE_MODE
from ..schemas import DocumentExtraction, Medication, Allergy
from .ontology import parse_dose_mg


EXTRACTION_SYSTEM_PROMPT = """You are an expert Clinical Data Extraction Agent.
Extract structured clinical entities from the provided medical document.

Return ONLY a valid JSON object matching this schema:
{
  "medications": [
    {
      "name": "generic or brand drug name",
      "dose": "e.g. 500mg",
      "frequency": "e.g. twice daily",
      "route": "e.g. PO",
      "source_line": 1-indexed line number where this med is mentioned,
      "verbatim_quote": "exact sentence from the record"
    }
  ],
  "allergies": [
    {
      "substance": "e.g. Penicillin",
      "reaction": "e.g. Anaphylaxis or rash",
      "severity": "CRITICAL" | "HIGH" | "MEDIUM" | "LOW",
      "source_line": 1-indexed line number,
      "verbatim_quote": "exact sentence from the record"
    }
  ],
  "diagnoses": ["list of diagnoses"],
  "unclear_lines": [list of line numbers that are ambiguous or illegible],
  "inr_target": "e.g. 2.0 - 3.0 if noted, or null"
}

Rules:
- Line numbers MUST be 1-indexed matching the input lines.
- Never invent medications or allergies.
- If a line is ambiguous (e.g. contains '???'), include its line number in unclear_lines.
"""


def extract_document(
    document_id: str,
    raw_text: str,
    document_type: str = "Clinical Summary",
    visit_date: str = "2026-11-27",
    facility: str = "Metro General Hospital",
    clinician: str = "Attending Physician",
) -> DocumentExtraction:
    """Extracts structured entities from clinical text."""
    lines = [line.strip() for line in raw_text.strip().split("\n") if line.strip()]

    # If live mode is possible
    if not SAMPLE_MODE and OPENAI_API_KEY:
        try:
            return _extract_via_llm(
                document_id=document_id,
                lines=lines,
                document_type=document_type,
                visit_date=visit_date,
                facility=facility,
                clinician=clinician,
            )
        except Exception as e:
            # Fall back to deterministic extraction with warning
            print(f"[Extractor] Live LLM extraction failed ({e}); falling back to deterministic extraction.")

    return _extract_deterministic(
        document_id=document_id,
        lines=lines,
        document_type=document_type,
        visit_date=visit_date,
        facility=facility,
        clinician=clinician,
    )


def _extract_via_llm(
    document_id: str,
    lines: list[str],
    document_type: str,
    visit_date: str,
    facility: str,
    clinician: str,
) -> DocumentExtraction:
    from openai import OpenAI

    client = OpenAI(
        api_key=OPENAI_API_KEY,
        base_url=OPENAI_BASE_URL,
    )

    numbered_doc = "\n".join(f"[{i + 1}] {line}" for i, line in enumerate(lines))

    response = client.chat.completions.create(
        model=OPENAI_MODEL,
        messages=[
            {"role": "system", "content": EXTRACTION_SYSTEM_PROMPT},
            {"role": "user", "content": f"Document ID: {document_id}\n\n{numbered_doc}"},
        ],
        response_format={"type": "json_object"},
        temperature=0.0,
    )

    content = response.choices[0].message.content or "{}"
    data = json.loads(content)

    meds: list[Medication] = []
    for m in data.get("medications", []):
        dose = m.get("dose")
        meds.append(
            Medication(
                name=m.get("name", "").lower(),
                brand_name=m.get("brand_name"),
                dose=dose,
                parsed_mg=parse_dose_mg(dose),
                frequency=m.get("frequency", "daily"),
                route=m.get("route", "PO"),
                source_line=int(m.get("source_line", 1)),
                verbatim_quote=m.get("verbatim_quote", ""),
            )
        )

    allergies: list[Allergy] = []
    for a in data.get("allergies", []):
        allergies.append(
            Allergy(
                substance=a.get("substance", ""),
                reaction=a.get("reaction", "Hypersensitivity"),
                severity=a.get("severity", "HIGH"),
                source_line=int(a.get("source_line", 1)),
                verbatim_quote=a.get("verbatim_quote", ""),
            )
        )

    vitals = {}
    if data.get("inr_target"):
        vitals["inr_target"] = data["inr_target"]

    return DocumentExtraction(
        document_id=document_id,
        document_type=document_type,
        visit_date=visit_date,
        facility=facility,
        clinician=clinician,
        raw_lines=lines,
        medications=meds,
        allergies=allergies,
        diagnoses=data.get("diagnoses", []),
        unclear_lines=data.get("unclear_lines", []),
        vitals=vitals,
    )


def _extract_deterministic(
    document_id: str,
    lines: list[str],
    document_type: str,
    visit_date: str,
    facility: str,
    clinician: str,
) -> DocumentExtraction:
    """Zero-network deterministic medical extractor."""
    medications: list[Medication] = []
    allergies: list[Allergy] = []
    unclear_lines: list[int] = []
    diagnoses: list[str] = []
    vitals: dict[str, Any] = {}

    common_drugs = [
        "warfarin", "coumadin", "ibuprofen", "motrin", "metformin", "glucophage",
        "lisinopril", "aspirin", "amoxicillin", "penicillin", "metoprolol",
        "atorvastatin", "omeprazole", "acetaminophen", "tylenol"
    ]

    for idx, line in enumerate(lines):
        line_num = idx + 1
        lower = line.lower()

        # Med scan
        for d in common_drugs:
            if re.search(rf"\b{re.escape(d)}\b", lower):
                dose_match = re.search(r"([\d.]+\s*(mg|mcg|g))\b", lower)
                dose_str = dose_match.group(1) if dose_match else None
                medications.append(
                    Medication(
                        name=d,
                        dose=dose_str or "unspecified",
                        parsed_mg=parse_dose_mg(dose_str),
                        frequency="daily",
                        source_line=line_num,
                        verbatim_quote=line,
                    )
                )
                break

        # Allergy scan
        if "allerg" in lower or "anaphylaxis" in lower or "reaction" in lower:
            if "nkda" not in lower and "no known" not in lower and "none" not in lower:
                substance = "Penicillin" if "penicillin" in lower else "Sulfa" if "sulfa" in lower else "Recorded Allergen"
                severity = "CRITICAL" if "anaphylaxis" in lower else "HIGH"
                allergies.append(
                    Allergy(
                        substance=substance,
                        reaction="Anaphylaxis / Hypersensitivity",
                        severity=severity,
                        source_line=line_num,
                        verbatim_quote=line,
                    )
                )

        # Ambiguous shorthand
        if "???" in line or "unclear" in lower or "illegible" in lower:
            unclear_lines.append(line_num)

        # INR target
        inr_match = re.search(r"inr\s*target[:\s]*([\d.]+\s*-\s*[\d.]+)", lower)
        if inr_match:
            vitals["inr_target"] = inr_match.group(1)

    return DocumentExtraction(
        document_id=document_id,
        document_type=document_type,
        visit_date=visit_date,
        facility=facility,
        clinician=clinician,
        raw_lines=lines,
        medications=medications,
        allergies=allergies,
        diagnoses=diagnoses,
        unclear_lines=unclear_lines,
        vitals=vitals,
    )
