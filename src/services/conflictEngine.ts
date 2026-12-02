import type { ClinicalDocument, Conflict, ConflictSourceLine, MedicationDiff } from '../types/clinical';
import { parseDoseMg, formatMg, resolveDrug } from './medicalOntology';

export function detectClinicalConflicts(docs: ClinicalDocument[]): Conflict[] {
  const conflicts: Conflict[] = [];
  if (!docs || !Array.isArray(docs) || docs.length === 0) return conflicts;

  // -------------------------------------------------------------
  // 1. Cross-Document Dose Mismatches
  // -------------------------------------------------------------
  const drugMentions: Record<string, { doc: ClinicalDocument; dose: string; mg: number | null; line: number; text: string }[]> = {};

  for (const doc of docs) {
    const meds = Array.isArray(doc?.medications) ? doc.medications : [];
    for (const med of meds) {
      if (!med || !med.name) continue;
      const drugKey = med.name.toLowerCase().trim();
      const mg = parseDoseMg(med.dose || '');
      if (!drugMentions[drugKey]) {
        drugMentions[drugKey] = [];
      }
      drugMentions[drugKey].push({
        doc,
        dose: med.dose || '',
        mg,
        line: med.sourceLine || 1,
        text: med.verbatimQuote || `${med.name} ${med.dose || ''} ${med.frequency || ''}`,
      });
    }
  }

  for (const [drugName, mentions] of Object.entries(drugMentions)) {
    const mgValues = new Set(mentions.map(m => m.mg).filter((v): v is number => v !== null));
    
    // Multiple distinct doses across visits
    if (mgValues.size > 1) {
      const firstMention = mentions[0];
      const secondMention = mentions[mentions.length - 1];

      const parts = mentions
        .filter(m => m.mg !== null)
        .map(m => `${formatMg(m.mg!)} in ${m.doc.documentId} (${m.doc.visitDate})`);

      const sourceLines: ConflictSourceLine[] = mentions.map(m => ({
        docId: m.doc.documentId,
        docType: m.doc.documentType,
        line: m.line,
        text: m.text,
      }));

      conflicts.push({
        id: `CONF-DOSE-${drugName.toUpperCase()}`,
        kind: 'dose_mismatch',
        severity: 'HIGH',
        title: `Dosage Discrepancy: ${drugName.toUpperCase()}`,
        description: `Discrepancy detected across records: ${parts.join(' vs ')}. No titration note explains this change.`,
        sourceDocA: firstMention.doc.documentId,
        sourceDocB: secondMention.doc.documentId,
        sourceLines,
        clinicalRiskExplanation: `Inconsistent dosing for ${drugName} risks under-treatment or toxicity/adverse events due to inadvertent duplicate or unadjusted dosing.`,
        recommendedAction: `Clinician reconciliation required before dispensing. Confirm target therapeutic maintenance dose.`,
      });
    }
  }

  // -------------------------------------------------------------
  // 2. Buried / Omitted Allergies (Life-threatening surgical hazard)
  // -------------------------------------------------------------
  const allergyPresence: Record<string, { doc: ClinicalDocument; line: number; text: string; reaction?: string }[]> = {};

  for (const doc of docs) {
    const allergies = Array.isArray(doc?.allergies) ? doc.allergies : [];
    for (const a of allergies) {
      if (!a || !a.substance) continue;
      const subKey = a.substance.toLowerCase().trim();
      if (!allergyPresence[subKey]) {
        allergyPresence[subKey] = [];
      }
      allergyPresence[subKey].push({
        doc,
        line: a.sourceLine || 1,
        text: a.verbatimQuote || `${a.substance} (${a.reaction || 'Anaphylaxis risk'})`,
        reaction: a.reaction,
      });
    }
  }

  for (const [substance, occurrences] of Object.entries(allergyPresence)) {
    const docsWithAllergy = new Set(occurrences.map(o => o.doc.documentId));
    const docsMissingAllergy = docs.filter(d => !docsWithAllergy.has(d.documentId));

    if (docsMissingAllergy.length > 0) {
      const sourceLines: ConflictSourceLine[] = occurrences.map(o => ({
        docId: o.doc.documentId,
        docType: o.doc.documentType,
        line: o.line,
        text: o.text,
      }));

      conflicts.push({
        id: `CONF-ALLERGY-${substance.toUpperCase()}`,
        kind: 'buried_allergy',
        severity: 'CRITICAL',
        title: `Buried Omission: ${substance.toUpperCase()} Allergy`,
        description: `Documented in ${Array.from(docsWithAllergy).join(', ')}, but completely missing from later record (${docsMissingAllergy.map(d => d.documentId).join(', ')}).`,
        sourceDocA: occurrences[0].doc.documentId,
        sourceDocB: docsMissingAllergy[0].documentId,
        sourceLines,
        clinicalRiskExplanation: `If a secondary care facility or surgeon relies on the subsequent document without seeing earlier records, they may prescribe or administer ${substance}, triggering severe hypersensitivity or anaphylactic shock.`,
        recommendedAction: `Immediately push allergy banner to EHR master profile. Confirm allergic cross-reactivity with patient.`,
      });
    }
  }

  // -------------------------------------------------------------
  // 3. Drug-Drug Interactions (Anticoagulant + NSAID / Antiplatelet)
  // -------------------------------------------------------------
  const activeDrugs: { name: string; class: string; docId: string; line: number; text: string }[] = [];

  for (const doc of docs) {
    const meds = Array.isArray(doc?.medications) ? doc.medications : [];
    for (const m of meds) {
      if (!m || !m.name) continue;
      const resolved = resolveDrug(m.name);
      if (resolved) {
        activeDrugs.push({
          name: resolved.genericName,
          class: resolved.drugClass,
          docId: doc.documentId,
          line: medLineOrFallback(m),
          text: m.verbatimQuote || `${m.name} ${m.dose || ''}`,
        });
      }
    }
  }

  const anticoagulants = activeDrugs.filter(d => d.class === 'ANTICOAGULANT');
  const nsaids = activeDrugs.filter(d => d.class === 'NSAID');

  if (anticoagulants.length > 0 && nsaids.length > 0) {
    const ac = anticoagulants[0];
    const ns = nsaids[0];

    conflicts.push({
      id: `CONF-INTERACTION-BLEEDING`,
      kind: 'drug_interaction',
      severity: 'CRITICAL',
      title: `Critical Bleeding Hazard: ${ac.name.toUpperCase()} + ${ns.name.toUpperCase()}`,
      description: `Patient is prescribed ${ac.name.toUpperCase()} (Anticoagulant in ${ac.docId}) while also taking ${ns.name.toUpperCase()} (NSAID in ${ns.docId}).`,
      sourceDocA: ac.docId,
      sourceDocB: ns.docId,
      sourceLines: [
        { docId: ac.docId, docType: 'Clinical Record', line: ac.line, text: ac.text },
        { docId: ns.docId, docType: 'Clinical Record', line: ns.line, text: ns.text },
      ],
      clinicalRiskExplanation: `Concomitant use of anticoagulants and non-steroidal anti-inflammatory drugs (NSAIDs) exponentially multiplies the risk of fatal upper gastrointestinal hemorrhage and systemic bleeding.`,
      recommendedAction: `Discontinue NSAID immediately. Substitute with acetaminophen for analgesia if indicated, and order urgent INR / CBC check.`,
    });
  }

  // -------------------------------------------------------------
  // 4. Unclear / Ambiguous Lines
  // -------------------------------------------------------------
  for (const doc of docs) {
    const unclear = Array.isArray(doc?.unclearLines) ? doc.unclearLines : [];
    const rawLines = Array.isArray(doc?.rawLines) ? doc.rawLines : [];
    for (const lineIdx of unclear) {
      const lineText = rawLines[lineIdx - 1] || 'Illegible line in record';
      conflicts.push({
        id: `CONF-UNCLEAR-${doc.documentId}-${lineIdx}`,
        kind: 'unclear_instruction',
        severity: 'MEDIUM',
        title: `Ambiguous Clinical Instruction (${doc.documentId})`,
        description: `Line ${lineIdx} in ${doc.documentId} contains unclear or conflicting medical shorthand: "${lineText}".`,
        sourceDocA: doc.documentId,
        sourceLines: [
          { docId: doc.documentId, docType: doc.documentType, line: lineIdx, text: lineText },
        ],
        clinicalRiskExplanation: `Ambiguous physician notes lead to medication administration errors when pharmacists or nurses must guess intended frequency.`,
        recommendedAction: `Clarify order with ordering provider before executing therapy.`,
      });
    }
  }

  return conflicts;
}

function medLineOrFallback(m: { sourceLine?: number }): number {
  return m.sourceLine && m.sourceLine > 0 ? m.sourceLine : 1;
}

/**
 * Computes chronological visit diff for medications
 */
export function diffVisits(docs: ClinicalDocument[]): MedicationDiff[] {
  if (!docs || !Array.isArray(docs) || docs.length < 2) return [];

  const sorted = [...docs].sort((a, b) => new Date(a?.visitDate || '2026-01-01').getTime() - new Date(b?.visitDate || '2026-01-01').getTime());
  const first = sorted[0];
  const last = sorted[sorted.length - 1];

  const firstMeds: Record<string, string> = {};
  for (const m of (first?.medications || [])) {
    if (m && m.name) {
      firstMeds[m.name.toLowerCase().trim()] = m.dose || '';
    }
  }

  const lastMeds: Record<string, string> = {};
  for (const m of (last?.medications || [])) {
    if (m && m.name) {
      lastMeds[m.name.toLowerCase().trim()] = m.dose || '';
    }
  }

  const diffs: MedicationDiff[] = [];
  const allDrugs = new Set([...Object.keys(firstMeds), ...Object.keys(lastMeds)]);

  for (const drug of Array.from(allDrugs).sort()) {
    const prev = firstMeds[drug];
    const curr = lastMeds[drug];

    if (!prev && curr) {
      diffs.push({
        drug: drug.toUpperCase(),
        previousDose: 'None (Not prescribed)',
        currentDose: curr,
        status: 'newly_added',
        sourceDocs: [last.documentId],
      });
    } else if (prev && !curr) {
      diffs.push({
        drug: drug.toUpperCase(),
        previousDose: prev,
        currentDose: 'Discontinued / Omitted',
        status: 'discontinued',
        sourceDocs: [first.documentId],
      });
    } else if (prev && curr && prev !== curr) {
      const prevMg = parseDoseMg(prev) || 0;
      const currMg = parseDoseMg(curr) || 0;
      diffs.push({
        drug: drug.toUpperCase(),
        previousDose: prev,
        currentDose: curr,
        status: currMg >= prevMg ? 'increased' : 'decreased',
        sourceDocs: [first.documentId, last.documentId],
      });
    }
  }

  return diffs;
}
