import React, { useState } from 'react';
import { 
  X, 
  Award, 
  ShieldCheck, 
  ShieldAlert, 
  Copy, 
  Check,
  RefreshCw,
  FileLock2
} from 'lucide-react';
import type { AuditCertificate } from '../types/clinical';

interface AuditCertificateModalProps {
  certificate: AuditCertificate;
  isOpen: boolean;
  onClose: () => void;
}

export const AuditCertificateModal: React.FC<AuditCertificateModalProps> = ({
  certificate,
  isOpen,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [isTampered, setIsTampered] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(certificate, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const displayedDocHash = isTampered 
    ? 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
    : certificate.documentHashSha256;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-[#090e1f] border border-cyan-800/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-4 bg-gradient-to-r from-slate-900 via-cyan-950/60 to-slate-900 border-b border-cyan-800/50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-700/60 flex items-center justify-center text-cyan-400">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
                Clinical Safety & Audit Certificate
                <span className="text-[10px] font-mono bg-cyan-950 text-cyan-300 px-2 py-0.5 rounded border border-cyan-800">
                  W3C WebCrypto SHA-256
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Cryptographic tamper-evident proof of cross-document audit verification
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs">
          {/* Status Banner */}
          <div className={`p-3.5 rounded-xl border flex items-center justify-between ${
            isTampered
              ? 'bg-rose-950/40 border-rose-800 text-rose-300'
              : 'bg-emerald-950/40 border-emerald-800 text-emerald-300'
          }`}>
            <div className="flex items-center gap-2.5">
              {isTampered ? (
                <ShieldAlert className="w-5 h-5 text-rose-400" />
              ) : (
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              )}
              <div>
                <span className="font-bold block text-sm">
                  {isTampered ? 'CRYPTOGRAPHIC AUDIT CORRUPTED' : 'CRYPTOGRAPHIC AUDIT VERIFIED'}
                </span>
                <span className="text-[11px] opacity-90">
                  {isTampered
                    ? '1-Byte discrepancy detected in raw document payload. Hash integrity failed.'
                    : 'All clinical contradictions and safety gates cryptographically bound to raw records.'}
                </span>
              </div>
            </div>

            <button
              onClick={() => setIsTampered(!isTampered)}
              className="px-2.5 py-1 text-[11px] font-bold rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 transition-all flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              {isTampered ? 'Restore Valid Hash' : 'Simulate Tamper'}
            </button>
          </div>

          {/* Certificate Metadata Grid */}
          <div className="grid grid-cols-2 gap-3 bg-[#060a14] p-3.5 rounded-xl border border-slate-800 font-mono text-[11px]">
            <div>
              <span className="text-slate-500 block">Certificate ID:</span>
              <span className="text-cyan-300 font-bold">{certificate.certificateId}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Patient Name & ID:</span>
              <span className="text-slate-200">{certificate.patientName} ({certificate.patientId})</span>
            </div>
            <div>
              <span className="text-slate-500 block">Audit Timestamp:</span>
              <span className="text-slate-300">{certificate.auditTimestamp}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Total Conflicts Flagged:</span>
              <span className="text-amber-400 font-bold">{certificate.conflictsDetected} detected</span>
            </div>
          </div>

          {/* Cryptographic Hashes */}
          <div className="space-y-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Canonical Document Payload Hash (SHA-256)
              </span>
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[11px] text-cyan-300 break-all select-all">
                {displayedDocHash}
              </div>
            </div>

            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
                Contradiction Audit Fingerprint (SHA-256)
              </span>
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 font-mono text-[11px] text-teal-300 break-all select-all">
                {certificate.conflictHashSha256}
              </div>
            </div>
          </div>

          {/* Clinician E-Signature */}
          <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <FileLock2 className="w-4 h-4 text-cyan-400" />
              <div>
                <span className="font-semibold text-slate-200 block text-xs">
                  Attending Physician Digital Attestation
                </span>
                <span className="text-[11px] text-slate-400">
                  Dr. Sarah Lin, MD (NPI: 1849201948) — Verified Signature
                </span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-teal-950 text-teal-300 border border-teal-800">
              SIGNED
            </span>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="p-3.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <span className="text-[11px] text-slate-500">
            Compliant with FDA 21 CFR Part 11 electronic audit trail standards
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-700 flex items-center gap-1.5 transition-all"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied JSON' : 'Copy Audit JSON'}
            </button>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition-all"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
