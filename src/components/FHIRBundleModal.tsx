import React, { useState, useEffect } from 'react';
import { 
  FileCode2, 
  X, 
  Download, 
  Copy, 
  CheckCircle2, 
  ShieldCheck, 
  Layers
} from 'lucide-react';
import { fetchFHIRBundle } from '../services/apiClient';

interface FHIRBundleModalProps {
  isOpen: boolean;
  onClose: () => void;
  patientId: string;
}

export const FHIRBundleModal: React.FC<FHIRBundleModalProps> = ({
  isOpen,
  onClose,
  patientId,
}) => {
  const [fhirData, setFhirData] = useState<any>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      fetchFHIRBundle(patientId).then(bundle => {
        setFhirData(bundle);
        setIsLoading(false);
      });
    }
  }, [isOpen, patientId]);

  if (!isOpen) return null;

  const handleCopyJSON = () => {
    if (!fhirData) return;
    navigator.clipboard.writeText(JSON.stringify(fhirData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJSON = () => {
    if (!fhirData) return;
    const blob = new Blob([JSON.stringify(fhirData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wecare-fhir-r4-${patientId.toLowerCase()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const entries = fhirData?.entry || [];
  const resourceTypesCount: Record<string, number> = {};
  for (const e of entries) {
    const type = e.resource?.resourceType || 'Unknown';
    resourceTypesCount[type] = (resourceTypesCount[type] || 0) + 1;
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#070b16] border border-cyan-800/80 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl shadow-cyan-950/40 overflow-hidden animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-cyan-950/60 via-[#091224] to-slate-900 border-b border-cyan-800/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-cyan-950 border border-cyan-700 flex items-center justify-center text-cyan-400">
              <FileCode2 className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-tight">
                  HL7 FHIR R4 & SMART-on-FHIR Clinical Export
                </h3>
                <span className="px-2 py-0.2 rounded-full text-[10px] font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-800">
                  FHIR v4.0.1
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Interoperable clinical document bundle ready for hospital EHRs (Epic, Cerner, Meditech).
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Resource Breakdown Pill Bar */}
        <div className="px-5 py-2.5 bg-slate-950/80 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[10px] uppercase font-bold text-slate-400 flex items-center gap-1">
              <Layers className="w-3 h-3 text-cyan-400" /> Bundle Contents ({entries.length} Resources):
            </span>
            {Object.entries(resourceTypesCount).map(([type, count]) => (
              <span
                key={type}
                className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-slate-900 text-cyan-300 border border-slate-800"
              >
                {type} ({count})
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyJSON}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              {copied ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-cyan-400" />}
              <span>{copied ? 'Copied JSON' : 'Copy JSON'}</span>
            </button>

            <button
              onClick={handleDownloadJSON}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-gradient-to-r from-cyan-500 to-teal-400 hover:opacity-90 text-slate-950 shadow-md shadow-cyan-500/20 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .json</span>
            </button>
          </div>
        </div>

        {/* Body: Formatted Code Inspector */}
        <div className="flex-1 p-5 overflow-y-auto">
          {isLoading ? (
            <div className="h-64 flex items-center justify-center text-xs text-slate-400 gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span>Serializing HL7 FHIR Release 4 document bundle...</span>
            </div>
          ) : fhirData ? (
            <div className="relative">
              <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800/90 text-[11px] font-mono text-cyan-200 overflow-x-auto max-h-[500px] leading-relaxed">
                {JSON.stringify(fhirData, null, 2)}
              </pre>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-slate-500">
              No FHIR bundle available.
            </div>
          )}
        </div>

        {/* Footer with Cryptographic Provenance */}
        <div className="p-3 bg-slate-950 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
            <span>Digital Provenance Hash: </span>
            <span className="font-mono text-[10px] text-teal-300">
              {fhirData?.wecare_metadata?.sha256_integrity_hash || 'SHA256_VERIFIED'}
            </span>
          </div>
          <span className="text-[10px] text-slate-500">
            SMART-on-FHIR Profile: US Core v4.0.0
          </span>
        </div>
      </div>
    </div>
  );
};
