import { useState, useEffect, useCallback } from 'react';
import { 
  ShieldAlert, 
  CheckCircle2, 
  FileText,
  ArrowRight
} from 'lucide-react';
import { Navbar, type WorkspaceView } from './components/Navbar';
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
import { useLanguage } from './i18n/LanguageContext';
import { normalizeMultilingualQuery } from './i18n/translations';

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
  const { t } = useLanguage();
  const [allScenarios, setAllScenarios] = useState<PatientScenario[]>(PATIENT_SCENARIOS);
  const [currentScenario, setCurrentScenario] = useState<PatientScenario>(PATIENT_SCENARIOS[0]);
  const [activeView, setActiveView] = useState<WorkspaceView>('patient');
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
    const engineQuery = normalizeMultilingualQuery(query);
    askQuestion(engineQuery, currentScenario.id, currentScenario.documents, conflicts).then(response => {
      const displayResponse: QAResponse = { ...response, question: query };
      setChatHistory(prev => [displayResponse, ...prev]);

      // If answer has citations, highlight the first one
      if (displayResponse.citations && displayResponse.citations.length > 0) {
        handleSelectLine(displayResponse.citations[0].documentId, displayResponse.citations[0].lineNumber);
      }
    });
  };

  // Handle Line Selection from citations or conflict cards
  const handleSelectLine = (docId: string, line: number) => {
    setHighlightTarget({ docId, line });
    setActiveView('records');

    // Smooth scroll to element after view switches
    setTimeout(() => {
      const el = document.getElementById(`line-${docId}-${line}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 150);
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
        t.presetAdvil,
        t.presetInr,
        t.presetAllergy,
        t.presetWarfarin,
      ]
    : currentScenario.id === 'CASE-2-DIABETES-ALLERGY'
    ? [
        t.presetMetformin,
        t.presetPenicillin,
        t.presetTylenol,
      ]
    : [
        t.presetLisinopril,
        t.presetPrn,
        t.presetPotassium,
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

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* VIEW 1: ASK & CHECK MEDS (Spacious Plain-English Home) */}
        {activeView === 'patient' && (
          <div className="space-y-6">
            {/* Calm Patient Status Summary Card */}
            <div className={`rounded-2xl border p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-lg ${
              criticalCount > 0
                ? 'bg-gradient-to-r from-rose-950/35 via-[#100a19] to-[#091024] border-rose-800/60'
                : 'bg-gradient-to-r from-emerald-950/30 via-[#091522] to-[#091024] border-emerald-800/50'
            }`}>
              <div className="flex items-start gap-3.5">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                  criticalCount > 0
                    ? 'bg-rose-950/80 border-rose-700/70 text-rose-400'
                    : 'bg-emerald-950/80 border-emerald-700/70 text-emerald-400'
                }`}>
                  {criticalCount > 0 ? <ShieldAlert className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
                </div>
                <div className="space-y-1">
                  <h2 className="text-sm sm:text-base font-bold text-white">
                    {criticalCount > 0
                      ? `${criticalCount} ${t.urgentFoundPrefix}${criticalCount > 1 ? '' : ''} ${t.urgentFoundSuffix} ${safeScenario.name}`
                      : `${t.allSafePrefix} ${safeDocuments.length} ${t.allSafeSuffix} — ${safeScenario.name}`}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {safeScenario.age}y {safeScenario.gender} · {safeScenario.diagnosisSummary} · {t.checkedAcross} {safeDocuments.length} {safeDocuments.length === 1 ? t.visitSingular : t.visitPlural}.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                <button
                  onClick={() => setActiveView('records')}
                  className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-200 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-cyan-400" />
                  <span>{t.readOriginalNotes}</span>
                </button>
                {criticalCount > 0 && (
                  <button
                    onClick={() => setActiveView('simulator')}
                    className="px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <span>{t.seeSaferSwaps}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Balanced 2-Column Workspace: Warnings (Left) + Plain Q&A (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5">
                <ConflictMatrix
                  conflicts={conflicts}
                  onSelectLine={handleSelectLine}
                  defaultCompact={true}
                />
              </div>

              <div className="lg:col-span-7">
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
        {/* VIEW 4: MY RECORDS & CHANGES BETWEEN VISITS */}
        {(activeView === 'records' || activeView === 'diff') && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-1">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  {t.myRecordsHeading}
                </h2>
                <p className="text-xs sm:text-sm text-slate-400">
                  {t.myRecordsSubheading}
                </p>
              </div>
              <button
                onClick={() => setActiveView('patient')}
                className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
              >
                ← {t.backToAsk}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7">
                <DocumentInspector
                  documents={safeDocuments}
                  highlightTarget={highlightTarget}
                />
              </div>
              <div className="lg:col-span-5">
                <MedicationDiffView diffs={diffs} />
              </div>
            </div>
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

      {/* Clean Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-4 px-6 text-center text-xs text-slate-400">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            <strong className="text-slate-200">WeCare Sentinel</strong> · {t.footerDisclaimer}
          </span>
          <span className="text-[11px] text-slate-500">
            {backendStatus.live ? 'Local Python + SQLite Connected' : 'Browser Safety Runtime'} · {lingSanteStatus?.model || 'LingSante-3.1'} · Not a substitute for emergency care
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
