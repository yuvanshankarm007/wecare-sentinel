# WeCare Sentinel 🩺🛡️
### Multi-Document Clinical Contradiction Audit & Grounded Patient Q&A Agent
*Built for [SLAY HACKS 2026](https://slayy-hacks.devpost.com/) — Artificial Intelligence & Responsible Healthcare Track*

[![React 19](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS%20v4-38bdf8?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![WebCrypto SHA-256](https://img.shields.io/badge/WebCrypto-SHA--256-10b981?style=for-the-badge&logo=shield)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)

---

## 🌟 The Clinical Problem
Medical errors are a leading cause of preventable patient harm. The danger rarely comes from a single document—it lurks in the **blind spots between disparate clinical encounters**:
1. **Lethal Drug-Drug Contradictions**: A cardiologist discharges a patient on **Warfarin (anticoagulant)**. Two weeks later, an outpatient orthopedist treats the patient's knee osteoarthritis and prescribes **high-dose Ibuprofen (NSAID)** without seeing the inpatient note. This combination multiplies upper GI hemorrhage risk by over 400%.
2. **Buried Allergy Omissions**: An emergency department records severe **Penicillin anaphylaxis** in 2024. In 2026, an elective surgical team mistakenly lists "No Known Drug Allergies," exposing the patient to life-threatening hypersensitivity if a beta-lactam is ordered.
3. **Silent Dosage Drift**: A chronic diabetic's Metformin dose doubles from 500mg to 1000mg across visits without an explicit physician titration note.
4. **Chatbot Hallucinations**: Standard LLM medical chatbots frequently answer advice questions (*"Can I take Advil for my headache?"*) with cheerful, ungrounded approximations that miss active contraindications.

---

## 🚀 The WeCare Sentinel Solution
**WeCare Sentinel** is a clinical AI safety agent that audits multiple medical records across hospital visits, detects cross-document contradictions before they reach the patient, provides **line-level citation-grounded Q&A**, and gates clinical uncertainty through an **attending physician escalation queue**.

```
   [ Cross-Visit Patient Documents (EHR / Discharge / Clinic Notes) ]
                                  │
                                  ▼
                     [ Semantic Entity Resolution ]
              (Maps Brand Names, Doses, Frequencies, Allergies)
                                  │
                                  ▼
                 ┌──────────────────────────────────┐
                 │   Clinical Contradiction Engine   │
                 │   • Cross-Visit Dose Discrepancy │
                 │   • Buried / Omitted Allergies   │
                 │   • Drug-Drug Bleeding Hazards   │
                 └────────────────┬─────────────────┘
                                  │
                 ┌────────────────┴─────────────────┐
                 ▼                                  ▼
       [ Patient Safe Q&A ]              [ Clinician Triage Console ]
       • Strict line-level citations     • Gated confidence threshold
       • Zero-hallucination gating       • AI-drafted reply for 1-click sign-off
       • Instant conflict alerts         • W3C WebCrypto SHA-256 Audit Cert
```

---

## ✨ Core Innovations & Architecture

### 1. Deterministic Medical Ontology & Semantic Hierarchy
* Resolves colloquial brand names (*Advil*, *Motrin*, *Aleve*, *Coumadin*, *Glucophage*, *Amoxil*) to their standard pharmacologic drug class (NSAID, Anticoagulant, Biguanide, Beta-Lactam).
* Evaluates cross-class contraindications (e.g., `Anticoagulant + NSAID`) even when prescribers use completely different terminology across records.

### 2. Line-Level Citation Provenance
* Every answer provided to a patient includes clickable citation chips linking directly to the exact source document ID, document type, and line number.
* Clicking any citation chip smoothly scrolls and highlights that exact line in the source document inspector.

### 3. Confidence Gating & Zero-Hallucination Fallback
* If an answer cannot be verified with $>85\%$ evidence grounding in the patient's uploaded records, WeCare **refuses to guess**.
* The query is automatically escalated to the **Clinician Triage Console** with an AI-drafted reply, allowing the attending physician to edit or approve the response with one click.

### 4. Cryptographic Clinical Audit Defense Certificate (SHA-256)
* Uses the native W3C WebCrypto API to compute a canonical SHA-256 hash of all source documents and contradiction audit logs.
* Generates a tamper-evident audit badge (`CERT-WC-...`) compliant with electronic evidence standards.
* Includes an interactive **1-Byte Tamper Test** demonstrating how altering a single byte in the medical record immediately trips cryptographic verification failure.

### 5. Interactive 60-Second Judge Tour & Pre-Seeded Benchmarks
* Features 3 pre-seeded patient scenarios:
  * **Case 1: Eleanor Vance (Age 68)** — Cardiology vs. Orthopedics Warfarin/Ibuprofen bleeding hazard.
  * **Case 2: Marcus Thorne (Age 54)** — Buried Penicillin anaphylaxis omission + Metformin dosage drift.
  * **Case 3: Arthur Pendelton (Age 71)** — Ambiguous shorthand (`prn ???`) + Lisinopril titration query.
* Interactive document ingestion modal allowing judges to upload `.txt`/`.json` summaries or paste raw clinical notes for instant real-time re-auditing.

---

## 🛠️ Tech Stack

* **Frontend Framework**: React 19, TypeScript (Strict Mode)
* **Build System**: Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`)
* **Design & Icons**: Lucide React, Canvas Confetti
* **Cryptography**: W3C WebCrypto Native API (`SHA-256`)
* **Deployment Target**: Vercel (`vercel.json` SPA routing)

---

## 🏃 Running Locally

```bash
# Clone and enter the repository
cd wecare-ai

# Install dependencies
npm install

# Start development server
npm run dev

# Run TypeScript check & production build
npm run build
```

---

## 📄 Submission Documents
* [Devpost Project Submission](docs/DEVPOST_SUBMISSION.md)
* [2.5-Minute Demo Video Script](docs/DEMO_VIDEO_SCRIPT.md)
* [Pitch Deck & Slide Blueprint](docs/PITCH_DECK.md)
* [Judge Q&A Defense Sheet](docs/JUDGE_QA_DEFENSE.md)

---

*Disclaimer: WeCare Sentinel is an AI clinical decision support and audit prototype built for SLAY HACKS 2026. It is not an FDA-cleared diagnostic medical device.*
