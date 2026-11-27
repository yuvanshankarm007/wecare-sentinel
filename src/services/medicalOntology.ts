export interface DrugInfo {
  genericName: string;
  drugClass: string;
  brandNames: string[];
}

export const DRUG_ONTOLOGY: Record<string, DrugInfo> = {
  ibuprofen: {
    genericName: 'ibuprofen',
    drugClass: 'NSAID',
    brandNames: ['advil', 'motrin', 'nurofen'],
  },
  naproxen: {
    genericName: 'naproxen',
    drugClass: 'NSAID',
    brandNames: ['aleve', 'naprosyn', 'anaprox'],
  },
  aspirin: {
    genericName: 'aspirin',
    drugClass: 'NSAID',
    brandNames: ['bayer', 'ecotrin', 'bufferin'],
  },
  diclofenac: {
    genericName: 'diclofenac',
    drugClass: 'NSAID',
    brandNames: ['voltaren', 'cataflam'],
  },
  ketorolac: {
    genericName: 'ketorolac',
    drugClass: 'NSAID',
    brandNames: ['toradol'],
  },
  warfarin: {
    genericName: 'warfarin',
    drugClass: 'ANTICOAGULANT',
    brandNames: ['coumadin', 'jantoven'],
  },
  apixaban: {
    genericName: 'apixaban',
    drugClass: 'ANTICOAGULANT',
    brandNames: ['eliquis'],
  },
  rivaroxaban: {
    genericName: 'rivaroxaban',
    drugClass: 'ANTICOAGULANT',
    brandNames: ['xarelto'],
  },
  dabigatran: {
    genericName: 'dabigatran',
    drugClass: 'ANTICOAGULANT',
    brandNames: ['pradaxa'],
  },
  metformin: {
    genericName: 'metformin',
    drugClass: 'BIGUANIDE',
    brandNames: ['glucophage', 'fortamet', 'glumetza'],
  },
  lisinopril: {
    genericName: 'lisinopril',
    drugClass: 'ACE_INHIBITOR',
    brandNames: ['zestril', 'prinivil'],
  },
  amoxicillin: {
    genericName: 'amoxicillin',
    drugClass: 'PENICILLIN_ANTIBIOTIC',
    brandNames: ['amoxil', 'augmentin'],
  },
  penicillin: {
    genericName: 'penicillin',
    drugClass: 'PENICILLIN_ANTIBIOTIC',
    brandNames: ['pen-v', 'bicillin'],
  },
  acetaminophen: {
    genericName: 'acetaminophen',
    drugClass: 'ANALGESIC',
    brandNames: ['tylenol', 'paracetamol', 'panadol'],
  },
  metoprolol: {
    genericName: 'metoprolol',
    drugClass: 'BETA_BLOCKER',
    brandNames: ['lopressor', 'toprol-xl'],
  },
  atorvastatin: {
    genericName: 'atorvastatin',
    drugClass: 'STATIN',
    brandNames: ['lipitor'],
  },
  omeprazole: {
    genericName: 'omeprazole',
    drugClass: 'PPI',
    brandNames: ['prilosec'],
  },
};

/**
 * Resolves any colloquial brand name or generic spelling to its standardized generic drug info
 */
export function resolveDrug(query: string): DrugInfo | null {
  const clean = query.trim().toLowerCase();
  
  // Direct generic hit
  if (DRUG_ONTOLOGY[clean]) {
    return DRUG_ONTOLOGY[clean];
  }

  // Brand name check
  for (const info of Object.values(DRUG_ONTOLOGY)) {
    if (info.brandNames.includes(clean)) {
      return info;
    }
  }

  // Substring match
  for (const [key, info] of Object.entries(DRUG_ONTOLOGY)) {
    if (clean.includes(key) || info.brandNames.some(b => clean.includes(b))) {
      return info;
    }
  }

  return null;
}

/**
 * Parses dosage string into milligrams (mg)
 */
export function parseDoseMg(doseStr?: string | null): number | null {
  if (!doseStr) return null;
  const s = doseStr.toLowerCase().replace(',', '.');
  const match = s.match(/([\d.]+)\s*(mg|mcg|g)\b/);
  if (!match) return null;

  const val = parseFloat(match[1]);
  const unit = match[2];

  if (unit === 'g') return val * 1000;
  if (unit === 'mcg') return val / 1000;
  return val;
}

export function formatMg(mg: number): string {
  return `${Number(mg.toFixed(2))} mg`;
}
