import { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Activity, 
  GitCompare, 
  FileText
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

import { PATIENT_SCENARIOS, type PatientScenario } from './services/patientScenarios';
import { detectClinicalConflicts, diffVisits } from './services/conflictEngine';
import { answerClinicalQuery } from './services/qaEngine';
import { generateAuditCertificate } from './services/cryptoAudit';
import type { ClinicalDocument, Conflict, QAResponse, AuditCertificate } from './types/clinical';

export function App() {
  const [currentScenario, setCurrentScenario] = useState<PatientScenario>(PATIENT_SCENARIOS[0]);
  const [activeView, setActiveView] = useState<'patient' | 'clinician' | 'diff'>('patient');
  const [highlightTarget, setHighlightTarget] = useState<{ docId: string; line: number } | null>(null);

  // Modals
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isCertificateOpen, setIsCertificateOpen] = useState(false);
  const [isTourOpen, setIsTourOpen] = useState(false);

  // Computed state
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [certificate, setCertificate] = useState<AuditCertificate | null>(null);

  // Chat History
  const [chatHistory, setChatHistory] = useState<QAResponse[]>([]);

  // Recompute conflicts and certificate whenever currentScenario changes
  useEffect(() => {
    const detected = detectClinicalConflicts(currentScenario.documents);
    setConflicts(detected);

    // Initial pre-seeded Q&A demonstration for Case 1
    if (currentScenario.id === 'CASE-1-CARDIOLOGY') {
      const demoResponse = answerClinicalQuery(
        'Can I take Advil / Ibuprofen for my knee pain?',
        currentScenario.documents,
        detected
      );
      setChatHistory([demoResponse]);
    } else if (currentScenario.id === 'CASE-2-DIABETES-ALLERGY') {
      const demoResponse = answerClinicalQuery(
        'What dose of Metformin am I currently prescribed?',
        currentScenario.documents,
        detected
      );
      setChatHistory([demoResponse]);
    } else {
      setChatHistory([]);
    }

    // Generate initial certificate
    generateAuditCertificate(
      currentScenario.mrn,
      currentScenario.name,
      currentScenario.documents,
      detected
    ).then(cert => setCertificate(cert));
  }, [currentScenario]);

  // Handle Asking Question
  const handleAskQuestion = (query: string) => {
    const response = answerClinicalQuery(query, currentScenario.documents, conflicts);
    setChatHistory(prev => [response, ...prev]);

    // If answer has citations, highlight the first one
    if (response.citations && response.citations.length > 0) {
      handleSelectLine(response.citations[0].documentId, response.citations[0].lineNumber);
    }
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
      generateAuditCertificate(
        currentScenario.mrn,
        currentScenario.name,
        currentScenario.documents,
        conflicts,
        { name: 'Dr. Sarah Lin, MD', npi: '1849201948' }
      ).then(c => setCertificate(c));
    }
  };

  const diffs = diffVisits(currentScenario.documents);
  const criticalCount = conflicts.filter(c => c.severity === 'CRITICAL').length;
  const pendingCount = chatHistory.filter(i => i.clinicianStatus === 'pending_review').length;

  const presetQuestions = currentScenario.id === 'CASE-1-CARDIOLOGY'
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
      {/* Navigation Header */}
      <Navbar
        currentScenario={currentScenario}
        allScenarios={PATIENT_SCENARIOS}
        onSelectScenario={(s) => {
          setCurrentScenario(s);
          setHighlightTarget(null);
        }}
        activeView={activeView}
        setActiveView={setActiveView}
        onOpenUpload={() => setIsUploadOpen(true)}
        onOpenCertificate={() => setIsCertificateOpen(true)}
        onStartJudgeTour={() => setIsTourOpen(true)}
        criticalConflictCount={criticalCount}
        pendingEscalationsCount={pendingCount}
      />

      {/* Real-time Patient Safety Metrics Banner */}
      <section className="border-b border-slate-800/80 bg-slate-950/60 px-4 lg:px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="text-slate-400 flex items-center gap-1.5 font-sans">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Patient: <strong className="text-white">{currentScenario.name}</strong> ({currentScenario.mrn})
            </span>
            <span className="text-slate-600 hidden sm:inline">|</span>
            <span className="text-slate-400 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-cyan-400" />
              Records: <strong className="text-cyan-300">{currentScenario.documents.length} Encounters</strong>
            </span>
            <span className="text-slate-600 hidden sm:inline">|</span>
            <span className="text-slate-400 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
              Contradictions: <strong className={criticalCount > 0 ? "text-rose-400" : "text-emerald-400"}>
                {conflicts.length} ({criticalCount} Critical)
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-teal-400 bg-teal-950/80 border border-teal-800/60 px-2.5 py-0.5 rounded-full text-[11px] font-semibold flex items-center gap-1">
              <Activity className="w-3 h-3" /> Zero-Hallucination Gating
            </span>
            <button
              onClick={() => setActiveView('diff')}
              className="text-xs text-slate-400 hover:text-cyan-300 flex items-center gap-1 underline underline-offset-2 transition-colors cursor-pointer"
            >
              <GitCompare className="w-3 h-3" /> View Visit Diff ({diffs.length})
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 space-y-6">
        {activeView === 'patient' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Source Documents Inspector (5 cols) */}
            <div className="lg:col-span-5 space-y-4">
              <DocumentInspector
                documents={currentScenario.documents}
                highlightTarget={highlightTarget}
              />
            </div>

            {/* Right Column: Contradictions & Patient Q&A (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Conflict Alert Matrix */}
              <ConflictMatrix
                conflicts={conflicts}
                onSelectLine={handleSelectLine}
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
        )}

        {activeView === 'clinician' && (
          <div className="space-y-6">
            <ClinicianReviewQueue
              queueItems={chatHistory}
              onApproveDraft={handleApproveDraft}
              onOpenCertificate={() => setIsCertificateOpen(true)}
              patientName={currentScenario.name}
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

        {activeView === 'diff' && (
          <div className="space-y-6">
            <MedicationDiffView diffs={diffs} />
            <DocumentInspector
              documents={currentScenario.documents}
              highlightTarget={highlightTarget}
            />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-4 px-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            WeCare Sentinel · Built for <strong className="text-slate-300">SLAY HACKS 2026</strong> (AI Healthcare & Responsible AI Track)
          </span>
          <span className="font-mono text-[11px] text-cyan-500/80">
            Decision Support & Safety Audit · Citation-Bound Provenance
          </span>
        </div>
      </footer>

      {/* Modals */}
      {certificate && (
        <AuditCertificateModal
          certificate={certificate}
          isOpen={isCertificateOpen}
          onClose={() => setIsCertificateOpen(false)}
        />
      )}

      <UploadDocumentModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onAddDocument={handleAddDocument}
      />

      <JudgeTourModal
        isOpen={isTourOpen}
        onClose={() => setIsTourOpen(false)}
        onJumpToScenario={(scenId) => {
          const found = PATIENT_SCENARIOS.find(s => s.id === scenId);
          if (found) setCurrentScenario(found);
        }}
        onSimulateQuestion={handleAskQuestion}
      />
    </div>
  );
}

export default App;
