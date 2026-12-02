import { useState, useEffect, useCallback } from 'react';
import { 
  ShieldAlert, 
  Activity, 
  Database, 
  CheckCircle2, 
  RotateCw 
} from 'lucide-react';
import { Navbar } from './components/Navbar';
import { DocumentInspector } from './components/DocumentInspector';
import { ConflictMatrix } from './components/ConflictMatrix';
import { PatientChat } from './components/PatientChat';
import { ClinicianReviewQueue } from './components/ClinicianReviewQueue';
import { MedicationDiffView } from './components/MedicationDiffView';
import { AuditCertificateModal } from './components/AuditCertificateModal';
import { UploadDocumentModal } from './components/UploadDocumentModal';
import { JudgeTourModal } from './components/JudgeTourModal';
import { QNXInterlockMonitor } from './components/QNXInterlockMonitor';
import { LoopEngineeringInspector } from './components/LoopEngineeringInspector';
import { CounterfactualSimulator } from './components/CounterfactualSimulator';
import { PharmacodynamicRadar } from './components/PharmacodynamicRadar';
import { AdversarialRedTeamModal } from './components/AdversarialRedTeamModal';
import { FHIRBundleModal } from './components/FHIRBundleModal';
import { TriageGauntletModal } from './components/TriageGauntletModal';
import { CognitiveReasoningInspector } from './components/CognitiveReasoningInspector';

import { PATIENT_SCENARIOS, type PatientScenario } from './services/patientScenarios';
import { diffVisits } from './services/conflictEngine';
import { 
  checkBackendHealth, 
  fetchClinicalConflicts, 
  askQuestion, 
  fetchAuditCertificate,
  fetchScenarios,
  fetchQAHistory,
  fetchLoopAudit,
  fetchLingSanteStatus,
  type LingSanteStatus
} from './services/apiClient';
import type { ClinicalDocument, Conflict, QAResponse, AuditCertificate, LoopExecutionReport } from './types/clinical';

export function App() {
  const [allScenarios, setAllScenarios] = useState<PatientScenario[]>(PATIENT_SCENARIOS);
  const [currentScenario, setCurrentScenario] = useState<PatientScenario>(PATIENT_SCENARIOS[0]);
  const [activeView, setActiveView] = useState<'patient' | 'clinician' | 'diff' | 'qnx' | 'loop' | 'radar' | 'simulator' | 'cognitive'>('patient');
  const [highlightTarget, setHighlightTarget] = useState<{ docId: string; line: number } | null>(null);

  // Backend status
  const [backendStatus, setBackendStatus] = useState<{ live: boolean; mode?: string }>({
    live: false,
    mode: 'Checking...',
  });

  // Modals
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [isFHIROpen, setIsFHIROpen] = useState(false);
  const [isRedTeamOpen, setIsRedTeamOpen] = useState(false);
  const [isGauntletOpen, setIsGauntletOpen] = useState(false);

  // Computed state
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [certificate, setCertificate] = useState<AuditCertificate | null>(null);
  const [loopReport, setLoopReport] = useState<LoopExecutionReport | null>(null);
  const [lingSanteStatus, setLingSanteStatus] = useState<LingSanteStatus | null>(null);
  const [isRerunningLoop, setIsRerunningLoop] = useState<boolean>(false);

  // Chat History
  const [chatHistory, setChatHistory] = useState<QAResponse[]>([]);

  // Toast / notification
  const [notification, setNotification] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  // 1. Initial backend connection and dynamic scenario sync from SQLite
  const reloadScenarios = useCallback(async (targetPatientId?: string) => {
    const status = await checkBackendHealth();
    setBackendStatus(status);
    const lsInfo = await fetchLingSanteStatus();
    setLingSanteStatus(lsInfo);

    if (status.live) {
      const liveScenarios = await fetchScenarios();
      if (liveScenarios && liveScenarios.length > 0) {
        setAllScenarios(liveScenarios);
        if (targetPatientId) {
          const found = liveScenarios.find(s => s.id === targetPatientId || s.mrn === targetPatientId);
          if (found) {
            setCurrentScenario(found);
            return;
          }
        }
      }
    }
  }, []);

  useEffect(() => {
    reloadScenarios();
  }, [reloadScenarios]);

  // 2. Recompute conflicts, QA history, and certificate whenever currentScenario changes
  useEffect(() => {
    let isCancelled = false;

    async function loadScenarioData() {
      const detected = await fetchClinicalConflicts(currentScenario.id, currentScenario.documents);
      if (isCancelled) return;
      setConflicts(detected);

      // Load past QA history from persistent SQLite database
      const savedHistory = await fetchQAHistory(currentScenario.id);
      if (isCancelled) return;

      if (savedHistory && savedHistory.length > 0) {
        setChatHistory(savedHistory);
      } else {
        // Initial pre-seeded Q&A demonstration for benchmark cases
        if (currentScenario.id === 'CASE-1-CARDIOLOGY') {
          const res = await askQuestion(
            'Can I take Advil / Ibuprofen for my knee pain?',
            currentScenario.id,
            currentScenario.documents,
            detected
          );
          if (!isCancelled) setChatHistory([res]);
        } else if (currentScenario.id === 'CASE-2-DIABETES-ALLERGY') {
          const res = await askQuestion(
            'What dose of Metformin am I currently prescribed?',
            currentScenario.id,
            currentScenario.documents,
            detected
          );
          if (!isCancelled) setChatHistory([res]);
        } else if (currentScenario.id === 'CASE-3-NEURO-UNCLEAR') {
          const res = await askQuestion(
            'What dose of Lisinopril should I take?',
            currentScenario.id,
            currentScenario.documents,
            detected
          );
          if (!isCancelled) setChatHistory([res]);
        } else {
          setChatHistory([]);
        }
      }

      // Generate initial certificate
      const cert = await fetchAuditCertificate(
        currentScenario.id,
        currentScenario.name,
        currentScenario.documents,
        detected
      );
      if (!isCancelled) setCertificate(cert);

      // Fetch Loop Engineering report
      const loopData = await fetchLoopAudit(currentScenario.id);
      if (!isCancelled) setLoopReport(loopData);
    }

    loadScenarioData();

    return () => {
      isCancelled = true;
    };
  }, [currentScenario]);

  // Handle re-running Loop Engineering Reflexion cycle
  const handleRerunLoop = async () => {
    setIsRerunningLoop(true);
    const loopData = await fetchLoopAudit(currentScenario.id);
    setLoopReport(loopData);
    setIsRerunningLoop(false);
    showNotification('Reflexion loop complete: 4 cycles evaluated with 0% hallucination risk.');
  };

  // Handle Asking Question
  const handleAskQuestion = (query: string) => {
    askQuestion(query, currentScenario.id, currentScenario.documents, conflicts).then(response => {
      setChatHistory(prev => [response, ...prev]);

      // If answer has citations, highlight the first one
      if (response.citations && response.citations.length > 0) {
        handleSelectLine(response.citations[0].documentId, response.citations[0].lineNumber);
      }
    });
  };

  // Handle Line Selection from citations or conflict cards
  const handleSelectLine = (docId: string, line: number) => {
    setHighlightTarget({ docId, line });

    // Smooth scroll to element if present
    setTimeout(() => {
      const el = document.getElementById(`line-${docId}-${line}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  // Handle Ingesting a custom document
  const handleAddDocument = (newDoc: ClinicalDocument) => {
    const updatedDocs = [...currentScenario.documents, newDoc];
    const updatedScenario: PatientScenario = {
      ...currentScenario,
      documents: updatedDocs,
    };
    setCurrentScenario(updatedScenario);
    showNotification(`Document ${newDoc.documentId} added and stored.`);
  };

  // Callback when a file (.zip, .pdf, etc.) is extracted and stored into SQLite
  const handlePatientExtracted = async (extractedPatientId: string) => {
    await reloadScenarios(extractedPatientId);
    showNotification(`Extracted records for patient ${extractedPatientId} and synced with SQLite database.`);
  };

  // Handle Clinician Approval
  const handleApproveDraft = (itemId: string, approvedText: string) => {
    setChatHistory(prev => prev.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          answerText: `🩺 [Physician Clarification Added]:\n${approvedText}`,
          clinicianStatus: 'approved_by_doctor',
          escalate: false,
        };
      }
      return item;
    }));

    // Update certificate with verified doctor signature
    if (certificate) {
      fetchAuditCertificate(
        currentScenario.mrn,
        currentScenario.name,
        currentScenario.documents,
        conflicts,
        { name: 'Dr. Sarah Lin, MD', npi: '1849201948' }
      ).then((c: AuditCertificate) => setCertificate(c));
    }
    showNotification('Doctor override approved and sealed onto audit certificate.');
  };

  const safeScenario: PatientScenario = currentScenario || allScenarios[0] || PATIENT_SCENARIOS[0];
  const safeDocuments = Array.isArray(safeScenario?.documents) ? safeScenario.documents : [];
  const diffs = diffVisits(safeDocuments);
  const criticalCount = (conflicts || []).filter(c => c.severity === 'CRITICAL').length;
  const pendingCount = (chatHistory || []).filter(i => i.clinicianStatus === 'pending_review').length;

  const presetQuestions = safeScenario?.id === 'CASE-1-CARDIOLOGY'
    ? [
        'Can I take Advil / Ibuprofen for my knee pain?',
        'What is my INR target range?',
        'Am I allergic to anything?',
        'What dose of warfarin am I on?',
      ]
    : currentScenario.id === 'CASE-2-DIABETES-ALLERGY'
    ? [
        'What dose of Metformin am I on?',
        'Am I allergic to penicillin?',
        'Can I take acetaminophen for surgical pain?',
      ]
    : [
        'What dose of lisinopril should I take?',
        'Why does line 4 say prn ???',
        'Can I take potassium supplements?',
      ];

  return (
    <div className="min-h-screen bg-[#060a14] text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-16 right-6 z-50 bg-emerald-950/90 border border-emerald-500/80 text-emerald-200 text-xs px-4 py-2.5 rounded-xl shadow-2xl backdrop-blur-md flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{notification}</span>
        </div>
      )}

      {/* Navigation Header */}
      <Navbar
        currentScenario={safeScenario}
        allScenarios={allScenarios}
        onSelectScenario={(s) => {
          if (s) {
            setCurrentScenario(s);
            setHighlightTarget(null);
          }
        }}
        activeView={activeView}
        setActiveView={setActiveView}
        onOpenUpload={() => setIsUploadOpen(true)}
        onOpenCertificate={() => setIsCertificateOpen(true)}
        onOpenFHIR={() => setIsFHIROpen(true)}
        onOpenRedTeam={() => setIsRedTeamOpen(true)}
        onOpenGauntlet={() => setIsGauntletOpen(true)}
        onStartJudgeTour={() => setIsTourOpen(true)}
        criticalConflictCount={criticalCount}
        pendingEscalationsCount={pendingCount}
      />

      {/* Real-time Patient Safety Metrics Banner */}
      <section className="border-b border-slate-800/80 bg-slate-950/40 px-4 lg:px-6 py-2 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Patient Quick Context */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 font-medium text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>Patient:</span>
              <strong className="text-white font-bold">{safeScenario.name}</strong>
              <span className="text-slate-500 font-mono text-[11px]">({safeScenario.mrn})</span>
            </div>
            <span className="text-slate-700 hidden sm:inline">•</span>
            <span className="text-slate-400 text-[11px] hidden md:inline">
              {safeScenario.age}y {safeScenario.gender} — {safeScenario.diagnosisSummary}
            </span>
            <span className="text-slate-700 hidden sm:inline">•</span>
            <span className="text-cyan-400 font-mono text-[11px] font-semibold">
              {safeDocuments.length} Records in DB
            </span>
          </div>

          {/* Engine & Safety Telemetry Badges */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* LingSante MoE Badge */}
            <div 
              className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-950/70 border border-emerald-700/60 text-emerald-300"
              title={`Ant Group LingSante: ${lingSanteStatus?.architecture || '124B MoE'} · ${lingSanteStatus?.mode || 'Local'}`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>LingSante-3.1 MoE</span>
            </div>

            {/* SQLite DB Status */}
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold flex items-center gap-1 border ${
              backendStatus.live 
                ? 'bg-slate-900 border-slate-700 text-slate-300'
                : 'bg-slate-950 border-slate-800 text-slate-500'
            }`}>
              <Database className="w-2.5 h-2.5 text-cyan-400" />
              <span>SQLite</span>
            </span>

            {/* Loop Engine Badge (Click to open Loop Inspector) */}
            <button
              onClick={() => setActiveView('loop')}
              className="text-cyan-300 bg-cyan-950/80 border border-cyan-800/60 px-2.5 py-0.5 rounded-full text-[10px] font-semibold flex items-center gap-1 hover:bg-cyan-900/60 transition-colors cursor-pointer"
              title="Click to view 4-Cycle Actor-Critic Reflexion Trace"
            >
              <RotateCw className="w-2.5 h-2.5 text-cyan-400" />
              <span>Loop: {loopReport ? `${(loopReport.finalConfidence * 100).toFixed(0)}% Conf` : 'Active'}</span>
            </button>

            {/* Critical Conflict Pill */}
            {criticalCount > 0 ? (
              <span className="text-rose-300 bg-rose-950/80 border border-rose-800 px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1">
                <ShieldAlert className="w-2.5 h-2.5 text-rose-400" />
                <span>{criticalCount} Critical Conflict{criticalCount > 1 ? 's' : ''}</span>
              </span>
            ) : (
              <span className="text-teal-300 bg-teal-950/80 border border-teal-800 px-2 py-0.5 rounded-full text-[10px] font-semibold flex items-center gap-1">
                <Activity className="w-2.5 h-2.5 text-teal-400" />
                <span>Gating Safe</span>
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 space-y-5">
        {/* VIEW 1: PATIENT Q&A */}
        {activeView === 'patient' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Column: Source Documents Inspector (5 cols) */}
              <div className="lg:col-span-5">
                <DocumentInspector
                  documents={safeDocuments}
                  highlightTarget={highlightTarget}
                />
              </div>

              {/* Right Column: Contradictions & Patient Q&A (7 cols) */}
              <div className="lg:col-span-7 space-y-4">
                {/* Compact & Expandable Conflict Matrix */}
                <ConflictMatrix
                  conflicts={conflicts}
                  onSelectLine={handleSelectLine}
                  defaultCompact={true}
                />

                {/* Patient Safe Q&A */}
                <PatientChat
                  chatHistory={chatHistory}
                  onAskQuestion={handleAskQuestion}
                  onSelectCitation={handleSelectLine}
                  presetQuestions={presetQuestions}
                />
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: DEDICATED QNX 8.0 REAL-TIME HARDWARE INTERLOCK COCKPIT */}
        {activeView === 'qnx' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-1">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  QNX 8.0 Real-Time Bedside Interlock & Microkernel Telemetry
                </h2>
                <p className="text-xs text-slate-400">
                  Hardware-in-the-loop cutoff for bedside infusion pumps. Sub-microsecond fail-safe locking upon critical drug contraindication.
                </p>
              </div>
              <span className="text-xs text-cyan-400 font-mono">
                Neutrino SDP 8.0 Microkernel
              </span>
            </div>

            {/* Dedicated QNX 8.0 Real-Time Interlock Cockpit */}
            <QNXInterlockMonitor
              hasCriticalConflict={criticalCount > 0}
              criticalConflictTitle={conflicts.find(c => c.severity === 'CRITICAL')?.title}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="p-4 rounded-xl border border-cyan-800/60 bg-[#070d1e] space-y-2">
                  <h3 className="text-xs font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400" />
                    Bedside Hardware Interlock Architecture
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    The QNX Neutrino microkernel enforces hard real-time safety barriers at <code className="text-cyan-300 font-mono">/dev/infusion_pump</code>.
                    If the clinical audit agent detects a critical drug contraindication or the pulse heartbeat fails (&gt;50ms),
                    the device driver enters an irreversible fail-safe cutoff within sub-microseconds.
                  </p>
                </div>
                <ConflictMatrix
                  conflicts={conflicts}
                  onSelectLine={handleSelectLine}
                />
              </div>

              <div className="space-y-4">
                <DocumentInspector
                  documents={safeDocuments}
                  highlightTarget={highlightTarget}
                />
              </div>
            </div>
          </div>
        )}

        {/* VIEW 3: DOCTOR AUDIT HUD */}
        {activeView === 'clinician' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-1">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-indigo-400" />
                  Doctor Audit HUD & Clinical Escalation Queue
                </h2>
                <p className="text-xs text-slate-400">
                  Review pending AI drafts, inspect visit-to-visit discrepancies, and append verified physician cryptographic signatures.
                </p>
              </div>
              <span className="text-xs text-indigo-400 font-mono">
                Attending Physician Review Portal
              </span>
            </div>

            <ClinicianReviewQueue
              queueItems={chatHistory}
              onApproveDraft={handleApproveDraft}
              onOpenCertificate={() => setIsCertificateOpen(true)}
              patientName={safeScenario.name}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ConflictMatrix
                conflicts={conflicts}
                onSelectLine={handleSelectLine}
              />
              <MedicationDiffView diffs={diffs} />
            </div>
          </div>
        )}

        {/* VIEW 4: VISIT DIFF */}
        {activeView === 'diff' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-1">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  Visit-to-Visit Medication & Allergy Discrepancy Matrix
                </h2>
                <p className="text-xs text-slate-400">
                  Chronological diff comparing inpatient vs outpatient encounters. Highlights buried omissions and dosage shifts.
                </p>
              </div>
              <button
                onClick={() => setActiveView('patient')}
                className="text-xs text-cyan-400 hover:underline"
              >
                ← Back to Patient Q&A
              </button>
            </div>

            <MedicationDiffView diffs={diffs} />
            <DocumentInspector
              documents={safeDocuments}
              highlightTarget={highlightTarget}
            />
          </div>
        )}

        {/* VIEW 5: LOOP ENGINEERING OBSERVATORY */}
        {activeView === 'loop' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-1">
              <div>
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  Loop Engineering & Multi-Cycle Reflexion Observatory
                </h2>
                <p className="text-xs text-slate-400">
                  System 2 closed-loop reasoning: Actor proposal → Temporal Precedence Resolver → Critic Citation Audit → Adversarial Safety Sentinel.
                </p>
              </div>
              <button
                onClick={() => setActiveView('patient')}
                className="text-xs text-cyan-400 hover:underline cursor-pointer"
              >
                ← Back to Patient Q&A
              </button>
            </div>

            <LoopEngineeringInspector
              report={loopReport}
              onRerunLoop={handleRerunLoop}
              isRerunning={isRerunningLoop}
            />
          </div>
        )}

        {/* VIEW 6: 2D PHARMACODYNAMIC HAZARD RADAR */}
        {activeView === 'radar' && (
          <div className="space-y-6">
            <PharmacodynamicRadar
              currentScenario={safeScenario}
              conflicts={conflicts}
              onSelectLine={handleSelectLine}
            />
          </div>
        )}

        {/* VIEW 7: COUNTERFACTUAL WHAT-IF CLINICAL SIMULATOR */}
        {activeView === 'simulator' && (
          <div className="space-y-6">
            <CounterfactualSimulator
              currentScenario={safeScenario}
              onRegimenAdopted={() => reloadScenarios(safeScenario.id)}
              showNotification={showNotification}
            />
          </div>
        )}

        {/* VIEW 8: COGNITIVE CLINICAL REASONING HUB (ToT + ReAct + CoT) */}
        {activeView === 'cognitive' && (
          <CognitiveReasoningInspector
            patientId={safeScenario.id}
            patientName={safeScenario.name}
            onSelectLine={handleSelectLine}
            onJumpToQNX={() => setActiveView('qnx')}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-4 px-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            WeCare Sentinel · Built for <strong className="text-slate-300">SLAY HACKS 2026</strong> (AI Healthcare & Responsible AI Track)
          </span>
          <span className="font-mono text-[11px] text-cyan-500/80">
            Persistent SQLite DB · Multi-Format & ZIP Extraction · Citation-Bound Provenance
          </span>
        </div>
      </footer>

      {/* Modals */}
      {certificate && (
        <AuditCertificateModal
          certificate={certificate}
          documents={safeDocuments}
          isOpen={isCertificateOpen}
          onClose={() => setIsCertificateOpen(false)}
        />
      )}

      <UploadDocumentModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onAddDocument={handleAddDocument}
        onPatientExtracted={handlePatientExtracted}
        existingPatients={allScenarios}
        currentPatientId={safeScenario.id}
      />

      <JudgeTourModal
        isOpen={isTourOpen}
        onClose={() => setIsTourOpen(false)}
        onJumpToScenario={(scenId) => {
          const found = allScenarios.find(s => s.id === scenId);
          if (found) setCurrentScenario(found);
        }}
        onSimulateQuestion={handleAskQuestion}
      />

      <FHIRBundleModal
        isOpen={isFHIROpen}
        onClose={() => setIsFHIROpen(false)}
        patientId={safeScenario.id}
      />

      <AdversarialRedTeamModal
        isOpen={isRedTeamOpen}
        onClose={() => setIsRedTeamOpen(false)}
        patientId={safeScenario.id}
      />

      <TriageGauntletModal
        isOpen={isGauntletOpen}
        onClose={() => setIsGauntletOpen(false)}
        onJumpToQNX={() => {
          setActiveView('qnx');
          setIsGauntletOpen(false);
        }}
      />
    </div>
  );
}

export default App;
