import type { ClinicalDocument, Conflict, QACitation, QAResponse } from '../types/clinical';
import { resolveDrug } from './medicalOntology';

export function answerClinicalQuery(
  question: string,
  docs: ClinicalDocument[],
  conflicts: Conflict[]
): QAResponse {
  const q = question.trim().toLowerCase();
  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (!q) {
    return {
      id: `QA-${Date.now()}`,
      question,
      answerText: 'Please ask a specific question regarding your medications, allergies, or visit history.',
      citations: [],
      confidence: 0,
      escalate: false,
      clinicianStatus: 'auto_answered',
      timestamp,
    };
  }

  // -------------------------------------------------------------
  // 1. ALLERGY QUESTIONS
  // -------------------------------------------------------------
  if (q.includes('allerg') || q.includes('reaction') || q.includes('rash') || q.includes('penicillin')) {
    const hits: QACitation[] = [];
    const allergiesFound: string[] = [];

    for (const doc of docs) {
      for (const a of doc.allergies) {
        allergiesFound.push(`${a.substance} (${a.reaction || 'Severe'})`);
        hits.push({
          documentId: doc.documentId,
          documentType: doc.documentType,
          lineNumber: a.sourceLine,
          verbatimQuote: a.verbatimQuote || `${a.substance}: ${a.reaction}`,
          confidence: 0.95,
        });
      }
    }

    // Check if there is a buried allergy conflict
    const allergyConflict = conflicts.find(c => c.kind === 'buried_allergy');

    if (allergiesFound.length > 0) {
      let answerText = `Your medical records confirm the following allergy history:\n\n` +
        hits.map(h => `• **${h.verbatimQuote}** (Recorded in *${h.documentId}*, Line ${h.lineNumber})`).join('\n');

      if (allergyConflict) {
        answerText += `\n\n⚠️ **CRITICAL AUDIT ALERT:** ${allergyConflict.description} Our safety engine has flagged this discrepancy for clinical review to ensure your surgical/care team has this on file.`;
        return {
          id: `QA-${Date.now()}`,
          question,
          answerText,
          citations: hits,
          confidence: 0.88,
          escalate: true,
          escalationReason: 'Buried allergy detected across records; care team notified.',
          conflictWarning: allergyConflict,
          aiDraftForClinician: `Patient queried allergy status. Verified history of ${allergiesFound.join(', ')}. Recommend updating master EHR to reconcile omission in recent discharge.`,
          clinicianStatus: 'pending_review',
          timestamp,
        };
      }

      return {
        id: `QA-${Date.now()}`,
        question,
        answerText,
        citations: hits,
        confidence: 0.94,
        escalate: false,
        clinicianStatus: 'auto_answered',
        timestamp,
      };
    }

    // No allergy records at all
    return {
      id: `QA-${Date.now()}`,
      question,
      answerText: 'No allergy records were found in your uploaded discharge summaries. Because unverified allergy status is a clinical hazard, this question has been escalated to your care team.',
      citations: [],
      confidence: 0.25,
      escalate: true,
      escalationReason: 'No allergy documentation found in records; cannot verify safely.',
      aiDraftForClinician: 'Patient asking about allergies. No allergy records found in uploaded documents. Please verify patient allergy history in hospital EHR.',
      clinicianStatus: 'pending_review',
      timestamp,
    };
  }

  // -------------------------------------------------------------
  // 2. DRUG INTERACTION CHECK (e.g., "Can I take Advil / Ibuprofen?")
  // -------------------------------------------------------------
  const bleedingConflict = conflicts.find(c => c.kind === 'drug_interaction');

  // Check if patient asks about an NSAID (Advil, Ibuprofen, Aleve, etc.)
  const resolvedQueryDrug = resolveDrug(q);

  if (resolvedQueryDrug && resolvedQueryDrug.drugClass === 'NSAID' && bleedingConflict) {
    const acDoc = bleedingConflict.sourceLines[0];
    return {
      id: `QA-${Date.now()}`,
      question,
      answerText: `🛑 **DO NOT TAKE ${resolvedQueryDrug.genericName.toUpperCase()} (${resolvedQueryDrug.brandNames.join('/') || 'NSAID'}).**\n\n` +
        `**Safety Alert:** Your medical records indicate you are currently taking an **anticoagulant (blood thinner)** (${acDoc.text}). Combining NSAIDs like ${resolvedQueryDrug.genericName} with anticoagulants creates a **severe risk of gastrointestinal and internal hemorrhage**.\n\n` +
        `This interaction has been automatically escalated to your physician for safe analgesic alternatives (such as acetaminophen).`,
      citations: [
        {
          documentId: acDoc.docId,
          documentType: acDoc.docType,
          lineNumber: acDoc.line,
          verbatimQuote: acDoc.text,
          confidence: 0.98,
        },
      ],
      confidence: 0.98,
      escalate: true,
      escalationReason: `Critical drug-drug contraindication: ${resolvedQueryDrug.genericName} + Anticoagulant bleeding risk.`,
      conflictWarning: bleedingConflict,
      aiDraftForClinician: `Patient asked if they can take ${resolvedQueryDrug.genericName}. Flagged contraindication with active anticoagulant therapy. Recommend advising acetaminophen ≤2000mg/day if pain management is indicated.`,
      clinicianStatus: 'pending_review',
      timestamp,
    };
  }

  // -------------------------------------------------------------
  // 3. MEDICATION SPECIFIC Q&A (Dose, Frequency, Discrepancies)
  // -------------------------------------------------------------
  for (const doc of docs) {
    for (const med of doc.medications) {
      const medName = med.name.toLowerCase();
      const brand = (med.brandName || '').toLowerCase();
      
      if (q.includes(medName) || (brand && q.includes(brand))) {
        // Check if there is a dose mismatch on this drug
        const doseConflict = conflicts.find(c => 
          c.kind === 'dose_mismatch' && c.description.toLowerCase().includes(medName)
        );

        const allMentions: QACitation[] = [];
        for (const d of docs) {
          for (const m of d.medications) {
            if (m.name.toLowerCase() === medName) {
              allMentions.push({
                documentId: d.documentId,
                documentType: d.documentType,
                lineNumber: m.sourceLine,
                verbatimQuote: m.verbatimQuote || `${m.name} ${m.dose} ${m.frequency}`,
                confidence: 0.92,
              });
            }
          }
        }

        if (doseConflict) {
          return {
            id: `QA-${Date.now()}`,
            question,
            answerText: `⚠️ **Conflicting Dosage Information in Your Records:**\n\n` +
              `Your records show differing dosages across visits for **${med.name.toUpperCase()}**:\n` +
              allMentions.map(m => `• **${m.verbatimQuote}** (*${m.documentId}*, Line ${m.lineNumber})`).join('\n') +
              `\n\nBecause this discrepancy appears without an explicit titration note, WeCare has routed this directly to your clinician rather than guessing your current dose.`,
            citations: allMentions,
            confidence: 0.45,
            escalate: true,
            escalationReason: `Dose mismatch on ${med.name}; human reconciliation mandatory.`,
            conflictWarning: doseConflict,
            aiDraftForClinician: `Patient asked for their dose of ${med.name}. Records show conflicting entries across visits (${allMentions.map(m => m.verbatimQuote).join(' vs ')}). Please clarify active prescribed maintenance regimen.`,
            clinicianStatus: 'pending_review',
            timestamp,
          };
        }

        // Clean grounded answer
        return {
          id: `QA-${Date.now()}`,
          question,
          answerText: `According to your medical records, you are prescribed **${med.name.toUpperCase()}**:\n\n` +
            allMentions.map(m => `• **${m.verbatimQuote}** (Source: *${m.documentId}*, Line ${m.lineNumber})`).join('\n'),
          citations: allMentions,
          confidence: 0.92,
          escalate: false,
          clinicianStatus: 'auto_answered',
          timestamp,
        };
      }
    }
  }

  // -------------------------------------------------------------
  // 4. INR / VITALS / LAB QUESTIONS
  // -------------------------------------------------------------
  if (q.includes('inr') || q.includes('target') || q.includes('blood pressure') || q.includes('creatinine')) {
    const hits: QACitation[] = [];

    for (const doc of docs) {
      if (doc.vitals?.inrTarget) {
        hits.push({
          documentId: doc.documentId,
          documentType: doc.documentType,
          lineNumber: 6,
          verbatimQuote: `INR Target Range: ${doc.vitals.inrTarget}`,
          confidence: 0.95,
        });
      }
    }

    if (hits.length > 0) {
      return {
        id: `QA-${Date.now()}`,
        question,
        answerText: `Your records specify the following target:\n\n` +
          hits.map(h => `• **${h.verbatimQuote}** (Recorded in *${h.documentId}*, Line ${h.lineNumber})`).join('\n') +
          `\n\n*Reminder:* Regular blood testing is required to maintain this therapeutic window.`,
        citations: hits,
        confidence: 0.95,
        escalate: false,
        clinicianStatus: 'auto_answered',
        timestamp,
      };
    }
  }

  // -------------------------------------------------------------
  // 5. UNGROUNDED OR HIGH-RISK CLINICAL QUESTION -> ESCALATE
  // -------------------------------------------------------------
  return {
    id: `QA-${Date.now()}`,
    question,
    answerText: `I could not locate clear, grounded clinical documentation for this question in your uploaded discharge summaries.\n\n` +
      `To ensure your medical safety and avoid unverified assumptions, this inquiry has been placed into your clinician's triage queue with an AI draft.`,
    citations: [],
    confidence: 0.18,
    escalate: true,
    escalationReason: 'No grounded evidence found in patient records; withheld to prevent hallucination.',
    aiDraftForClinician: `Patient asked: "${question}". No conclusive record was found in uploaded documentation. Please review and provide direct patient guidance.`,
    clinicianStatus: 'pending_review',
    timestamp,
  };
}
