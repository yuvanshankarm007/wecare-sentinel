import React, { useState } from 'react';
import { X, Upload, FileText, CheckCircle2 } from 'lucide-react';
import { parseRawClinicalText } from '../services/patientScenarios';
import type { ClinicalDocument } from '../types/clinical';

interface UploadDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddDocument: (doc: ClinicalDocument) => void;
}

export const UploadDocumentModal: React.FC<UploadDocumentModalProps> = ({
  isOpen,
  onClose,
  onAddDocument,
}) => {
  const [docId, setDocId] = useState(`DOC-${new Date().toISOString().split('T')[0]}-NEW`);
  const [rawText, setRawText] = useState(`CLINICAL PROGRESS NOTE — OUTPATIENT ENCOUNTER
Patient: Eleanor Vance | Date: ${new Date().toISOString().split('T')[0]}
Chief Complaint: Mild headache, asking about OTC pain options
Current Medications: Warfarin 5mg daily PO
Added Prescription: Ibuprofen 600mg TID prn
Allergies: Sulfa drugs
Plan: Follow up in 2 weeks.`);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawText.trim()) return;

    const parsedDoc = parseRawClinicalText(rawText, docId.trim() || 'DOC-CUSTOM');
    onAddDocument(parsedDoc);
    onClose();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setRawText(content);
        setDocId(`DOC-${file.name.replace(/\.[^/.]+$/, '').toUpperCase()}`);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-[#090e1f] border border-cyan-800/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-cyan-400" />
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight">
                Ingest New Clinical Document
              </h3>
              <p className="text-xs text-slate-400">
                Live parser for discharge notes, prescriptions, and clinic summaries
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-semibold mb-1 text-[11px]">
              Document Identifier:
            </label>
            <input
              type="text"
              value={docId}
              onChange={(e) => setDocId(e.target.value)}
              placeholder="e.g. DOC-2026-11-27-OUTPATIENT"
              className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-lg px-3 py-2 text-xs text-white font-mono focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-slate-300 font-semibold text-[11px]">
                Clinical Text Content:
              </label>
              <label className="text-cyan-400 hover:underline cursor-pointer text-[11px] flex items-center gap-1 font-semibold">
                <FileText className="w-3 h-3" />
                Upload .txt / summary file
                <input
                  type="file"
                  accept=".txt,.md,.json"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
            <textarea
              rows={8}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              className="w-full bg-[#050811] border border-slate-800 focus:border-cyan-500 rounded-xl p-3 text-xs text-slate-200 font-mono focus:outline-none leading-relaxed"
            />
            <p className="text-[10px] text-slate-500 mt-1">
              Supports raw clinical notes, discharge summaries, and medication lists.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-cyan-950/30 border border-cyan-800/50 text-cyan-300 text-[11px] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>
              The clinical conflict engine will immediately re-index this document and scan for cross-visit discrepancies.
            </span>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 text-xs text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md shadow-cyan-500/20"
            >
              <Upload className="w-3.5 h-3.5" />
              Ingest & Re-Audit Records
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
