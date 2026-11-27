export type ConflictSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type ConflictKind = 
  | 'dose_mismatch'
  | 'buried_allergy'
  | 'drug_interaction'
  | 'contraindication'
  | 'unclear_instruction';

export interface Medication {
  name: string;
  brandName?: string;
  dose: string;
  parsedMg?: number;
  frequency: string;
  route?: string;
  sourceLine: number;
  verbatimQuote: string;
}

export interface Allergy {
  substance: string;
  reaction?: string;
  severity: ConflictSeverity;
  sourceLine: number;
  verbatimQuote: string;
}

export interface ClinicalDocument {
  documentId: string;
  documentType: string;
  visitDate: string;
  facility: string;
  clinician: string;
  rawLines: string[];
  medications: Medication[];
  allergies: Allergy[];
  diagnoses: string[];
  vitals?: {
    bloodPressure?: string;
    heartRate?: number;
    inrTarget?: string;
    creatinine?: number;
  };
  unclearLines: number[];
}

export interface ConflictSourceLine {
  docId: string;
  docType: string;
  line: number;
  text: string;
}

export interface Conflict {
  id: string;
  kind: ConflictKind;
  severity: ConflictSeverity;
  title: string;
  description: string;
  sourceDocA: string;
  sourceDocB?: string;
  sourceLines: ConflictSourceLine[];
  clinicalRiskExplanation: string;
  recommendedAction: string;
  resolved?: boolean;
}

export interface QACitation {
  documentId: string;
  documentType: string;
  lineNumber: number;
  verbatimQuote: string;
  confidence: number;
}

export interface QAResponse {
  id: string;
  question: string;
  answerText: string;
  citations: QACitation[];
  confidence: number;
  escalate: boolean;
  escalationReason?: string;
  conflictWarning?: Conflict;
  aiDraftForClinician?: string;
  clinicianStatus: 'auto_answered' | 'pending_review' | 'approved_by_doctor' | 'overridden_by_doctor';
  timestamp: string;
  doctorNotes?: string;
}

export interface MedicationDiff {
  drug: string;
  previousDose: string;
  currentDose: string;
  status: 'increased' | 'decreased' | 'discontinued' | 'newly_added';
  sourceDocs: string[];
}

export interface AuditCertificate {
  certificateId: string;
  patientId: string;
  patientName: string;
  documentHashSha256: string;
  conflictHashSha256: string;
  auditTimestamp: string;
  conflictsDetected: number;
  criticalFlagsCount: number;
  gatingPassed: boolean;
  signingClinician?: {
    name: string;
    npi: string;
    timestamp: string;
    status: 'VERIFIED_SIGNATURE';
  };
}
