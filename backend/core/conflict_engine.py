"""Deterministic cross-document conflict and clinical contradiction engine.
"""
from __future__ import annotations

from ..schemas import DocumentExtraction, Conflict, ConflictSourceLine, MedicationDiff
from .ontology import resolve_drug, format_mg, parse_dose_mg


def detect_conflicts(extractions: list[DocumentExtraction]) -> list[Conflict]:
    conflicts: list[Conflict] = []
    if not extractions:
        return conflicts

    # -------------------------------------------------------------
    # 1. Dose Mismatch across visits
    # -------------------------------------------------------------
    by_drug: dict[str, list[tuple[DocumentExtraction, str, float | None, int, str]]] = {}

    for doc in extractions:
        for med in doc.medications:
            key = med.name.lower().strip()
            by_drug.setdefault(key, []).append((
                doc,
                med.dose or "",
                med.parsed_mg,
                med.source_line,
                med.verbatim_quote or f"{med.name} {med.dose}",
            ))

    for drug_name, mentions in by_drug.items():
        mg_values = {mg for _, _, mg, _, _ in mentions if mg is not None}
        if len(mg_values) > 1:
            first = mentions[0]
            last = mentions[-1]

            parts = [
                f"{format_mg(mg)} in {d.document_id} ({d.visit_date})"
                for d, _, mg, _, _ in mentions if mg is not None
            ]

            src_lines = [
                ConflictSourceLine(
                    doc_id=d.document_id,
                    doc_type=d.document_type,
                    line=line,
                    text=quote,
                )
                for d, _, _, line, quote in mentions
            ]

            conflicts.append(Conflict(
                id=f"CONF-DOSE-{drug_name.upper()}",
                kind="dose_mismatch",
                severity="HIGH",
                title=f"Dosage Discrepancy: {drug_name.upper()}",
                description=f"Discrepancy detected across records: {' vs '.join(parts)}. No titration note explains this change.",
                source_doc_a=first[0].document_id,
                source_doc_b=last[0].document_id,
                source_lines=src_lines,
                clinical_risk_explanation=f"Inconsistent dosing for {drug_name} risks adverse toxicity or therapeutic failure from accidental duplicate or incorrect dose administration.",
                recommended_action=f"Clinician reconciliation required before dispensing. Confirm maintenance target dose with prescriber.",
            ))

    # -------------------------------------------------------------
    # 2. Buried Allergies (Emergency / past record has allergy; surgical misses it)
    # -------------------------------------------------------------
    allergy_occurrences: dict[str, list[tuple[DocumentExtraction, int, str, str | None]]] = {}

    for doc in extractions:
        for a in doc.allergies:
            sub = a.substance.lower().strip()
            allergy_occurrences.setdefault(sub, []).append((
                doc,
                a.source_line,
                a.verbatim_quote or f"Allergy: {a.substance}",
                a.reaction,
            ))

    for substance, occurrences in allergy_occurrences.items():
        present_in_docs = {d.document_id for d, _, _, _ in occurrences}
        missing_in_docs = [d for d in extractions if d.document_id not in present_in_docs]

        if missing_in_docs:
            src_lines = [
                ConflictSourceLine(
                    doc_id=d.document_id,
                    doc_type=d.document_type,
                    line=line,
                    text=quote,
                )
                for d, line, quote, _ in occurrences
            ]

            conflicts.append(Conflict(
                id=f"CONF-ALLERGY-{substance.upper()}",
                kind="buried_allergy",
                severity="CRITICAL",
                title=f"Buried Omission: {substance.upper()} Allergy",
                description=f"Documented in {', '.join(sorted(present_in_docs))}, but omitted in later record ({', '.join(d.document_id for d in missing_in_docs)}).",
                source_doc_a=occurrences[0][0].document_id,
                source_doc_b=missing_in_docs[0].document_id,
                source_lines=src_lines,
                clinical_risk_explanation=f"Secondary hospital teams relying on the subsequent document may prescribe or administer {substance}, risking severe hypersensitivity or fatal anaphylactic shock.",
                recommended_action=f"Push allergy warning banner into EHR master chart immediately. Reconcile allergy history with patient.",
            ))

    # -------------------------------------------------------------
    # 3. Drug-Drug Interactions (Anticoagulant + NSAID)
    # -------------------------------------------------------------
    active_drugs: list[dict] = []
    for doc in extractions:
        for m in doc.medications:
            resolved = resolve_drug(m.name)
            if resolved:
                active_drugs.append({
                    "name": resolved.generic_name,
                    "class": resolved.drug_class,
                    "doc_id": doc.document_id,
                    "doc_type": doc.document_type,
                    "line": m.source_line,
                    "text": m.verbatim_quote or f"{m.name} {m.dose}",
                })

    anticoagulants = [d for d in active_drugs if d["class"] == "ANTICOAGULANT"]
    nsaids = [d for d in active_drugs if d["class"] == "NSAID"]

    if anticoagulants and nsaids:
        ac = anticoagulants[0]
        ns = nsaids[0]

        conflicts.append(Conflict(
            id="CONF-INTERACTION-BLEEDING",
            kind="drug_interaction",
            severity="CRITICAL",
            title=f"Critical Bleeding Hazard: {ac['name'].upper()} + {ns['name'].upper()}",
            description=f"Patient is prescribed {ac['name'].upper()} (Anticoagulant in {ac['doc_id']}) while taking {ns['name'].upper()} (NSAID in {ns['doc_id']}).",
            source_doc_a=ac["doc_id"],
            source_doc_b=ns["doc_id"],
            source_lines=[
                ConflictSourceLine(doc_id=ac["doc_id"], doc_type=ac["doc_type"], line=ac["line"], text=ac["text"]),
                ConflictSourceLine(doc_id=ns["doc_id"], doc_type=ns["doc_type"], line=ns["line"], text=ns["text"]),
            ],
            clinical_risk_explanation="Concomitant anticoagulation and NSAID therapy significantly elevates the risk of severe upper gastrointestinal hemorrhage and systemic bleeding.",
            recommended_action="Discontinue NSAID immediately. Substitute with acetaminophen for analgesia if indicated, and order urgent INR check.",
        ))

    # -------------------------------------------------------------
    # 4. Unclear Shorthand / Ambiguous Lines
    # -------------------------------------------------------------
    for doc in extractions:
        for line_idx in doc.unclear_lines:
            text = doc.raw_lines[line_idx - 1] if 0 < line_idx <= len(doc.raw_lines) else "Illegible shorthand"
            conflicts.append(Conflict(
                id=f"CONF-UNCLEAR-{doc.document_id}-{line_idx}",
                kind="unclear_instruction",
                severity="MEDIUM",
                title=f"Ambiguous Clinical Instruction ({doc.document_id})",
                description=f'Line {line_idx} contains unclear or conflicting shorthand: "{text}".',
                source_doc_a=doc.document_id,
                source_lines=[
                    ConflictSourceLine(doc_id=doc.document_id, doc_type=doc.document_type, line=line_idx, text=text)
                ],
                clinical_risk_explanation="Ambiguous handwritten or shorthand notes lead to medication administration errors when nurses or pharmacists must infer the intended regimen.",
                recommended_action="Clarify order with ordering provider before administering therapy.",
            ))

    return conflicts


def diff_visits(extractions: list[DocumentExtraction]) -> list[MedicationDiff]:
    if len(extractions) < 2:
        return []

    sorted_docs = sorted(extractions, key=lambda d: d.visit_date)
    first, last = sorted_docs[0], sorted_docs[-1]

    first_meds = {m.name.lower().strip(): m.dose or "?" for m in first.medications}
    last_meds = {m.name.lower().strip(): m.dose or "?" for m in last.medications}

    diffs: list[MedicationDiff] = []
    all_drugs = sorted(set(first_meds) | set(last_meds))

    for drug in all_drugs:
        prev = first_meds.get(drug)
        curr = last_meds.get(drug)

        if not prev and curr:
            diffs.append(MedicationDiff(
                drug=drug.upper(),
                previous_dose="None (Not Prescribed)",
                current_dose=curr,
                status="newly_added",
                source_docs=[last.document_id],
            ))
        elif prev and not curr:
            diffs.append(MedicationDiff(
                drug=drug.upper(),
                previous_dose=prev,
                current_dose="Discontinued / Omitted",
                status="discontinued",
                source_docs=[first.document_id],
            ))
        elif prev and curr and prev != curr:
            p_mg = parse_dose_mg(prev) or 0.0
            c_mg = parse_dose_mg(curr) or 0.0
            diffs.append(MedicationDiff(
                drug=drug.upper(),
                previous_dose=prev,
                current_dose=curr,
                status="increased" if c_mg >= p_mg else "decreased",
                source_docs=[first.document_id, last.document_id],
            ))

    return diffs
