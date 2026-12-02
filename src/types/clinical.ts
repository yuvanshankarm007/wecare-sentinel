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
  loopReport?: LoopExecutionReport;
}

export interface LoopCycleTrace {
  cycleIndex: number;
  phase: 'ACTOR_PROPOSAL' | 'CRITIC_CITATION_AUDIT' | 'TEMPORAL_PRECEDENCE_RESOLVER' | 'ADVERSARIAL_SAFETY_INTERLOCK' | 'CONVERGED';
  status: 'PASSED' | 'CORRECTION_APPLIED' | 'FLAGGED_CRITICAL' | 'CONVERGED';
  confidenceScore: number;
  hallucinationRiskPct: number;
  criticReflection: string;
  claimsVerified: string[];
  correctionsApplied: string[];
  timestamp: string;
}

export interface LoopExecutionReport {
  patientId: string;
  totalCycles: number;
  initialConfidence: number;
  finalConfidence: number;
  confidenceGain: number;
  convergenceStatus: 'CONVERGED' | 'SAFETY_HALT' | 'ESCALATED';
  temporalReconciliations: string[];
  falsePositivesEliminated: number;
  unsupportedClaimsCulled: number;
  safetyInterlocksArmed: string[];
  cycles: LoopCycleTrace[];
  loopProvenanceHash: string;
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

export interface QNXTelemetry {
  status: 'DISPENSING' | 'SAFE_STOPPED' | 'HARD_LOCKED_CONTRADICTION' | 'FAILSAFE_TIMEOUT';
  flow_rate_ml_hr: number;
  target_flow_rate_ml_hr: number;
  kernel_jitter_us: number;
  last_heartbeat_ms_ago: number;
  watchdog_interval_ms: number;
  active_medication: string;
  safety_interlock_tripped: boolean;
  trip_reason?: string;
  trip_latency_us?: number;
  device_path: string;
  rtos_target: string;
  carrier_freq_hz: number;
  heartbeat_active: boolean;
  connection_mode: string;
}

export interface CoTStep {
  step_number: number;
  title: string;
  reasoning: string;
  clinical_evidence: string;
  citation_doc_id?: string;
  citation_line?: number;
  confidence_score: number;
}

export interface ReActToolCall {
  tool_name: string;
  arguments: Record<string, any>;
  observation: Record<string, any>;
  execution_time_ms: number;
}

export interface ReActStep {
  step_index: number;
  thought: string;
  action?: ReActToolCall;
  observation_summary?: string;
  reflection: string;
}

export interface ToTNode {
  node_id: string;
  parent_id?: string;
  depth: number;
  hypothesis_title: string;
  clinical_rationale: string;
  evaluation_score: number;
  status: 'OPTIMAL_PATH' | 'PRUNED' | 'EXPLORED' | 'ROOT';
  pruning_reason?: string;
  children_ids: string[];
}

export interface CognitiveReasoningReport {
  patient_id: string;
  patient_name: string;
  query: string;
  timestamp: string;
  cot_steps: CoTStep[];
  react_steps: ReActStep[];
  tot_nodes: ToTNode[];
  optimal_tot_path_ids: string[];
  final_verdict: string;
  confidence_level: number;
  qnx_interlock_armed: boolean;
  provenance_hash: string;
}

export interface GoTNode {
  node_id: string;
  thought_type: 'EXTRACT' | 'PHARMACOKINETIC' | 'ORGAN_LOAD' | 'AGGREGATE' | 'DECISION' | 'LOOPBACK';
  label: string;
  content: string;
  incoming_edges: string[];
  confidence: number;
  is_merged: boolean;
  merged_sources: string[];
}

export interface GoTEdge {
  from_node: string;
  to_node: string;
  relationship: string;
  is_feedback_loop: boolean;
}

export interface MCTSNode {
  node_id: string;
  parent_id?: string;
  action_description: string;
  visits: number;
  value_q: number;
  ucb1_score: number;
  clinical_rollout_outcome: string;
  is_pruned: boolean;
  children_ids: string[];
}

export interface MetacognitiveAudit {
  anchoring_bias_risk_pct: number;
  availability_heuristic_risk_pct: number;
  premature_closure_risk_pct: number;
  epistemic_uncertainty_score: number;
  cognitive_depth_allocated: 'FAST_HEURISTIC' | 'DELIBERATIVE_SYSTEM_2' | 'DEEP_MCTS_EXPLORATION';
  metacognitive_reflection: string;
  bias_mitigation_applied: string;
}

export interface BoTTemplate {
  template_id: string;
  name: string;
  clinical_domain: string;
  reasoning_pattern: string;
  instantiated_rules: string[];
  applicability_score: number;
}

export interface SelfRAGTokenStep {
  step_index: number;
  trigger_token: '[Retrieve]' | '[IsRel:High]' | '[IsRel:Med]' | '[IsSup:Direct]' | '[IsUse:Critical]' | '[NoRetrieve]';
  rationale: string;
  retrieved_chunk?: string;
  relevance_score: number;
  groundedness_score: number;
}

export interface AdvancedReasoningReport {
  patient_id: string;
  timestamp: string;
  active_chains: string[];
  got_nodes: GoTNode[];
  got_edges: GoTEdge[];
  mcts_tree: MCTSNode[];
  optimal_mcts_path: string[];
  metacognitive_audit: MetacognitiveAudit;
  matched_bot_templates: BoTTemplate[];
  self_rag_trace: SelfRAGTokenStep[];
  meta_synthesis_verdict: string;
  unified_confidence: number;
  reasoning_provenance_hash: string;
}



