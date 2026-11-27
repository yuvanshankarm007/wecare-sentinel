# WeCare Sentinel — 2.5-Minute Demo Video Script

**Target Duration:** 2 minutes 30 seconds  
**Visual Format:** High-resolution screen recording of WeCare Sentinel with clean narration and upbeat clinical tech background audio.

---

### [0:00 - 0:25] ACT I: The Life-or-Death Hook

**Visual:**
Open on a split graphic: on the left, an Inpatient Cardiology Discharge Summary; on the right, an Outpatient Orthopedic Clinic Note. 
Camera zooms into Eleanor Vance's records.

**Voiceover:**
> *"Medical errors are the third leading cause of preventable death. But here is the alarming truth: the danger rarely exists inside a single document—it lurks in the blind spots between multiple hospital visits.*
>
> *Meet Eleanor Vance, a 68-year-old patient. Last month, her cardiologist discharged her on Warfarin, a potent blood thinner. Two weeks later, she visited an orthopedic surgeon for knee pain, who prescribed high-dose Ibuprofen. 
> 
> The orthopedic doctor never saw the cardiology note. Together, these two drugs multiply the risk of fatal internal bleeding by over 400%.
>
> What happens when Eleanor asks an AI if she can take her pills? Standard chatbots guess. WeCare Sentinel audits."*

---

### [0:25 - 0:55] ACT II: The Cross-Document Contradiction Engine

**Visual:**
Switch to the live WeCare Sentinel web app. 
Highlight the **Top Metrics Bar** showing `2 Encounters | 1 Contradiction (Critical)`.
Hover over the **Conflict Alert Matrix** showing the red `CRITICAL: Warfarin + Ibuprofen Bleeding Hazard` card.
Click the source line pill `DOC-2026-10-14-CARDIO Line 7`. Watch the document inspector on the left automatically scroll and highlight line 7 in glowing cyan.

**Voiceover:**
> *"This is WeCare Sentinel. Other hackathon projects translate a single PDF into plain English. WeCare starts where they stop: it reconciles records across time.*
>
> *Our deterministic medical ontology resolves colloquial brand names like Advil and Motrin to Ibuprofen, checks it against active anticoagulation therapy, and instantly flags this lethal bleeding contradiction with verbatim line citations.*
>
> *Notice how clicking any citation badge instantly jumps to the exact sentence and line number in Eleanor's original hospital records. Total transparency. Zero ambiguity."*

---

### [0:55 - 1:30] ACT III: Citation-Grounded Patient Q&A

**Visual:**
Switch focus to the **Patient Safe Q&A** interface on the right.
Click the preset question: *"Can I take Advil / Ibuprofen for my knee pain?"*.
Show the immediate response:
1. Bright red caution banner: `CRITICAL SAFETY CONFLICT DETECTED`.
2. Explanation: DO NOT TAKE ADVIL — Warfarin interaction.
3. Line citations to the Cardiology discharge summary.
4. Yellow status badge: `Confidence 98% · Queued for Doctor`.

**Voiceover:**
> *"Now let's see what happens from the patient's perspective. Eleanor asks: 'Can I take Advil for my knee pain?'*
>
> *Instead of a generic disclaimer, WeCare's confidence-gating engine intercepts the query. It recognizes Advil as an NSAID, detects the active Warfarin prescription, and issues an immediate, high-visibility red alert.*
>
> *And notice our ironclad rule: WeCare refuses to hallucinate advice. Because this is a high-hazard interaction, it automatically deposits the query into Eleanor's doctor triage queue."*

---

### [1:30 - 2:05] ACT IV: Clinician Triage & The Doctor Sign-Off Loop

**Visual:**
Click the **"Doctor Audit HUD"** tab in the top navigation.
The view transitions to the **Clinician Triage & Escalation Console**.
Show the pending item:
- Patient Question: *"Can I take Advil for my knee pain?"*
- Gating Reason: Critical Drug Contraindication.
- AI-Drafted Reply: *"Recommend advising acetaminophen ≤2000mg/day..."*
Click **"Approve & Forward to Patient"**.
Watch celebratory confetti trigger, and the item move into the "Approved & Verified Records" list.

**Voiceover:**
> *"Now we switch to the attending physician's view in the Doctor Audit Console.*
>
> *Here, the care team sees every escalated patient question, alongside an AI-drafted clinical note recommending safe acetaminophen alternatives.*
>
> *The doctor reviews it, can edit the note in one click, and hits 'Approve & Forward'. The patient's app updates instantly with verified physician guidance. Fast, human-in-the-loop decision support."*

---

### [2:05 - 2:30] ACT V: Cryptographic Audit Defense & 1-Byte Tamper Test

**Visual:**
Click **"Audit Cert"** in the top navigation.
The **Clinical Safety & Audit Certificate** modal pops up.
Show the `W3C WebCrypto SHA-256` badge, Document Hash, and Contradiction Fingerprint.
Click the **"Simulate Tamper"** button:
The status flips to bright red `CRYPTOGRAPHIC AUDIT CORRUPTED — 1-Byte discrepancy detected`.
Click **"Restore Valid Hash"** to restore green verification.

**Voiceover:**
> *"Finally, accountability. For healthcare institutions and forensic audits, WeCare Sentinel generates a tamper-evident Clinical Audit Certificate using native W3C WebCrypto SHA-256 hashing.*
>
> *Every raw line and clinical conflict is cryptographically bound into an immutable fingerprint.*
>
> *Watch this: if someone attempts an unauthorized alteration—even by a single byte in the raw chart—the cryptographic hash integrity immediately trips a tamper alert. Complete evidentiary defense compliant with electronic audit standards."*

---

### [2:30 - 2:45] CONCLUSION

**Visual:**
Camera pulls back to show the full WeCare Sentinel dashboard, with the case switcher highlighting other scenarios (Case 2: Buried Penicillin Anaphylaxis, Case 3: Neurologic Shorthand).
End on the logo screen with links to GitHub and the live Vercel deployment.

**Voiceover:**
> *"From buried allergies to silent dosage drift and lethal drug contradictions, WeCare Sentinel bridges the silos of modern healthcare with grounded, verifiable AI.*
>
> *Safe records. Grounded answers. Zero hallucinations. Thank you."*
