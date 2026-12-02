import type { ClinicalDocument, Conflict, AuditCertificate } from '../types/clinical';

export async function sha256Hex(message: string): Promise<string> {
  const msgUint8 = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export function serializeDocumentPayload(docs: ClinicalDocument[]): string {
  return docs
    .map(d => `${d.documentId}|${d.visitDate}|${d.rawLines.join('\n')}`)
    .join('---DOC_SPLIT---');
}

export function serializeConflictPayload(conflicts: Conflict[]): string {
  return conflicts
    .map(c => `${c.id}|${c.severity}|${c.kind}|${c.description}`)
    .join('---CONF_SPLIT---');
}

/**
 * Calculates the Hamming distance (number of differing bits) between two 64-char hex digests.
 * Demonstrates the SHA-256 cryptographic avalanche effect.
 */
export function calculateHammingDistance(hexA: string, hexB: string): number {
  if (hexA.length !== hexB.length) return 0;
  let differingBits = 0;
  for (let i = 0; i < hexA.length; i++) {
    const valA = parseInt(hexA[i], 16);
    const valB = parseInt(hexB[i], 16);
    let xor = valA ^ valB;
    while (xor > 0) {
      differingBits += xor & 1;
      xor >>= 1;
    }
  }
  return differingBits;
}

export interface TamperForensicReport {
  originalHash: string;
  tamperedHash: string;
  mutatedRecordId: string;
  originalSnippet: string;
  tamperedSnippet: string;
  mutatedLineNumber: number;
  mutatedChar: string;
  replacementChar: string;
  charOffsetInLine: number;
  bitDifferences: number;
  divergencePercentage: number;
}

/**
 * Executes a deterministic 1-byte mutation on the active document set
 * and recomputes the live SHA-256 digest via W3C WebCrypto.
 */
export async function simulate1ByteTamper(docs: ClinicalDocument[]): Promise<TamperForensicReport> {
  if (docs.length === 0) {
    throw new Error('No documents available to tamper');
  }

  const targetDoc = docs[0];
  const originalPayload = serializeDocumentPayload(docs);
  const originalHash = await sha256Hex(originalPayload);

  // Find a line with a dosage or numerical value to alter 1 single byte (e.g., 5mg -> 6mg)
  let lineIdxToMutate = targetDoc.rawLines.findIndex(l => /\d/.test(l));
  if (lineIdxToMutate === -1) lineIdxToMutate = 0;

  const originalLine = targetDoc.rawLines[lineIdxToMutate] || 'Clinical Record Entry';
  const digitMatch = originalLine.match(/\d/);
  const charOffsetInLine = digitMatch && digitMatch.index !== undefined ? digitMatch.index : 0;
  const originalChar = originalLine[charOffsetInLine] || 'a';
  const mutatedChar = originalChar === '5' ? '6' : originalChar === '1' ? '2' : '9';

  const tamperedLine =
    originalLine.substring(0, charOffsetInLine) +
    mutatedChar +
    originalLine.substring(charOffsetInLine + 1);

  // Construct cloned docs with the single 1-byte change
  const tamperedDocs: ClinicalDocument[] = docs.map((doc, idx) => {
    if (idx !== 0) return doc;
    const newLines = [...doc.rawLines];
    newLines[lineIdxToMutate] = tamperedLine;
    return {
      ...doc,
      rawLines: newLines,
    };
  });

  const tamperedPayload = serializeDocumentPayload(tamperedDocs);
  const tamperedHash = await sha256Hex(tamperedPayload);
  const bitDifferences = calculateHammingDistance(originalHash, tamperedHash);
  const divergencePercentage = Math.round((bitDifferences / 256) * 1000) / 10;

  return {
    originalHash,
    tamperedHash,
    mutatedRecordId: targetDoc.documentId,
    originalSnippet: originalLine,
    tamperedSnippet: tamperedLine,
    mutatedLineNumber: lineIdxToMutate + 1,
    mutatedChar: originalChar,
    replacementChar: mutatedChar,
    charOffsetInLine,
    bitDifferences,
    divergencePercentage,
  };
}

export async function generateAuditCertificate(
  patientId: string,
  patientName: string,
  docs: ClinicalDocument[],
  conflicts: Conflict[],
  signedByDoctor?: { name: string; npi: string }
): Promise<AuditCertificate> {
  const docPayload = serializeDocumentPayload(docs);
  const conflictPayload = serializeConflictPayload(conflicts);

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
