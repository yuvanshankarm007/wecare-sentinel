import type { ClinicalDocument, Conflict, AuditCertificate } from '../types/clinical';

async function sha256Hex(message: string): Promise<string> {
  const msgUint8 = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function generateAuditCertificate(
  patientId: string,
  patientName: string,
  docs: ClinicalDocument[],
  conflicts: Conflict[],
  signedByDoctor?: { name: string; npi: string }
): Promise<AuditCertificate> {
  // Canonical serialization for document hash
  const docPayload = docs
    .map(d => `${d.documentId}|${d.visitDate}|${d.rawLines.join('\n')}`)
    .join('---DOC_SPLIT---');

  const conflictPayload = conflicts
    .map(c => `${c.id}|${c.severity}|${c.kind}|${c.description}`)
    .join('---CONF_SPLIT---');

  const docHash = await sha256Hex(docPayload);
  const confHash = await sha256Hex(conflictPayload);

  const timestamp = new Date().toISOString();
  const certId = `CERT-WC-${docHash.substring(0, 8).toUpperCase()}-${confHash.substring(0, 4).toUpperCase()}`;

  const criticalCount = conflicts.filter(c => c.severity === 'CRITICAL').length;

  return {
    certificateId: certId,
    patientId,
    patientName,
    documentHashSha256: docHash,
    conflictHashSha256: confHash,
    auditTimestamp: timestamp,
    conflictsDetected: conflicts.length,
    criticalFlagsCount: criticalCount,
    gatingPassed: criticalCount === 0 || !!signedByDoctor,
    signingClinician: signedByDoctor
      ? {
          name: signedByDoctor.name,
          npi: signedByDoctor.npi,
          timestamp,
          status: 'VERIFIED_SIGNATURE',
        }
      : undefined,
  };
}
