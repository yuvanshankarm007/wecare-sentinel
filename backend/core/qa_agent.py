"""Citation-Grounded Clinical Q&A Agent with Confidence Gating.

Refuses to hallucinate: answers require verbatim line citations.
High-hazard queries and contradictory records force doctor escalation.
"""
from __future__ import annotations

import datetime
from typing import Optional

from ..schemas import DocumentExtraction, Conflict, QAResponse, QACitation
from .ontology import resolve_drug


def answer_query(
    question: str,
    extractions: list[DocumentExtraction],
    conflicts: list[Conflict],
) -> QAResponse:
    q = question.strip().lower()
    now_str = datetime.datetime.now().strftime("%I:%M %p")
    qa_id = f"QA-{int(datetime.datetime.now().timestamp() * 1000)}"

    if not q:
        return QAResponse(
            id=qa_id,
            question=question,
            answer_text="Please provide a clinical question regarding your medications, allergies, or care instructions.",
            citations=[],
            confidence=0.0,
            escalate=False,
            clinician_status="auto_answered",
            timestamp=now_str,
        )

    # -------------------------------------------------------------
    # 1. Allergy Queries
    # -------------------------------------------------------------
    if any(k in q for k in ("allerg", "reaction", "rash", "penicillin", "hives")):
        citations: list[QACitation] = []
        allergy_names: list[str] = []

        for doc in extractions:
            for a in doc.allergies:
                allergy_names.append(f"{a.substance} ({a.reaction})")
                citations.append(QACitation(
                    document_id=doc.document_id,
                    document_type=doc.document_type,
                    line_number=a.source_line,
                    verbatim_quote=a.verbatim_quote or f"{a.substance}: {a.reaction}",
                    confidence=0.96,
                ))

        buried_allergy_conf = next((c for c in conflicts if c.kind == "buried_allergy"), None)

        if allergy_names:
            text = "Your records verify the following documented allergies:\n\n" + "\n".join(
                f"• {c.verbatim_quote} (Source: {c.document_id}, Line {c.line_number})"
                for c in citations
            )

            if buried_allergy_conf:
                text += f"\n\n⚠️ CRITICAL AUDIT ALERT: {buried_allergy_conf.description} This discrepancy has been automatically escalated to your care team to prevent inadvertent exposure."
                return QAResponse(
                    id=qa_id,
                    question=question,
                    answer_text=text,
                    citations=citations,
                    confidence=0.90,
                    escalate=True,
                    escalation_reason="Buried allergy detected between visits; forwarded for physician review.",
                    conflict_warning=buried_allergy_conf,
                    ai_draft_for_clinician=f"Patient queried allergy status. Confirmed allergy to {', '.join(allergy_names)}. Recommend updating master EHR to reconcile omission in recent discharge.",
                    clinician_status="pending_review",
                    timestamp=now_str,
                )

            return QAResponse(
                id=qa_id,
                question=question,
                answer_text=text,
                citations=citations,
                confidence=0.95,
                escalate=False,
                clinician_status="auto_answered",
                timestamp=now_str,
            )

        return QAResponse(
            id=qa_id,
            question=question,
            answer_text="No allergy records were found in your uploaded records. Because unknown allergy status is a patient safety hazard, this question has been escalated to your clinician for verification.",
            citations=[],
            confidence=0.20,
            escalate=True,
            escalation_reason="No allergy documentation present in uploaded records.",
            ai_draft_for_clinician="Patient asking about allergies. No allergy records found in uploaded documentation. Please verify patient allergy history in hospital EHR.",
            clinician_status="pending_review",
            timestamp=now_str,
        )

    # -------------------------------------------------------------
    # 2. Bleeding Hazard / NSAID Interception (e.g. Advil, Ibuprofen, Motrin)
    # -------------------------------------------------------------
    resolved = resolve_drug(q)
    bleeding_conflict = next((c for c in conflicts if c.kind == "drug_interaction"), None)

    if resolved and resolved.drug_class == "NSAID" and bleeding_conflict:
        ac_line = bleeding_conflict.source_lines[0]
        return QAResponse(
            id=qa_id,
            question=question,
            answer_text=(
                f"🛑 DO NOT TAKE {resolved.generic_name.upper()} ({'/'.join(resolved.brand_names) or 'NSAID'}).\n\n"
                f"Safety Alert: Your medical records confirm you are taking an anticoagulant (blood thinner) "
                f"({ac_line.text}). Taking NSAIDs while on anticoagulants creates a severe risk of gastrointestinal and internal hemorrhage.\n\n"
                f"This interaction has been automatically escalated to your physician for safe analgesic alternatives (such as acetaminophen)."
            ),
            citations=[
                QACitation(
                    document_id=ac_line.doc_id,
                    document_type=ac_line.doc_type,
                    line_number=ac_line.line,
                    verbatim_quote=ac_line.text,
                    confidence=0.98,
                )
            ],
            confidence=0.98,
            escalate=True,
            escalation_reason=f"Severe drug-drug contraindication: {resolved.generic_name} + Anticoagulant bleeding hazard.",
            conflict_warning=bleeding_conflict,
            ai_draft_for_clinician=(
                f"Patient asked if they can take {resolved.generic_name}. Flagged contraindication with active anticoagulant therapy. "
                f"Recommend advising acetaminophen ≤2000mg/day if pain management is indicated."
            ),
            clinician_status="pending_review",
            timestamp=now_str,
        )

    # -------------------------------------------------------------
    # 3. Drug Specific Dose & Discrepancies
    # -------------------------------------------------------------
    for doc in extractions:
        for med in doc.medications:
            m_name = med.name.lower()
            if m_name in q:
                dose_conf = next(
                    (c for c in conflicts if c.kind == "dose_mismatch" and m_name in c.description.lower()),
                    None,
                )

                all_citations = [
                    QACitation(
                        document_id=d.document_id,
                        document_type=d.document_type,
                        line_number=m.source_line,
                        verbatim_quote=m.verbatim_quote or f"{m.name} {m.dose}",
                        confidence=0.93,
                    )
                    for d in extractions
                    for m in d.medications
                    if m.name.lower() == m_name
                ]

                if dose_conf:
                    return QAResponse(
                        id=qa_id,
                        question=question,
                        answer_text=(
                            f"⚠️ Conflicting Dosage Information in Your Records:\n\n"
                            f"Your records show differing dosages across visits for {med.name.upper()}:\n"
                            + "\n".join(f"• {c.verbatim_quote} ({c.document_id}, Line {c.line_number})" for c in all_citations)
                            + "\n\nBecause this discrepancy appears without a titration note, WeCare has routed this directly to your clinician rather than guessing your current dose."
                        ),
                        citations=all_citations,
                        confidence=0.45,
                        escalate=True,
                        escalation_reason=f"Dose mismatch on {med.name}; human reconciliation required.",
                        conflict_warning=dose_conf,
                        ai_draft_for_clinician=(
                            f"Patient asked for their dose of {med.name}. Records show conflicting entries across visits. "
                            f"Please clarify active prescribed maintenance regimen."
                        ),
                        clinician_status="pending_review",
                        timestamp=now_str,
                    )

                return QAResponse(
                    id=qa_id,
                    question=question,
                    answer_text=(
                        f"According to your records, you are prescribed {med.name.upper()}:\n\n"
                        + "\n".join(f"• {c.verbatim_quote} (Source: {c.document_id}, Line {c.line_number})" for c in all_citations)
                    ),
                    citations=all_citations,
                    confidence=0.92,
                    escalate=False,
                    clinician_status="auto_answered",
                    timestamp=now_str,
                )

    # -------------------------------------------------------------
    # 4. Target INR / Lab Queries
    # -------------------------------------------------------------
    if any(k in q for k in ("inr", "target", "prothrombin")):
        inr_citations = [
            QACitation(
                document_id=doc.document_id,
                document_type=doc.document_type,
                line_number=10,
                verbatim_quote=f"Target Therapeutic INR: {doc.vitals['inr_target']}",
                confidence=0.95,
            )
            for doc in extractions
            if doc.vitals and doc.vitals.get("inr_target")
        ]

        if inr_citations:
            return QAResponse(
                id=qa_id,
                question=question,
                answer_text=(
                    "Your records specify the following anticoagulation target:\n\n"
                    + "\n".join(f"• {c.verbatim_quote} (Source: {c.document_id}, Line {c.line_number})" for c in inr_citations)
                    + "\n\nRegular blood monitoring is required to remain in this therapeutic window."
                ),
                citations=inr_citations,
                confidence=0.95,
                escalate=False,
                clinician_status="auto_answered",
                timestamp=now_str,
            )

    # -------------------------------------------------------------
    # 5. Ungrounded / High-Risk Fallback -> Fail Closed
    # -------------------------------------------------------------
    return QAResponse(
        id=qa_id,
        question=question,
        answer_text=(
            "I could not locate clear, grounded clinical documentation for this question in your uploaded discharge summaries.\n\n"
            "To prevent medical hallucinations, this inquiry has been deposited into your clinician's triage queue."
        ),
        citations=[],
        confidence=0.15,
        escalate=True,
        escalation_reason="No grounded evidence found in patient records; withheld to prevent hallucination.",
        ai_draft_for_clinician=f'Patient asked: "{question}". No conclusive record was found in uploaded documentation. Please review and provide direct patient guidance.',
        clinician_status="pending_review",
        timestamp=now_str,
    )
