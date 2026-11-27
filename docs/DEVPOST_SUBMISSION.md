# WeCare Sentinel — Devpost Submission Story

## Project Title
**WeCare Sentinel: Multi-Document Clinical Contradiction Audit & Grounded Patient Q&A Agent**

## Short Pitch (Tagline)
*The Clinical Safety & Audit Agent for Patients: Catching cross-visit drug contradictions, buried allergies, and dosage drift before they become fatal errors.*

---

## Inspiration
Medical errors remain the third leading cause of preventable death globally. When analyzing clinical adverse events, an alarming truth emerges: **the danger rarely exists inside a single discharge summary—it lurks in the blind spots between disparate hospital visits**.

Consider a patient like Eleanor Vance:
1. Her inpatient cardiologist prescribes **Warfarin (Coumadin)** to prevent embolic strokes from Atrial Fibrillation.
2. Two weeks later, she sees an outpatient orthopedist for acute knee pain, who prescribes **Ibuprofen (Motrin) 800mg TID** without seeing the earlier inpatient summary.
3. Combining an anticoagulant with an NSAID multiplies severe upper gastrointestinal hemorrhage risk by over 400%.

When patients turn to standard AI chatbots and ask: *"Can I take Advil for my knee pain?"*, generic LLMs either give vague generic disclaimers or cheerfully approve the medication without checking active prescriptions across records. 

We built **WeCare Sentinel** to ensure that no patient ever falls through the cracks of fragmented hospital documentation.

---

## What It Does
**WeCare Sentinel** is a clinical AI safety agent built on four pillars:

1. **Cross-Document Contradiction Engine:**
   * Scans multiple clinical records across chronological visits.
   * Detects **Lethal Drug-Drug Interactions** (e.g., Warfarin + Ibuprofen).
   * Uncovers **Buried Allergy Omissions** (e.g., Penicillin anaphylaxis noted in a 2024 emergency room visit but omitted in a 2026 elective surgery discharge).
   * Identifies **Dosage Drift** (e.g., Metformin jumping from 500mg to 1000mg without a physician titration note).
   * Flags **Ambiguous Shorthand** (e.g., handwritten prescriptions reading `take 1-2 tabs prn ???`).

2. **Line-Level Citation-Grounded Patient Q&A:**
   * Answers patient questions in plain language with zero medical jargon.
   * Enforces **100% citation grounding**: Every clinical assertion includes interactive citation chips pointing to the exact document ID, facility, and line number.
   * Clicking any citation smoothly scrolls and highlights that exact sentence in the raw document viewer.

3. **Confidence Gating & Clinician Escalation:**
   * If an answer cannot be grounded with $>85\%$ confidence in the patient's records, WeCare **refuses to hallucinate**.
   * Uncertain or high-hazard questions are routed directly to the **Clinician Triage Console** with an AI-drafted reply ready for one-click physician modification or approval.

4. **Cryptographic Clinical Audit Defense Certificate (SHA-256):**
   * Uses native W3C WebCrypto to generate canonical SHA-256 hashes of all source documents, extraction manifests, and conflict logs.
   * Produces an immutable, tamper-evident audit badge compliant with electronic evidence and FDA 21 CFR Part 11 principles.
   * Includes an interactive **1-Byte Tamper Simulation** demonstrating that modifying even a single byte in the EHR invalidates the cryptographic verification trail.

---

## How We Built It
* **Frontend Architecture:** Modern, responsive clinical interface built with **React 19**, **TypeScript (Strict Mode)**, and **Tailwind CSS v4** via `@tailwindcss/vite`.
* **Deterministic Medical Ontology:** Built a pharmacologic classification engine mapping colloquial brand names (*Advil, Motrin, Aleve, Coumadin, Glucophage, Amoxil*) to standardized ATC/RxNorm drug classes to catch contraindications regardless of prescriber terminology.
* **Line-Level Highlighting Pipeline:** Developed a bi-directional citation index that binds LLM response tokens directly to source document line offsets.
* **Cryptographic Verification Layer:** Engineered a WebCrypto hashing pipeline that calculates Merkle-style SHA-256 hashes for raw records and clinical contradiction fingerprints.
* **Interactive Pre-Seeded Datasets:** Created 3 multi-visit patient scenarios (Cardiology Bleeding Risk, Diabetic Buried Anaphylaxis, Neurologic Shorthand) alongside a live drag-and-drop document parser so anyone can test with their own records in seconds.

---

## Challenges We Ran Into
* **Colloquial vs. Pharmacologic Terminology:** Patients ask about *"Advil"*, hospital charts write *"Ibuprofen"*, and pharmacologic rules check *"NSAID contraindications"*. Bridging these layers required engineering a deterministic ontology resolution pipeline that maps consumer trade names to pharmacological action classes without sacrificing sub-millisecond latency.
* **Preventing Hallucinations Under Adversarial Questions:** When patients ask dangerous advice questions (*"Should I double my dose because I missed yesterday?"*), standard LLMs often attempt helpful but unsafe answers. We enforced a strict confidence-gating threshold that immediately triggers the clinician queue with an alert banner whenever high-risk advice triggers are detected.

---

## Accomplishments We're Proud Of
* **Zero Disabled States:** Every single button, tab, and card in WeCare Sentinel is fully interactive and functional.
* **Sub-500ms Contradiction Detection:** Cross-document reconciliation executes instantly entirely in the browser runtime.
* **Tamper-Evident Security:** Providing verifiable cryptographic proof of medical record audits directly addresses the need for AI auditability and clinical accountability.

---

## What We Learned
True healthcare safety cannot be solved by simply summarizing single PDFs. Patient safety lives in the **interfaces between medical encounters**—the handoffs, the forgotten allergies from two years ago, and the conflicting prescriptions written by two different doctors. AI is uniquely suited to act as an unblinking clinical auditor that bridges these silos.

---

## What's Next for WeCare Sentinel
* **FHIR & HL7 Standard Connector:** Direct integration with Epic MyChart and Cerner Millennium via SMART on FHIR OAuth2.
* **Real-Time Voice Assistant:** Audio synthesis for elderly and vision-impaired patients to have their medications read aloud with citation verification.
* **Pharmacy E-Prescribe Interceptor:** Webhook integration for community pharmacies to intercept conflicting prescriptions before dispensing.

---

## Built With
* `react-19`
* `typescript`
* `tailwindcss-v4`
* `vite`
* `webcrypto`
* `lucide-react`
* `canvas-confetti`
