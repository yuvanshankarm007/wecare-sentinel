"""Pharmacological ontology and dosage resolution engine.
"""
from __future__ import annotations

import re
from typing import Optional, NamedTuple


class DrugMeta(NamedTuple):
    generic_name: str
    drug_class: str
    brand_names: list[str]


DRUG_ONTOLOGY: dict[str, DrugMeta] = {
    "ibuprofen": DrugMeta("ibuprofen", "NSAID", ["advil", "motrin", "nurofen"]),
    "naproxen": DrugMeta("naproxen", "NSAID", ["aleve", "naprosyn", "anaprox"]),
    "aspirin": DrugMeta("aspirin", "NSAID", ["bayer", "ecotrin", "bufferin"]),
    "diclofenac": DrugMeta("diclofenac", "NSAID", ["voltaren", "cataflam"]),
    "ketorolac": DrugMeta("ketorolac", "NSAID", ["toradol"]),
    "warfarin": DrugMeta("warfarin", "ANTICOAGULANT", ["coumadin", "jantoven"]),
    "apixaban": DrugMeta("apixaban", "ANTICOAGULANT", ["eliquis"]),
    "rivaroxaban": DrugMeta("rivaroxaban", "ANTICOAGULANT", ["xarelto"]),
    "dabigatran": DrugMeta("dabigatran", "ANTICOAGULANT", ["pradaxa"]),
    "metformin": DrugMeta("metformin", "BIGUANIDE", ["glucophage", "fortamet", "glumetza"]),
    "lisinopril": DrugMeta("lisinopril", "ACE_INHIBITOR", ["zestril", "prinivil"]),
    "amoxicillin": DrugMeta("amoxicillin", "PENICILLIN_ANTIBIOTIC", ["amoxil", "augmentin"]),
    "penicillin": DrugMeta("penicillin", "PENICILLIN_ANTIBIOTIC", ["pen-v", "bicillin"]),
    "acetaminophen": DrugMeta("acetaminophen", "ANALGESIC", ["tylenol", "paracetamol", "panadol"]),
    "metoprolol": DrugMeta("metoprolol", "BETA_BLOCKER", ["lopressor", "toprol-xl"]),
    "atorvastatin": DrugMeta("atorvastatin", "STATIN", ["lipitor"]),
    "omeprazole": DrugMeta("omeprazole", "PPI", ["prilosec"]),
}


def resolve_drug(query: str) -> Optional[DrugMeta]:
    """Resolves brand names or colloquial trade names to generic DrugMeta."""
    q = query.strip().lower()

    if q in DRUG_ONTOLOGY:
        return DRUG_ONTOLOGY[q]

    for meta in DRUG_ONTOLOGY.values():
        if q in meta.brand_names:
            return meta

    for key, meta in DRUG_ONTOLOGY.items():
        if key in q or any(b in q for b in meta.brand_names):
            return meta

    return None


def parse_dose_mg(dose_str: Optional[str]) -> Optional[float]:
    """Normalizes any dosage string ('500 mg', '1 g', '250 mcg') into milligrams."""
    if not dose_str:
        return None
    s = dose_str.lower().replace(",", ".")
    m = re.search(r"([\d.]+)\s*(mg|mcg|g)\b", s)
    if not m:
        return None
    val = float(m.group(1))
    unit = m.group(2)
    if unit == "g":
        return val * 1000.0
    if unit == "mcg":
        return val / 1000.0
    return val


def format_mg(mg: float) -> str:
    return f"{mg:g} mg"
