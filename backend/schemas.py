"""Pydantic data models for clinical extractions, conflicts, and audit trails.
"""
from __future__ import annotations

from typing import Literal, Optional, List, Dict, Any
from pydantic import BaseModel, Field


class Medication(BaseModel):
    name: str
    brand_name: Optional[str] = None
    dose: Optional[str] = None
    parsed_mg: Optional[float] = None
    frequency: Optional[str] = None
    route: Optional[str] = "PO"
    source_line: int
    verbatim_quote: str = ""


class Allergy(BaseModel):
    substance: str
    reaction: Optional[str] = "Adverse hypersensitivity"
    severity: Literal["CRITICAL", "HIGH", "MEDIUM", "LOW"] = "HIGH"
    source_line: int
    verbatim_quote: str = ""


class DocumentExtraction(BaseModel):
    document_id: str
    document_type: str
    visit_date: str
    facility: str = "Regional Medical Center"
    clinician: str = "Attending Physician"
    raw_lines: List[str] = Field(default_factory=list)
    medications: List[Medication] = Field(default_factory=list)
    allergies: List[Allergy] = Field(default_factory=list)
    diagnoses: List[str] = Field(default_factory=list)
    unclear_lines: List[int] = Field(default_factory=list)
    vitals: Optional[Dict[str, Any]] = None


class ConflictSourceLine(BaseModel):
    doc_id: str
    doc_type: str
    line: int
    text: str


class Conflict(BaseModel):
    id: str
    kind: Literal[
        "dose_mismatch",
        "buried_allergy",
        "drug_interaction",
        "contraindication",
        "unclear_instruction",
    ]
    severity: Literal["CRITICAL", "HIGH", "MEDIUM", "LOW"]
    title: str
    description: str
    source_doc_a: str
    source_doc_b: Optional[str] = None
    source_lines: List[ConflictSourceLine] = Field(default_factory=list)
    clinical_risk_explanation: str
    recommended_action: str
    resolved: bool = False


class QACitation(BaseModel):
    document_id: str
    document_type: str
    line_number: int
    verbatim_quote: str
    confidence: float = 0.95


class QAResponse(BaseModel):
    id: str
    question: str
    answer_text: str
    citations: List[QACitation] = Field(default_factory=list)
    confidence: float
    escalate: bool
    escalation_reason: Optional[str] = None
    conflict_warning: Optional[Conflict] = None
    ai_draft_for_clinician: Optional[str] = None
    clinician_status: Literal[
        "auto_answered", "pending_review", "approved_by_doctor", "overridden_by_doctor"
    ] = "auto_answered"
    timestamp: str = ""
    doctor_notes: Optional[str] = None
    loop_report: Optional[LoopExecutionReport] = None


class LoopCycleTrace(BaseModel):
    cycle_index: int
    phase: Literal[
        "ACTOR_PROPOSAL",
        "CRITIC_CITATION_AUDIT",
        "TEMPORAL_PRECEDENCE_RESOLVER",
        "ADVERSARIAL_SAFETY_INTERLOCK",
        "CONVERGED",
    ]
    status: Literal["PASSED", "CORRECTION_APPLIED", "FLAGGED_CRITICAL", "CONVERGED"]
    confidence_score: float
    hallucination_risk_pct: float
    critic_reflection: str
    claims_verified: List[str] = Field(default_factory=list)
    corrections_applied: List[str] = Field(default_factory=list)
    timestamp: str = ""


class LoopExecutionReport(BaseModel):
    patient_id: str
    total_cycles: int
    initial_confidence: float
    final_confidence: float
    confidence_gain: float
    convergence_status: Literal["CONVERGED", "SAFETY_HALT", "ESCALATED"]
    temporal_reconciliations: List[str] = Field(default_factory=list)
    false_positives_eliminated: int = 0
    unsupported_claims_culled: int = 0
    safety_interlocks_armed: List[str] = Field(default_factory=list)
    cycles: List[LoopCycleTrace] = Field(default_factory=list)
    loop_provenance_hash: str = ""


class MedicationDiff(BaseModel):
    drug: str
    previous_dose: str
    current_dose: str
    status: Literal["newly_added", "discontinued", "increased", "decreased"]
    source_docs: List[str]


class AuditCertificate(BaseModel):
    certificate_id: str
    patient_id: str
    patient_name: str
    document_hash_sha256: str
    conflict_hash_sha256: str
    audit_timestamp: str
    conflicts_detected: int
    critical_flags_count: int
    gating_passed: bool
    signing_clinician: Optional[Dict[str, Any]] = None


class AskRequest(BaseModel):
    question: str
    patient_id: Optional[str] = None


class IngestRequest(BaseModel):
    document_id: str
    document_type: str = "Clinical Summary"
    visit_date: Optional[str] = None
    facility: str = "Regional Health Network"
    clinician: str = "Attending Physician"
    raw_text: str


class ApproveDraftRequest(BaseModel):
    item_id: str
    approved_text: str
    clinician_name: str = "Dr. Sarah Lin, MD"
    clinician_npi: str = "1849201948"


class CognitiveQueryRequest(BaseModel):
    patient_id: str
    query: str = "Can I take Advil / Ibuprofen with my current medications?"

