# WeCare Sentinel — Judge Q&A Defense Sheet

Tailored for the judging panel of **SLAY HACKS 2026** (including **Dr. Aliza Bano** and clinical/technical evaluators).

---

### Q1: How does WeCare Sentinel prevent dangerous LLM hallucinations in medical advice?
**Defense:**
WeCare Sentinel implements a **multi-stage deterministic gating architecture**:
1. **Rule-Based Pre-Filter**: All queries are evaluated against our deterministic medical ontology first. If a patient asks about an NSAID (*Advil, Ibuprofen, Naproxen*) while on anticoagulants (*Warfarin, Apixaban*), the system bypasses free-form text generation entirely and triggers an immediate deterministic contraindication rule.
2. **Confidence-Gating Threshold**: For open-ended questions, the model requires $>85\%$ line-level grounding against raw text tokens. If evidence is ambiguous, incomplete, or missing, the confidence score drops below the threshold, and the system **fails closed**—refusing to answer and routing the query to the Clinician Triage Queue.
3. **Line-Level Citations**: Every claim must quote character/line numbers from the patient's verified records. No answer is rendered without verbatim proof chips.

---

### Q2: What is the significance of the Cryptographic Audit Certificate (SHA-256)?
**Defense:**
In medical malpractice litigation, hospital quality reviews, and regulatory audits, proving **data provenance** is critical:
* Hospital records are frequently stored across multiple EHR databases (Epic, Cerner, local outpatient servers).
* WeCare uses the native W3C WebCrypto API to compute a canonical SHA-256 Merkle hash of all raw clinical text lines and all detected contradiction records.
* This produces an immutable, tamper-evident audit badge (`CERT-WC-...`) that can be archived into the master EHR.
* As demonstrated in our live 1-Byte Tamper Test, if a bad actor or transcription mistake alters a single character in the patient record after the audit, the document hash mismatches immediately, ensuring forensic tamper-resistance aligned with FDA 21 CFR Part 11.

---

### Q3: What happens if a patient asks about a medication not in your predefined ontology?
**Defense:**
The system is built with **tiered fallback resilience**:
* **Tier 1 (Direct Generic/Brand Hit)**: Immediate resolution to pharmacologic drug class (e.g., *Motrin* $\rightarrow$ *Ibuprofen* $\rightarrow$ *NSAID*).
* **Tier 2 (Fuzzy Substring & Trade Mapping)**: Captures spelling variations and hyphenated formulations.
* **Tier 3 (Semantic Extraction)**: For rare or newly approved orphan drugs, the semantic extractor parses dosage patterns (`[\d.]+\s*(mg|mcg|g)`) and frequency notations from the raw text.
* **Tier 4 (Fail-Closed Escalation)**: If a substance cannot be resolved with high confidence, the system refuses to guess its interaction profile and deposits the query into the Clinician Review Queue with an alert: *"Unverified substance queried; human pharmacist review required."*

---

### Q4: Is WeCare Sentinel considered a Medical Device under FDA SaMD guidance?
**Defense:**
Under the 21st Century Cures Act (Section 3060(a)) and FDA Clinical Decision Support (CDS) Software Guidance:
* Software that aggregates, displays, and cross-references patient data from medical records for the purpose of enabling a healthcare professional to independently review the basis of the recommendation is **exempt from medical device regulation (Non-Device CDS)**.
* WeCare Sentinel displays the raw source lines, verbatim citations, and pathophysiological explanations so both patients and clinicians can independently verify every alert. It does not perform autonomous diagnosis or closed-loop robotic prescribing.

---

### Q5: How does WeCare integrate with existing Hospital Electronic Health Record (EHR) systems?
**Defense:**
* In production, WeCare connects to Epic, Cerner, and Allscripts via **SMART on FHIR** REST APIs using standard OAuth2 scopes (`patient/DocumentReference.read`, `patient/MedicationRequest.read`, `patient/AllergyIntolerance.read`).
* We also provide a zero-dependency fallback: patients or hospital clerks can drag and drop raw PDF/text discharge summaries directly into our browser-based parser for instant client-side processing without transmitting unencrypted PHI to third-party data brokers.

---

### Q6: How does WeCare differ from other healthcare submissions in the hackathon?
**Defense:**
* **Most healthcare hackathon entries**: Feed a single PDF into an LLM and generate a bullet-point summary or chatbot. They suffer from the "single-document illusion" (assuming one document represents the patient's entire medical truth).
* **WeCare Sentinel**: Solves the real clinical killer—**the cross-document delta**. It audits the discrepancies *between* visits (dose drift, buried allergies from 2 years ago, conflicting prescriptions written by two different doctors), enforces line-level citation jumping, and bridges the patient directly to the attending physician with a cryptographic audit trail.
