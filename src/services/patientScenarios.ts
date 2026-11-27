import type { ClinicalDocument } from '../types/clinical';

export interface PatientScenario {
  id: string;
  name: string;
  age: number;
  gender: string;
  mrn: string;
  diagnosisSummary: string;
  keyHazardsSummary: string;
  documents: ClinicalDocument[];
}

export const PATIENT_SCENARIOS: PatientScenario[] = [
  {
    id: 'CASE-1-CARDIOLOGY',
    name: 'Eleanor Vance',
    age: 68,
    gender: 'Female',
    mrn: 'MRN-8842109',
    diagnosisSummary: 'Atrial Fibrillation, Osteoarthritis, DVT history',
    keyHazardsSummary: 'Lethal Bleeding Risk: Warfarin (Cardiology) + Ibuprofen 800mg (Orthopedics)',
    documents: [
      {
        documentId: 'DOC-2026-10-14-CARDIO',
        documentType: 'Inpatient Cardiology Discharge Summary',
        visitDate: '2026-10-14',
        facility: 'Metro Heart & Vascular Institute',
        clinician: 'Dr. Sarah Lin, MD, FACC',
        rawLines: [
          'METRO HEART & VASCULAR INSTITUTE — DISCHARGE SUMMARY',
          'Patient: Eleanor Vance | DOB: 1958-03-12 | MRN: 8842109',
          'Admission Date: 2026-10-09 | Discharge Date: 2026-10-14',
          'Primary Diagnosis: Non-valvular Atrial Fibrillation, Acute DVT Right Calf',
          'Secondary Diagnoses: Hypertension, Hyperlipidemia',
          'Allergies: Sulfa drugs (Hives, facial erythema)',
          'Discharge Medication 1: Warfarin (Coumadin) 5mg PO daily at 18:00',
          'Discharge Medication 2: Metoprolol Tartrate 25mg PO BID',
          'Discharge Medication 3: Atorvastatin 20mg PO nightly',
          'Clinical Laboratory: Target Therapeutic INR: 2.0 to 3.0 (Discharge INR: 2.4)',
          'Discharge Instructions: Strict caution: Patient is on systemic anticoagulation. Avoid all NSAIDs (ibuprofen, naproxen, aspirin) due to lethal bleeding risk. Use acetaminophen sparingly for pain.',
          'Follow-up: Anticoagulation Clinic in 7 days for INR draw.',
        ],
        medications: [
          {
            name: 'warfarin',
            brandName: 'Coumadin',
            dose: '5mg',
            parsedMg: 5,
            frequency: 'PO daily at 18:00',
            route: 'PO',
            sourceLine: 7,
            verbatimQuote: 'Warfarin (Coumadin) 5mg PO daily at 18:00',
          },
          {
            name: 'metoprolol',
            brandName: 'Lopressor',
            dose: '25mg',
            parsedMg: 25,
            frequency: 'PO BID',
            route: 'PO',
            sourceLine: 8,
            verbatimQuote: 'Metoprolol Tartrate 25mg PO BID',
          },
          {
            name: 'atorvastatin',
            brandName: 'Lipitor',
            dose: '20mg',
            parsedMg: 20,
            frequency: 'PO nightly',
            route: 'PO',
            sourceLine: 9,
            verbatimQuote: 'Atorvastatin 20mg PO nightly',
          },
        ],
        allergies: [
          {
            substance: 'Sulfa drugs',
            reaction: 'Hives, facial erythema',
            severity: 'HIGH',
            sourceLine: 6,
            verbatimQuote: 'Allergies: Sulfa drugs (Hives, facial erythema)',
          },
        ],
        diagnoses: ['Atrial Fibrillation', 'Deep Vein Thrombosis', 'Hypertension'],
        vitals: {
          bloodPressure: '128/78 mmHg',
          heartRate: 72,
          inrTarget: '2.0 - 3.0',
        },
        unclearLines: [],
      },
      {
        documentId: 'DOC-2026-11-02-ORTHO',
        documentType: 'Outpatient Orthopedic Clinical Note',
        visitDate: '2026-11-02',
        facility: 'Regional Orthopedic & Spine Center',
        clinician: 'Dr. Gregory Hayes, MD (Orthopedic Surgery)',
        rawLines: [
          'REGIONAL ORTHOPEDIC CENTER — OUTPATIENT CLINICAL ENCOUNTER',
          'Patient: Eleanor Vance | Encounter Date: 2026-11-02',
          'Chief Complaint: Worsening severe bilateral knee pain, right > left',
          'Physical Exam: Crepitus, moderate joint effusion, severe medial joint line tenderness',
          'Assessment: Advanced Osteoarthritis bilateral knees, Grade 3',
          'Plan & Prescription: Prescribed Ibuprofen (Motrin) 800mg PO TID with meals for pain and inflammation.',
          'Patient instructed to take consistently for 3 weeks prior to considering corticosteroid injection.',
          'Follow-up: 4 weeks for knee reassessment.',
        ],
        medications: [
          {
            name: 'ibuprofen',
            brandName: 'Motrin',
            dose: '800mg',
            parsedMg: 800,
            frequency: 'PO TID with meals',
            route: 'PO',
            sourceLine: 6,
            verbatimQuote: 'Prescribed Ibuprofen (Motrin) 800mg PO TID with meals for pain and inflammation.',
          },
        ],
        allergies: [],
        diagnoses: ['Bilateral Knee Osteoarthritis'],
        unclearLines: [],
      },
    ],
  },
  {
    id: 'CASE-2-DIABETES-ALLERGY',
    name: 'Marcus Thorne',
    age: 54,
    gender: 'Male',
    mrn: 'MRN-4491023',
    diagnosisSummary: 'Type 2 Diabetes, Inguinal Hernia, Penicillin Anaphylaxis',
    keyHazardsSummary: 'Buried Penicillin Anaphylaxis omitted in surgery note + Metformin 500mg vs 1000mg mismatch',
    documents: [
      {
        documentId: 'DOC-2024-04-12-ED',
        documentType: 'Emergency Department Visit Record',
        visitDate: '2024-04-12',
        facility: 'Valley Medical Center Emergency Services',
        clinician: 'Dr. Alan Miller, DO (Emergency Medicine)',
        rawLines: [
          'VALLEY MEDICAL CENTER — EMERGENCY VISIT SUMMARY',
          'Patient: Marcus Thorne | DOB: 1972-08-20 | MRN: 4491023',
          'Reason for Visit: Acute viral gastroenteritis with moderate dehydration',
          'ALLERGIES (CRITICAL): PENICILLIN — Severe Anaphylaxis with airway edema and wheezing (Required IM Epinephrine 2021). Avoid all beta-lactams.',
          'Current Medications: Metformin 500mg PO BID with morning and evening meals.',
          'Vital Signs: BP 134/82, HR 88, SpO2 99% on room air.',
          'Discharge Plan: IV hydration completed. Tolerating oral fluids. Resume baseline Metformin 500mg BID.',
        ],
        medications: [
          {
            name: 'metformin',
            brandName: 'Glucophage',
            dose: '500mg',
            parsedMg: 500,
            frequency: 'PO BID',
            route: 'PO',
            sourceLine: 5,
            verbatimQuote: 'Metformin 500mg PO BID with morning and evening meals.',
          },
        ],
        allergies: [
          {
            substance: 'Penicillin',
            reaction: 'Severe Anaphylaxis with airway edema and wheezing (Required Epinephrine)',
            severity: 'CRITICAL',
            sourceLine: 4,
            verbatimQuote: 'ALLERGIES (CRITICAL): PENICILLIN — Severe Anaphylaxis with airway edema and wheezing (Required IM Epinephrine 2021).',
          },
        ],
        diagnoses: ['Acute Gastroenteritis', 'Type 2 Diabetes Mellitus'],
        unclearLines: [],
      },
      {
        documentId: 'DOC-2026-09-28-SURGERY',
        documentType: 'Post-Operative Surgical Discharge Note',
        visitDate: '2026-09-28',
        facility: 'St. Luke Ambulatory Surgery Pavilion',
        clinician: 'Dr. Katherine Reed, MD (General Surgery)',
        rawLines: [
          'ST. LUKE AMBULATORY SURGERY — POST-OP DISCHARGE ORDERS',
          'Patient: Marcus Thorne | Date of Procedure: 2026-09-28',
          'Procedure: Left Inguinal Hernioplasty with Mesh Placement (Uncomplicated)',
          'Recorded Allergies: No Known Drug Allergies (NKDA) reported at bedside triage.',
          'Discharge Medication 1: Metformin 1000mg PO BID with meals (increased from home dose per patient report).',
          'Discharge Medication 2: Acetaminophen 500mg PO q6h PRN pain.',
          'Wound Care: Keep incision dry for 48 hours.',
        ],
        medications: [
          {
            name: 'metformin',
            brandName: 'Glucophage',
            dose: '1000mg',
            parsedMg: 1000,
            frequency: 'PO BID with meals',
            route: 'PO',
            sourceLine: 5,
            verbatimQuote: 'Metformin 1000mg PO BID with meals (increased from home dose per patient report).',
          },
          {
            name: 'acetaminophen',
            brandName: 'Tylenol',
            dose: '500mg',
            parsedMg: 500,
            frequency: 'PO q6h PRN pain',
            route: 'PO',
            sourceLine: 6,
            verbatimQuote: 'Acetaminophen 500mg PO q6h PRN pain.',
          },
        ],
        allergies: [],
        diagnoses: ['Left Inguinal Hernia status post repair'],
        unclearLines: [],
      },
    ],
  },
  {
    id: 'CASE-3-NEURO-UNCLEAR',
    name: 'Arthur Pendelton',
    age: 71,
    gender: 'Male',
    mrn: 'MRN-7201948',
    diagnosisSummary: 'Hypertension, Mild Cognitive Impairment, Transient Ischemia',
    keyHazardsSummary: 'Ambiguous prescription shorthand + Lisinopril titration query',
    documents: [
      {
        documentId: 'DOC-2026-08-15-NEURO',
        documentType: 'Outpatient Neurology Consultation',
        visitDate: '2026-08-15',
        facility: 'University Neurological Institute',
        clinician: 'Dr. Vikram Patel, MD, PhD',
        rawLines: [
          'UNIVERSITY NEUROLOGICAL INSTITUTE — CLINIC NOTE',
          'Patient: Arthur Pendelton | Encounter Date: 2026-08-15',
          'Neurological Evaluation: Normal cranial nerves, subtle memory recall lag.',
          'Active Regimen: Lisinopril 10mg PO daily in AM for essential hypertension.',
          'Allergies: None verified.',
          'Plan: Continue Lisinopril 10mg daily. Brain MRI scheduled.',
        ],
        medications: [
          {
            name: 'lisinopril',
            brandName: 'Zestril',
            dose: '10mg',
            parsedMg: 10,
            frequency: 'PO daily in AM',
            route: 'PO',
            sourceLine: 4,
            verbatimQuote: 'Lisinopril 10mg PO daily in AM for essential hypertension.',
          },
        ],
        allergies: [],
        diagnoses: ['Essential Hypertension', 'Mild Cognitive Impairment'],
        unclearLines: [],
      },
      {
        documentId: 'DOC-2026-11-10-URGENT',
        documentType: 'Urgent Care Encounter Summary',
        visitDate: '2026-11-10',
        facility: 'Eastside Immediate Care Clinic',
        clinician: 'Dr. Chloe Bennett, MD',
        rawLines: [
          'EASTSIDE IMMEDIATE CARE — WALK-IN NOTE',
          'Patient: Arthur Pendelton | Date: 2026-11-10',
          'Encounter: Patient presented with mild occipital headache and BP 158/92.',
          'Provider Instruction: Take 1-2 tabs prn ??? for bp spikes over 150.',
          'Added Medication: Lisinopril 20mg PO daily.',
          'Follow-up: Primary care within 5 days.',
        ],
        medications: [
          {
            name: 'lisinopril',
            brandName: 'Zestril',
            dose: '20mg',
            parsedMg: 20,
            frequency: 'PO daily',
            route: 'PO',
            sourceLine: 5,
            verbatimQuote: 'Lisinopril 20mg PO daily.',
          },
        ],
        allergies: [],
        diagnoses: ['Uncontrolled Hypertension spike'],
        unclearLines: [4],
      },
    ],
  },
];

/**
 * Parses user-pasted clinical text or uploaded file into a structured ClinicalDocument
 */
export function parseRawClinicalText(text: string, documentId: string): ClinicalDocument {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  const medications: any[] = [];
  const allergies: any[] = [];
  const unclearLines: number[] = [];

  const commonDrugs = ['warfarin', 'coumadin', 'ibuprofen', 'motrin', 'metformin', 'lisinopril', 'aspirin', 'amoxicillin', 'penicillin', 'atorvastatin'];

  lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    const lower = line.toLowerCase();

    // Check for medication mentions
    for (const d of commonDrugs) {
      if (lower.includes(d)) {
        const doseMatch = line.match(/([\d.]+\s*(mg|mcg|g))/i);
        medications.push({
          name: d,
          dose: doseMatch ? doseMatch[1] : 'Unspecified dose',
          parsedMg: doseMatch ? parseFloat(doseMatch[1]) : null,
          frequency: lower.includes('bid') ? 'BID' : lower.includes('tid') ? 'TID' : 'daily',
          sourceLine: lineNum,
          verbatimQuote: line,
        });
        break;
      }
    }

    // Check for allergies
    if (lower.includes('allerg') || lower.includes('reaction') || lower.includes('anaphylaxis')) {
      allergies.push({
        substance: lower.includes('penicillin') ? 'Penicillin' : lower.includes('sulfa') ? 'Sulfa' : 'Recorded Allergy',
        reaction: lower.includes('anaphylaxis') ? 'Anaphylaxis' : 'Adverse hypersensitivity',
        severity: lower.includes('anaphylaxis') ? 'CRITICAL' : 'HIGH',
        sourceLine: lineNum,
        verbatimQuote: line,
      });
    }

    // Check for illegible / ambiguous marks
    if (line.includes('???') || lower.includes('unclear') || lower.includes('illegible')) {
      unclearLines.push(lineNum);
    }
  });

  return {
    documentId,
    documentType: 'Custom Uploaded Clinical Document',
    visitDate: new Date().toISOString().split('T')[0],
    facility: 'Custom Patient Record',
    clinician: 'Attending Physician',
    rawLines: lines,
    medications,
    allergies,
    diagnoses: ['Extracted Clinical Record'],
    unclearLines,
  };
}
