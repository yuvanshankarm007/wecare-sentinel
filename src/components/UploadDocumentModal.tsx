import React, { useState, useRef } from 'react';
import { 
  X, 
  Upload, 
  FileArchive, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  Database, 
  Sparkles,
  ArrowRight,
  FolderArchive,
  Loader2
} from 'lucide-react';
import { uploadPatientFile, type UploadExtractionResult } from '../services/apiClient';
import type { ClinicalDocument } from '../types/clinical';
import type { PatientScenario } from '../services/patientScenarios';

interface UploadDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddDocument: (doc: ClinicalDocument) => void;
  onPatientExtracted?: (patientId: string) => void;
  existingPatients?: PatientScenario[];
  currentPatientId?: string;
}

export const UploadDocumentModal: React.FC<UploadDocumentModalProps> = ({
  isOpen,
  onClose,
  onAddDocument: _onAddDocument,
  onPatientExtracted,
  existingPatients = [],
  currentPatientId,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [targetPatient, setTargetPatient] = useState<string>(currentPatientId || 'AUTO_DETECT');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<UploadExtractionResult | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [activeTab, setActiveTab] = useState<'file' | 'sample'>('file');

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
      setErrorMsg(null);
      setResult(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setErrorMsg(null);
      setResult(null);
    }
  };

  const handleUploadAndExtract = async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    setErrorMsg(null);

    try {
      const patientParam = targetPatient === 'AUTO_DETECT' ? undefined : targetPatient;
      const res = await uploadPatientFile(selectedFile, patientParam);
      setResult(res);
      setIsProcessing(false);
      
      if (onPatientExtracted && res.patient?.id) {
        onPatientExtracted(res.patient.id);
      }
    } catch (err: any) {
      setIsProcessing(false);
      setErrorMsg(err.message || 'Error uploading and extracting patient files.');
    }
  };

  const handleLoadSampleZip = async () => {
    setIsProcessing(true);
    setErrorMsg(null);

    try {
      // Create a sample multi-document clinical zip in-memory using Blob
      const zipContent = `CLINICAL DISCHARGE SUMMARY — CARDIOVASCULAR INTENSIVE CARE
Patient: Arthur Pendelton | MRN: 9021843 | Age: 71 yo | Gender: Male
Facility: Metro Heart & Vascular Institute | Attending: Dr. Sarah Lin, MD
Date: 2026-10-14

DIAGNOSIS: Atrial Fibrillation, Hypertension
ACTIVE PRESCRIPTIONS:
1. Warfarin 5mg PO daily at 18:00 (Target INR 2.0 - 3.0)
2. Metoprolol 25mg PO BID
3. Lisinopril 10mg PO daily

KNOWN ALLERGIES & ADVERSE REACTIONS:
1. Sulfa drugs — Severe maculopapular rash and facial swelling (Documented 2024-05-12)

PLAN:
Discontinue all NSAIDs. Strictly avoid Ibuprofen, Naproxen, or high-dose Aspirin due to catastrophic bleeding hemorrhage risk while anticoagulated.`;

      const blob = new Blob([zipContent], { type: 'text/plain' });
      const sampleFile = new File([blob], 'Arthur_Pendelton_Discharge.txt', { type: 'text/plain' });
      
      setSelectedFile(sampleFile);
      const res = await uploadPatientFile(sampleFile, undefined);
      setResult(res);
      setIsProcessing(false);

      if (onPatientExtracted && res.patient?.id) {
        onPatientExtracted(res.patient.id);
      }
    } catch (err: any) {
      setIsProcessing(false);
      setErrorMsg(err.message || 'Failed to process sample file.');
    }
  };

  const resetForm = () => {
    setSelectedFile(null);
    setResult(null);
    setErrorMsg(null);
    setIsProcessing(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-[#080d1e] border border-cyan-800/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-md shadow-cyan-500/20">
              <Database className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">
                  Dynamic Patient File & Archive Ingestion
                </h3>
                <span className="text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-800/60 px-2 py-0.5 rounded-full font-semibold">
                  SQLite Persistent Storage
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Extracts text, clinical entities, and contradictions from any file type or .zip archive
              </p>
            </div>
          </div>
          <button
            onClick={() => { resetForm(); onClose(); }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-5 space-y-5 overflow-y-auto">
          {/* Navigation Tabs */}
          <div className="flex border-b border-slate-800 pb-2 gap-4">
            <button
              onClick={() => { setActiveTab('file'); setResult(null); }}
              className={`text-xs font-semibold pb-1 border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'file'
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              Upload Any Patient File (.zip, .pdf, .docx, .txt, .json, .csv)
            </button>
            <button
              onClick={() => { setActiveTab('sample'); setResult(null); }}
              className={`text-xs font-semibold pb-1 border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === 'sample'
                  ? 'border-cyan-400 text-cyan-300'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              1-Click Benchmark Ingestion
            </button>
          </div>

          {activeTab === 'file' && !result && (
            <div className="space-y-4">
              {/* Target Patient Selector */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1.5 text-xs">
                  Attach To Patient Profile:
                </label>
                <select
                  value={targetPatient}
                  onChange={(e) => setTargetPatient(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                >
                  <option value="AUTO_DETECT">
                    ⚡ Auto-Detect Patient Name & MRN from File Content (Creates New Patient)
                  </option>
                  {existingPatients.map(p => (
                    <option key={p.id} value={p.id}>
                      Attach to Existing: {p.name} ({p.mrn})
                    </option>
                  ))}
                </select>
              </div>

              {/* Drag and Drop Zone */}
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                  dragActive 
                    ? 'border-cyan-400 bg-cyan-950/30' 
                    : selectedFile 
                    ? 'border-emerald-500/80 bg-emerald-950/20' 
                    : 'border-slate-800 hover:border-slate-700 bg-slate-950/50 hover:bg-slate-950/80'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".zip,.pdf,.docx,.txt,.md,.json,.csv"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {selectedFile ? (
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 rounded-xl bg-emerald-950/80 border border-emerald-700/60 flex items-center justify-center text-emerald-400">
                      {selectedFile.name.endsWith('.zip') ? (
                        <FolderArchive className="w-6 h-6" />
                      ) : (
                        <FileText className="w-6 h-6" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{selectedFile.name}</p>
                      <p className="text-xs text-slate-400">
                        {(selectedFile.size / 1024).toFixed(1)} KB · Ready to extract & persist
                      </p>
                    </div>
                    <span className="text-[11px] text-cyan-400 font-semibold underline mt-1">
                      Click to choose a different file
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-cyan-950/60 border border-cyan-800/60 flex items-center justify-center text-cyan-400">
                      <FileArchive className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-200">
                        Drag & Drop or <span className="text-cyan-400 underline font-bold">Browse Files</span>
                      </p>
                      <p className="text-xs text-slate-400 mt-1">
                        Supports <strong className="text-white">.zip archives</strong> (unpacking all clinical notes), <strong className="text-white">.pdf</strong>, <strong className="text-white">.docx</strong>, <strong className="text-white">.txt</strong>, <strong className="text-white">.json</strong>, <strong className="text-white">.csv</strong>
                      </p>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="px-2 py-0.5 rounded text-[10px] bg-slate-900 border border-slate-700 text-slate-300">
                        ⚡ Automatic entity extraction
                      </span>
                      <span className="px-2 py-0.5 rounded text-[10px] bg-slate-900 border border-slate-700 text-slate-300">
                        🔒 SQLite persistence
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Button */}
              {selectedFile && (
                <button
                  onClick={handleUploadAndExtract}
                  disabled={isProcessing}
                  className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white shadow-lg shadow-cyan-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Extracting Records & Saving to Database...</span>
                    </>
                  ) : (
                    <>
                      <Database className="w-4 h-4" />
                      <span>Extract & Store into SQLite Database</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {activeTab === 'sample' && !result && (
            <div className="p-6 rounded-xl border border-amber-900/60 bg-amber-950/10 space-y-4 text-center">
              <div className="w-12 h-12 rounded-xl bg-amber-950/80 border border-amber-800/80 mx-auto flex items-center justify-center text-amber-400">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Instant Multi-Document Demonstration</h4>
                <p className="text-xs text-slate-300 mt-1 max-w-md mx-auto">
                  Automatically feeds an un-audited inpatient clinical note with buried drug contraindications
                  (Warfarin + Ibuprofen + Sulfa allergy) into the extraction pipeline.
                </p>
              </div>
              <button
                onClick={handleLoadSampleZip}
                disabled={isProcessing}
                className="py-2.5 px-6 rounded-xl text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 hover:brightness-110 shadow-md shadow-amber-500/20 transition-all cursor-pointer inline-flex items-center gap-2 disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Extracting & Running Audit...
                  </>
                ) : (
                  <>
                    <Database className="w-4 h-4" />
                    Ingest & Audit Sample Record
                  </>
                )}
              </button>
            </div>
          )}

          {/* Error Banner */}
          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-950/80 border border-rose-800/80 text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Success Result View */}
          {result && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-800/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="w-5 h-5" />
                    <span className="font-bold text-sm">Successfully Extracted & Persisted!</span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800">
                    SQLite DB Synced
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 text-xs border-t border-emerald-900/50">
                  <div>
                    <span className="text-slate-400 block text-[11px]">Patient Name:</span>
                    <strong className="text-white text-sm">{result.patient.name}</strong>
                    <span className="text-slate-400 text-[11px] block mt-0.5">
                      MRN: {result.patient.mrn} · {result.patient.age}y {result.patient.gender}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[11px]">Documents Extracted:</span>
                    <strong className="text-cyan-300 text-sm">
                      {result.documents_extracted_count} Record(s) Added
                    </strong>
                    <span className="text-slate-400 text-[11px] block mt-0.5">
                      Total in DB: {result.total_patient_documents} Encounters
                    </span>
                  </div>
                </div>

                {result.files_processed && result.files_processed.length > 0 && (
                  <div className="pt-2 border-t border-emerald-900/50">
                    <span className="text-slate-400 text-[11px] block mb-1">Files Unpacked:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {result.files_processed.map((fname, i) => (
                        <span key={i} className="text-[11px] font-mono bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-slate-300 flex items-center gap-1">
                          <FileText className="w-3 h-3 text-cyan-400" />
                          {fname}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-2 border-t border-emerald-900/50 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-cyan-400" />
                    <span className="text-[11px] text-slate-300">
                      Audit Flags: <strong className={result.critical_conflicts_count > 0 ? "text-rose-400" : "text-emerald-400"}>
                        {result.conflicts_detected_count} ({result.critical_conflicts_count} Critical)
                      </strong>
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">
                    SHA-256: {result.sha256_hash.substring(0, 12)}...
                  </span>
                </div>
              </div>

              {/* View in Dashboard Button */}
              <button
                onClick={() => {
                  if (onPatientExtracted && result.patient?.id) {
                    onPatientExtracted(result.patient.id);
                  }
                  onClose();
                  resetForm();
                }}
                className="w-full py-3 px-4 rounded-xl font-bold text-sm bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-slate-950 shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Open Patient & Run Interactive Queries</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
