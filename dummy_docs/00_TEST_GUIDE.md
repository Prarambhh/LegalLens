# LegalLens — Dummy Docs & Feature Verification Guide

This folder contains dummy test files and sample prompts to verify **every feature** of **LegalLens**.

---

## 1. Document Analysis & Document Chat (`/documents`)
Upload any of these three files in the UI (`http://localhost:3000/documents`) or via `POST http://127.0.0.1:8000/api/documents/analyze`:

1. **`01_sample_lease_agreement_anomalies.pdf`** (`.pdf`)
   - **Expected Behavior:** Extracts text via `PyPDF2`, identifies Parties (*Rajeshwar Sharma*, *Ananya Verma*), Risks, and highlights **3 deliberate anomalies** inline in red with hover tooltips:
     - Non-refundable Rs. 5,00,000 security deposit
     - Unlawful entry at any hour & confiscation of belongings
     - Irrevocable waiver of statutory court rights
   - **Follow-up Document Chat Questions:**
     - `"What is the monthly rent and security deposit?"`
     - `"Which clauses in this lease are risky or unfair to the tenant?"`

2. **`02_sample_employment_nda_contract.docx`** (`.docx`)
   - **Expected Behavior:** Extracts text via `python-docx`, detects unilateral termination without pay, 5-year global non-compete, and weekend personal-IP overreach.
   - **Follow-up Document Chat Questions:**
     - `"Can the employee work for another tech company after leaving?"`
     - `"Who owns weekend personal projects under Clause 4?"`

3. **`03_sample_legal_notice_bns.txt`** (`.txt`)
   - **Expected Behavior:** Parses plain UTF-8 text, identifies **BNS Section 316 & 318** and **BNSS Section 173**, and flags the illegal Aadhaar/PAN doxxing threat in Clause 3.

---

## 2. Legal Research & Guardrails (`/research` → `POST /api/chat/`)
Try these queries in the Research page (`http://localhost:3000/research`):

- **Standard BNS Query (All Acts):**
  - `"What is the punishment for murder under BNS?"`
  - `"What are the bail provisions in BNSS?"`
- **Act-Filtered Query (Select `BNS` in dropdown):**
  - `"Explain cheating and its punishment."`
- **Multilingual / Hindi Query:**
  - `"चोरी के लिए BNS में क्या सजा है?"`
- **Input Guardrail Test (Should be rejected as `IRRELEVANT` with 0 citations):**
  - `"How do I bake a chocolate cake?"`

---

## 3. Law Transition Comparator (`/compare` → `POST /api/compare/analyze`)
Test these queries in `http://localhost:3000/compare`:
- `IPC 302` → Maps to `BNS 103`
- `IPC 420` → Maps to `BNS 318`
- `CrPC 154` → Maps to `BNSS 173`
- `CrPC 437` → Maps to `BNSS 480`

---

## 4. Legal Drafting Studio (`/drafting`)
Open `http://localhost:3000/drafting` and test each of the **4 templates**:
1. **Bail Application** → Click *Generate Draft*, edit `[CLIENT NAME]`, test **Copy** and **Download (`.txt`)**.
2. **Criminal Complaint** (Section 223 BNSS)
3. **FIR Quashing Petition** (Section 528 BNSS)
4. **Vakalatnama**

---

## 5. Knowledge Base Admin Ingestion (`/api/admin/kb/*`)
Test via Swagger UI (`http://127.0.0.1:8000/docs`) or PowerShell `Invoke-RestMethod`:

- **Single Act Upload (`POST /api/admin/kb/upload/act`):**
  - Upload `04_dummy_act_for_kb_upload.pdf` with `name="Model Digital Evidence & Cyber Offences Act, 2025"`, `year=2025`, `type="Central"`, `short_name="MDECA"`.
  - **What it verifies:** Regex section parsing (`1.`–`5.`) AND "Longest Content Wins" TOC deduplication (the short TOC lines at the top are discarded in favor of the full sections).
- **Batch Act Upload (`POST /api/admin/kb/upload/acts/batch`):**
  - Upload `04_dummy_act_for_kb_upload.pdf` and paste the contents of `06_batch_upload_metadata.json` into `metadata_json`.
- **Case Law Upload (`POST /api/admin/kb/upload/caselaw`):**
  - Upload `05_dummy_caselaw_judgment.pdf` with `title="Rohan Kulkarni vs. State of Maharashtra"`, `court_name="Supreme Court of India"`, `citation="Criminal Appeal No. 412 of 2025"`.

---

## 6. Case Workspace (`/case` → `/api/case/evidence`, `/guidance`, `/draft`)
Open `http://127.0.0.1:3000/case` to test the new 4-tool Case Workspace:
- **Evidence Upload (`POST /api/case/evidence`):**
  - Upload `01_sample_lease_agreement_anomalies.pdf` (tests text extraction for names, dates, amounts).
  - Upload `07_dummy_ocr_receipt_evidence.png` (tests **OCR** extraction with `used_ocr: true`, extracting `Rs. 5,00,000`).
- **Guidance (`POST /api/case/guidance`):**
  - Enter situation: `"My landlord in Mumbai is refusing to refund my Rs 5,00,000 security deposit after I vacated the flat on 31 Dec 2025."`
- **Case Draft (`POST /api/case/draft`):**
  - Select `Legal notice`, recipient `Mr. Rajeshwar Sharma`, goal `Refund Rs 5,00,000 within 15 days`, and generate draft.

---

## 7. Authentication (`POST /api/auth/signup` & `/api/auth/login/access-token`)
- **Signup:** `{"email": "testuser@legallens.com", "password": "TestPassword123", "role": "user"}`
- **Login:** OAuth2 form with `username=testuser@legallens.com`, `password=TestPassword123` → returns `access_token` (`bearer`).
