<div align="center">

# ⚖️ LegalLens

### AI-Powered Legal Intelligence & Statutory Transition Platform for Indian Criminal Law

*Navigating India's transition from **IPC (1860) / CrPC (1973) / IEA (1872)** to **BNS / BNSS / BSA (2023)** using Hybrid Vector Search, Multi-Stage RAG, and Document Anomaly Detection.*

[![FastAPI](https://img.shields.io/badge/FastAPI-0.109.0-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Next.js](https://img.shields.io/badge/Next.js-16.1.3-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.3-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/Supabase_PostgreSQL-pgvector-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://github.com/pgvector/pgvector)
[![LangChain](https://img.shields.io/badge/LangChain-0.1.5-1C3C3C?style=for-the-badge&logo=langchain&logoColor=white)](https://www.langchain.com/)
[![Groq](https://img.shields.io/badge/Groq-Llama_3.3_70B-F55036?style=for-the-badge)](https://groq.com/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

</div>

---

## 📖 Overview & Motivation

In July 2024, India replaced its colonial-era criminal justice framework with three new statutory codes enacted in 2023:

| Legacy Statute | Replaced By (Enacted 2023) | Domain |
| :--- | :--- | :--- |
| **Indian Penal Code, 1860 (IPC)** | **Bharatiya Nyaya Sanhita, 2023 (BNS)** | Substantive Criminal Offences & Punishments |
| **Code of Criminal Procedure, 1973 (CrPC)** | **Bharatiya Nagarik Suraksha Sanhita, 2023 (BNSS)** | Criminal Procedure, FIR, Arrest & Bail |
| **Indian Evidence Act, 1872 (IEA)** | **Bharatiya Sakshya Adhiniyam, 2023 (BSA)** | Rules of Evidence & Admissibility |

Because section numbers, statutory definitions, and procedural timelines shifted substantially across these codes (for example, Murder moved from **IPC §302** to **BNS §103**, Cheating from **IPC §420** to **BNS §318**, and FIR registration from **CrPC §154** to **BNSS §173**), lawyers, law students, and citizens face high friction when cross-referencing legacy citations and drafting compliant court filings.

**LegalLens** is a full-stack AI legal assistant engineered to solve four core problems:
1. **Grounded Legal Q&A:** Answers questions strictly from retrieved statutory sections and case law with clickable inline citations (`[1]`, `[2]`), preventing ungrounded LLM hallucinations.
2. **Bidirectional Law Comparison:** Maps old vs. new provisions side-by-side and highlights added and removed statutory phrases.
3. **Compliance-Aware Legal Drafting:** Generates editable Indian court pleadings (Bail Applications under §483 BNSS, Criminal Complaints under §223 BNSS, FIR Quashing Petitions under §528 BNSS, and Vakalatnamas).
4. **Automated Document Auditing & Chat:** Extracts text from uploaded PDFs/DOCX/TXT files, detects risky or unfair clauses with exact-quote inline highlighting, and supports document-grounded Q&A.

---

## ✨ Key Features

### Case workspace (`/case`)

The four home cards open the same workspace. Start with any tool and switch tabs to reuse your situation and evidence.

- **AI Legal Navigator** explains possible options and links them to matching statutory sections. If database search fails or returns nothing, the workspace labels its limited fallback and links to the NCRB [BNS](https://www.ncrb.mha.gov.in/uploads/SankalanPortal/SectionTableBNS.html) and [BNSS](https://www.ncrb.mha.gov.in/uploads/SankalanPortal/SectionTableBNSS.html) indexes.
- **Evidence Analyzer** accepts PDF, DOCX, UTF-8 TXT, PNG, JPEG and WebP. RapidOCR runs on the backend for screenshots and scanned PDF pages. Review the extracted names, dates, amounts and opening excerpt, then edit the notes to include any other relevant facts.
- **Smart Action Plans** share the navigator's assessment. Each checklist step covers a contact, documents and timing. Changing the situation, language or evidence notes requires a new assessment.
- **Document Generator** creates a complaint, legal notice or letter from the situation and evidence notes. Edit, copy or download the draft as UTF-8 text.

The workspace keeps case state in memory. Save your draft before refreshing or leaving. Upload up to five files one at a time, each up to 10 MB. PDFs can have up to 30 pages including 10 scanned pages. The API sends up to 25,000 extracted characters per file to Groq for fact extraction. Guidance and drafts use the situation, filenames and editable notes (up to 1,500 characters per file). Remove sensitive identifiers before uploading.

### Research and document tools

- **🔍 Multi-Stage Hybrid RAG Research (`/research`)**
  - Filterable across **All Acts**, **BNS**, **BNSS**, **BSA**, **IPC**, **CrPC**, and **IEA**.
  - Combines **pgvector cosine similarity**, **PostgreSQL keyword matching**, **domain-specific Legal Term Boosting** (28 core offences/procedures mapped across old and new codes), **case-law vector retrieval**, and **LLM listwise reranking**.
  - Interactive `§` citation cards open a modal showing the exact statutory section text.

- **⚖️ Old ↔ New Law Transition Comparator (`/compare`)**
  - Enter a section or offence (e.g., `IPC 302`, `IPC 420`, `CrPC 154`) to view a **3-column split comparison**: Repealed Law | Change Analysis (`-` removed / `+` added diff highlights) | In-Force Sanhita.

- **✍️ AI Legal Drafting Studio (`/drafting`)**
  - Guided templates for **Bail Application**, **Criminal Complaint**, **FIR Quashing Petition**, and **Vakalatnama** with an interactive editor, one-click clipboard copy, and `.txt` export.

- **📄 Legal Document Analyzer & Chat (`/documents`)**
  - Drag-and-drop upload for `.pdf`, `.docx`, `.doc`, and `.txt`.
  - Extracts structured **Document Type**, **Summary**, **Key Parties**, **Potential Risks**, **Key Dates**, and **Anomalies** (`quote`, `issue`, `suggestion`, `severity`).
  - Highlights exact anomalous substrings inline inside the document viewer with hover tooltips showing remediation suggestions, alongside a dedicated **Chat & AI Search** tab.

- **🌐 7-Language UI & Dark/Light Theme**
  - Instant localization in **English**, **Hindi (हिंदी)**, **Tamil (தமிழ்)**, **Telugu (తెలుగు)**, **Bengali (বাংলা)**, **Marathi (मराठी)**, and **Gujarati (ગુજરાતી)**, plus persistent light/dark mode using OKLCH color tokens.

- **📚 Knowledge Base Ingestion Pipeline (`/api/admin/kb/*` & CLI)**
  - Parses official Gazette PDFs and JSON act files into complete, self-contained sections using regex boundary detection and a **"Longest Content Wins"** deduplication strategy to filter out Table-of-Contents (TOC) noise before embedding.

---

## 🏗️ System Architecture

```mermaid
flowchart TB
    subgraph Client["1. Presentation Layer — Next.js 16 + React 19 + Tailwind CSS v4"]
        UI_Home["Landing Page (/) + Sidebar"]
        UI_Res["Legal Research (/research)"]
        UI_Cmp["Compare Laws (/compare)"]
        UI_Drf["Legal Drafting (/drafting)"]
        UI_Doc["Document Analyzer (/documents)"]
    end

    subgraph Gateway["2. API Gateway — FastAPI 0.109 + Uvicorn ASGI"]
        R_Chat["/api/chat/"]
        R_Cmp["/api/compare/analyze"]
        R_Doc["/api/documents/analyze & /chat"]
        R_Admin["/api/admin/kb/upload/*"]
        R_Auth["/api/auth/ & /health"]
    end

    subgraph Services["3. AI & Business Logic Services"]
        RAG["RAGService (Guardrail, Router, Reranker, Generator)"]
        Search["SearchService (Hybrid Vector + ILIKE + LEGAL_TERM_BOOST)"]
        DocSvc["DocumentService (PyPDF2, python-docx, Anomaly Audit)"]
        KBSvc["KnowledgeBaseService (Regex Chunking + TOC Dedup)"]
        EmbSvc["EmbeddingService (Singleton Encoder)"]
    end

    subgraph Infra["4. Data & Inference Infrastructure"]
        PG[("Supabase PostgreSQL + pgvector (IVFFlat, vector_cosine_ops)")]
        Groq["Groq Cloud LLM (llama-3.3-70b-versatile)"]
        HF["Local SentenceTransformers (paraphrase-multilingual-MiniLM-L12-v2, 384-d)"]
    end

    UI_Res --> R_Chat
    UI_Drf --> R_Chat
    UI_Cmp --> R_Cmp
    UI_Doc --> R_Doc

    R_Chat --> RAG
    R_Cmp --> RAG
    R_Doc --> DocSvc
    R_Admin --> KBSvc

    RAG --> Search
    RAG --> Groq
    Search --> PG
    Search --> EmbSvc
    DocSvc --> Groq
    KBSvc --> PG
    KBSvc --> EmbSvc
    EmbSvc --> HF
```

---

## 🧠 How the 6-Stage RAG Pipeline Works

Rather than relying on naive single-shot vector similarity, `RAGService` (`backend/app/services/rag_service.py`) executes a structured multi-stage pipeline:

```mermaid
flowchart LR
    Q["User Query + Act Filter"] --> G["1. Input Guardrail (Indian Law?)"]
    G -- "irrelevant" --> Exit["Early Return (0 Citations)"]
    G -- "relevant" --> R["2. Intent Router (research / comparison / drafting / definition)"]
    R --> H["3. Hybrid Search (fetch_k=40) + CaseLaw Search (top_k=3)"]
    H --> RR["4. LLM JSON Reranker (Score 0-10, Top 15)"]
    RR --> CF["5. Context Budgeter (2.5k/sec, 20k total)"]
    CF --> GEN["6. Grounded Answer + Inline Citations"]
```

### Hybrid Scoring Formula (`SearchService`)

Each retrieved statutory section $s$ for query $q$ is scored by combining dense semantic similarity, lexical keyword matching, and deterministic legal-domain boosting:

$$S_{\text{combined}}(q, s) = 0.7 \cdot S_{\text{cos}}(q, s) + 0.3 \cdot S_{\text{kw}}(q, s) + B_{\text{term}}(q, s)$$

- **Semantic Search ($0.7$ weight):** Encodes queries locally into **384-dimensional** vectors via `paraphrase-multilingual-MiniLM-L12-v2` and queries `pgvector` using cosine similarity (`1 - cosine_distance`) over an `ivfflat` index (`lists = 100`).
- **Keyword Search ($0.3$ weight):** Performs case-insensitive `ILIKE` token matching across `section_number`, `title`, and `content` so exact citations like `"Section 483"` or `"420"` are never lost.
- **Legal Term Boost ($B_{\text{term}}$):** Matches **28 canonical legal terms** (e.g., *murder*, *robbery*, *cheating*, *rape*, *fir*, *anticipatory bail*, *remand*) to explicit `(Act, Section)` pairs across IPC/BNS and CrPC/BNSS—injecting missing critical sections with priority score `1.5` or adding `+0.5` to already-retrieved matches.

---

## 🛠️ Tech Stack & Why We Chose It

| Layer | Technology | Why It Was Chosen |
| :--- | :--- | :--- |
| **Backend API** | **FastAPI 0.109** + **Uvicorn** | Native `async/await` prevents blocking during concurrent PostgreSQL queries and external LLM calls; Pydantic models enforce strict request/response validation. |
| **Database & Vector Store** | **Supabase PostgreSQL** + **pgvector 0.2.4** | Stores relational tables (`acts`, `mappings`, `users`) alongside `VECTOR(384)` embeddings in one ACID database—enabling SQL joins + vector search without cross-DB sync drift. |
| **Async ORM Driver** | **SQLAlchemy 2.0** + **asyncpg** (`NullPool`) | High-throughput async PostgreSQL access configured with `statement_cache_size=0` for full compatibility with Supabase's PgBouncer transaction pooler. |
| **Embeddings** | **HuggingFace `sentence-transformers`** (`paraphrase-multilingual-MiniLM-L12-v2`) | Runs locally in-process (zero embedding API cost/latency), produces compact 384-d vectors, and aligns English and Hindi legal semantics. |
| **LLM & Orchestration** | **LangChain 0.1.5** + **Groq (`llama-3.3-70b-versatile`)** | LCEL chains cleanly separate guardrails, routing, reranking, and JSON anomaly extraction; Groq LPU inference keeps multi-step sequential LLM calls fast. |
| **Document Parsing** | **PyPDF2 3.0.1** + **python-docx 1.1.0** | In-memory (`BytesIO`) extraction from PDF, DOCX, and TXT files without temporary disk writes. |
| **Authentication** | **python-jose (HS256 JWT)** + **passlib (bcrypt)** | Stateless OAuth2 Bearer tokens with 12-round bcrypt password hashing and UTF-8 72-byte truncation protection. |
| **Frontend** | **Next.js 16.1** + **React 19** + **TypeScript 5** | App Router cleanly separates workspace modules (`/research`, `/compare`, `/drafting`, `/documents`) under a shared layout, sidebar, and type-safe providers. |
| **Styling** | **Tailwind CSS v4** (OKLCH tokens) + **Lucide Icons** | Perceptually uniform light/dark color system with responsive split-pane layouts and minimal CSS overhead. |

---

## 🗄️ Database Schema (`pgvector`)

```mermaid
erDiagram
    acts ||--o{ sections : "contains (cascade delete)"
    sections ||--o{ mappings : "old_section_id"
    sections ||--o{ mappings : "new_section_id"

    acts {
        int id PK
        varchar name UK
        varchar short_name
        int year
        enum type "Central | State"
        varchar description
    }

    sections {
        int id PK
        int act_id FK
        varchar chapter_number
        varchar section_number
        varchar title
        text content
        vector_384 embedding "IVFFlat cosine index"
        varchar keywords
    }

    mappings {
        int id PK
        int old_section_id FK "Nullable for NEW"
        int new_section_id FK "Nullable for REPEALED"
        enum change_type "Replaced|Repealed|New|Unchanged|Merged|Split"
        text description_of_change
        text removed_text
        text added_text
    }

    case_law {
        int id PK
        varchar title
        varchar citation
        varchar court_name
        date judgment_date
        text content
        text headnotes
        vector_384 embedding "IVFFlat cosine index"
    }

    users {
        int id PK
        varchar email UK
        varchar hashed_password
        enum role "admin | user"
        bool is_active
    }
```

---

## 🔌 API Endpoints

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/` & `/health` | Service health check, database connectivity status, and active embedding model |
| `POST` | `/api/chat/` | 6-stage RAG legal Q&A and legal drafting (`message`, `act_filter`, `top_k`) |
| `GET` | `/api/chat/health` | Chat service liveness check |
| `POST` | `/api/compare/analyze` | Bidirectional Old ↔ New statutory comparison (`query`) |
| `POST` | `/api/documents/analyze` | Multipart PDF/DOCX/TXT parsing + JSON summary, risks, and exact-quote anomalies |
| `POST` | `/api/case/evidence` | Multipart `file` returning text, detected facts, OCR and truncation flags |
| `POST` | `/api/case/guidance` | Situation, response language and optional evidence notes returning an assessment, sources, options and checklist |
| `POST` | `/api/case/draft` | Same input plus document kind, optional recipient and goal returning editable text |
| `POST` | `/api/documents/chat` | Context-grounded Q&A over an uploaded document (`query`, `document_text`) |
| `POST` | `/api/admin/kb/upload/act` | Ingest a single statute PDF/DOCX/TXT with TOC deduplication and vectorization |
| `POST` | `/api/admin/kb/upload/acts/batch` | Batch ingest multiple statute PDFs mapped via JSON metadata |
| `POST` | `/api/admin/kb/upload/caselaw` | Ingest court judgment text and vector embeddings |
| `POST` | `/api/auth/signup` | Register a user account with bcrypt hashing |
| `POST` | `/api/auth/login/access-token` | OAuth2 password flow returning an HS256 JWT bearer token |

---

## 📂 Repository Structure

```text
LegalLens/
├── backend/
│   ├── app/
│   │   ├── api/                 # FastAPI routers (chat, compare, documents, admin, auth, deps)
│   │   ├── core/                # JWT & bcrypt security utilities
│   │   ├── models/              # SQLAlchemy + pgvector models (acts, sections, mappings, case_law, user)
│   │   ├── schemas/             # Pydantic auth schemas
│   │   ├── services/            # rag_service, search_service, document_service, kb_service, embedding_service
│   │   ├── config.py            # Environment settings & asyncpg URL normalization
│   │   ├── database.py          # Lazy AsyncEngine (NullPool) & pgvector init
│   │   └── main.py              # FastAPI app, CORS, lifespan & router wiring
│   ├── scripts/                 # CLI ingestion (ingest_law.py, ingest_caselaw.py), DB checks & tests
│   ├── requirements.txt         # Python dependencies
│   └── .env.example             # Environment variable template
├── data/
│   ├── sample_bns.json          # Sample Bharatiya Nyaya Sanhita (2023) sections
│   └── sample_caselaws.json     # Sample Supreme Court & High Court judgments
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── page.tsx         # Landing page
    │   │   ├── research/        # AI Legal Research chat & citation modal
    │   │   ├── compare/         # Side-by-side IPC ↔ BNS diff view
    │   │   ├── drafting/        # Template-based court document drafting studio
    │   │   ├── documents/       # Document upload, anomaly highlighter & doc chat
    │   │   ├── layout.tsx       # Root layout with Theme & Language providers
    │   │   └── globals.css      # Tailwind v4 OKLCH theme variables
    │   ├── components/          # Sidebar, LanguageProvider, ThemeProvider
    │   ├── i18n/                # Localization JSONs (en, hi, ta, te, bn, mr, gu)
    │   └── lib/api.ts           # Typed API client wrapper
    └── package.json
```

---

## 🚀 Getting Started (Local Setup)

### Prerequisites
- **Python 3.10+**
- **Node.js 18+** and `npm`
- **PostgreSQL** with `pgvector` enabled (e.g., **Supabase**)
- **Groq API Key** (and **Google API Key** as configured in `Settings`)

### 1. Backend Setup

```bash
cd backend

# Create and activate virtual environment (or use root .venv)
python -m venv .venv
# Windows: .venv\Scripts\activate  |  Linux/macOS: source .venv/bin/activate

pip install -r requirements.txt
```

Create `backend/.env` based on `backend/.env.example`:

```env
DATABASE_URL=postgresql+asyncpg://<user>:<password>@<host>:5432/postgres
GOOGLE_API_KEY=your_google_api_key
GROQ_API_KEY=your_groq_api_key
CASE_MODEL=openai/gpt-oss-120b
EMBEDDING_MODEL=sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2
EMBEDDING_DIMENSION=384
DEBUG=true
LOG_LEVEL=INFO
```

Seed sample statutory & case-law data and start the API server:

```bash
# Optional: ingest sample BNS sections and case laws
python scripts/ingest_law.py --input ../data/sample_bns.json
python scripts/ingest_caselaw.py

# Start FastAPI server on port 8000
uvicorn app.main:app --reload --port 8000
```

> Interactive API docs will be available at `http://localhost:8000/docs`.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

The case workspace uses `http://127.0.0.1:8000` by default. Set `NEXT_PUBLIC_API_URL` in `frontend/.env.local` to override it. The backend's `CASE_MODEL` selects the Groq model for these four tools. It must support JSON output.

Run `python -m unittest discover -s tests -v` from `backend` to test the workspace with local OCR and simulated AI and database responses.

---

## 🔮 Known Limitations & Future Roadmap

- **Enable Admin Auth Guards for Production:** Uncomment `Depends(deps.get_current_admin)` in `backend/app/api/admin.py`, enforce default `USER` role on `/api/auth/signup`, and separate `JWT_SECRET_KEY` from `GOOGLE_API_KEY`.
- **Full-Text Search Upgrade:** Replace `ILIKE` keyword matching in `SearchService` with PostgreSQL `GIN`-indexed `tsvector`/`ts_rank` (BM25-style ranking).
- **Pre-Populated Statutory Mappings:** Populate the `mappings` table across all BNS/BNSS/BSA provisions to reduce reliance on LLM fallback in `/api/compare/analyze`.
- **Browser OCR & PDF Brief Export:** Wire up the already-installed `tesseract.js` (for scanned vernacular FIR images) and `jspdf` (for exporting drafted pleadings and audit reports as PDFs).
- **Unified Frontend API Client:** Consolidate hardcoded `http://127.0.0.1:8000` `fetch` calls in page components onto `frontend/src/lib/api.ts` using `NEXT_PUBLIC_API_URL`.

---

> **Disclaimer:** *LegalLens provides AI-assisted legal information and statutory reference tools—not formal legal advice. Always consult a qualified advocate for case-specific legal counsel.*
