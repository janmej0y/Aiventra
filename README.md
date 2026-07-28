<div align="center">

# 💊 Aiventra

### AI-Powered Pharmaceutical Complaint Intelligence Platform

*Log a complaint. Let AI triage, assess risk, and suggest CAPA — before your investigator even opens the file.*

[![Frontend](https://img.shields.io/badge/frontend-React%2019%20%2B%20TypeScript-61DAFB?logo=react&logoColor=white)](#-tech-stack)
[![Backend](https://img.shields.io/badge/backend-FastAPI-009688?logo=fastapi&logoColor=white)](#-tech-stack)
[![AI](https://img.shields.io/badge/AI-LangGraph%20%2B%20Groq-orange)](#-langgraph-ai-workflow)
[![Database](https://img.shields.io/badge/database-PostgreSQL%2016-4169E1?logo=postgresql&logoColor=white)](#-database-schema)
[![Tests](https://img.shields.io/badge/backend%20tests-31%20passing-brightgreen)](#-testing)
[![License](https://img.shields.io/badge/built%20for-AIVOA.AI-6f42c1)](#)

</div>

---

## 🩺 What is this?

**Aiventra** is an AI-first Quality Management System (QMS) module that automates customer
complaint intake, document understanding, AI-assisted investigation, risk assessment, and
complaint lifecycle management for pharmaceutical manufacturing companies (API and FDF).

Drop in a complaint email, PDF, or just paste raw text (or **dictate it by voice** 🎙️) — a
9-node LangGraph pipeline extracts the structured fields, classifies severity, checks for
duplicates, scores patient-safety risk, suggests a root cause, and drafts CAPA actions, all
before a human investigator picks up the case.

> Built for the **AIVOA.AI Round 1 — AI Product Engineer** assignment. See
> [`docs/01-requirements-and-architecture.md`](docs/01-requirements-and-architecture.md) for the
> full domain analysis and architecture rationale.

---

## ✨ Highlights

| | |
|---|---|
| 🤖 **9-node AI pipeline** | Extraction → Validation → Completeness → Classification → Duplicate Detection → Risk Analysis → Root Cause → CAPA → Summary |
| 🎙️ **Voice in, voice out** | Dictate a complaint by mic, have the AI's risk summary read back aloud — 100% browser-native, no extra API |
| 🚨 **Live risk scoring** | FMEA-style patient-safety × recurrence × detectability scoring, 1–125 scale, color-coded critical/major/minor |
| 🧭 **Click-through dashboard** | Stat cards and the risk-distribution chart jump straight into a pre-filtered complaint inbox |
| 🔐 **Real RBAC** | JWT auth, 4 roles (Admin / QA Manager / Investigator / Viewer), full audit trail (ALCOA+) |
| 🌗 **Light & dark, fully themed** | One design system, every page, no half-styled corners |

---

## 🏗️ Architecture

```
┌─────────────────────┐   REST/JSON  ┌──────────────────────────┐   SQL   ┌──────────────────┐
│   React + TS SPA     │◄────────────►│      FastAPI Backend      │◄───────►│   PostgreSQL      │
│  Redux Toolkit, MUI,  │              │  routers → services →     │         │  13 tables:       │
│  React Query, Router  │              │  repositories → models    │         │  complaints, CAPA,│
└─────────────────────┘              └───────────┬──────────────┘         │  audit_logs, ...   │
                                                  │                        └──────────────────┘
                                                  │ invokes
                                                  ▼
                                      ┌──────────────────────────┐
                                      │   LangGraph Agent Graph   │
                                      │  9 sequential nodes:      │
                                      │  Extraction → Validation  │
                                      │  → Completeness →         │
                                      │  Classification →         │
                                      │  Duplicate Detection →    │
                                      │  Risk Analysis → Root     │
                                      │  Cause → CAPA → Summary   │
                                      └───────────┬──────────────┘
                                                  │ LLM calls
                                                  ▼
                                        ┌───────────────────┐
                                        │   Groq API         │
                                        │  llama-3.1-8b-inst.│
                                        │  llama-3.3-70b-... │
                                        └───────────────────┘
```

🧱 **Backend** follows Clean Architecture layering: FastAPI routers handle only HTTP concerns,
services own business logic (including the complaint lifecycle state machine and audit trail
writes), repositories isolate data access per aggregate, and SQLAlchemy models describe DB shape
only. Dependency injection is wired via FastAPI's `Depends`.

🎨 **Frontend** is a feature-folder React SPA: each domain (`complaints`, `copilot`, `dashboard`,
`auth`, `admin`, `analytics`, `audit`, `settings`) owns its slice, components, and hooks. Shared
design-system primitives (`StatusChip`, `SeverityChip`, `StatCard`, `EmptyState`, `PageHeader`,
`ChartCard`) live in `components/ui`.

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| 🖥️ Frontend | React 19, TypeScript, Redux Toolkit, React Router, Material UI, React Hook Form + Zod, Axios, TanStack React Query, Recharts, Lucide Icons |
| ⚙️ Backend | Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2.0, Alembic |
| 🧠 AI | LangGraph, langchain-groq, Groq (`llama-3.1-8b-instant` primary, `llama-3.3-70b-versatile` for heavier reasoning) |
| 🎙️ Voice | Web Speech API — `SpeechRecognition` (input) + `SpeechSynthesis` (output), browser-native, no external service |
| 🗄️ Database | PostgreSQL 16 |
| 🔐 Auth | JWT (access + refresh), bcrypt password hashing, RBAC (admin / qa_manager / investigator / viewer) |
| 🐳 Infra | Docker, Docker Compose |
| ✅ Testing | pytest (backend), Vitest + Testing Library (frontend) |

---

## 📁 Folder Structure

```
Aiventra/
├── backend/
│   ├── app/
│   │   ├── api/v1/          # FastAPI routers (auth, complaints, ai_copilot, attachments, dashboard, audit_logs)
│   │   ├── schemas/         # Pydantic request/response DTOs
│   │   ├── services/        # Business logic (complaint lifecycle, AI orchestration, dashboard aggregation)
│   │   ├── repositories/    # Data access layer
│   │   ├── models/          # SQLAlchemy ORM models + enums
│   │   ├── agent/           # LangGraph graph, nodes, Groq client wrapper, Copilot Q&A
│   │   ├── core/            # Config, JWT/security
│   │   └── db/              # Session, Alembic migrations, seed script
│   ├── tests/
│   │   ├── unit/            # Pure-function tests (agent nodes, lifecycle rules) — no DB needed
│   │   └── integration/     # Repository/service tests against real Postgres
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── app/             # Redux store, router, ui slice
│   │   ├── features/        # complaints, copilot, dashboard, auth, admin, analytics, audit, settings
│   │   ├── components/      # layout/ (Sidebar, Topbar, CommandPalette) + ui/ (design-system primitives)
│   │   ├── api/              # Axios client + typed endpoint functions
│   │   ├── hooks/            # Reusable hooks (voice input/output, count-up animation)
│   │   ├── types/            # TypeScript types mirroring backend Pydantic schemas
│   │   └── theme/            # MUI theme, design tokens, dark mode
│   └── Dockerfile
├── docs/
│   └── 01-requirements-and-architecture.md
├── .gitignore
└── docker-compose.yml
```

---

## 🚀 Getting Started

### Prerequisites

- 🐳 Docker Desktop (recommended path), **or** Python 3.12+ and Node.js 22+ with a local Postgres 16
- 🔑 A free [Groq API key](https://console.groq.com) for the AI features

### Option A — Docker Compose 🐳 (recommended)

```bash
cp backend/.env.example backend/.env
# edit backend/.env and set GROQ_API_KEY

docker compose up --build
```

This starts Postgres, runs Alembic migrations, and boots both the backend (`:8000`) and
frontend (`:5173`).

Seed demo data (run once, from the backend container or locally against the same DB):

```bash
docker compose exec backend python -m app.db.seed
```

### Option B — Run locally without Docker

**⚙️ Backend:**

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate      # macOS/Linux
pip install -r requirements.txt
cp .env.example .env            # set DATABASE_URL and GROQ_API_KEY
alembic upgrade head
python -m app.db.seed
uvicorn app.main:app --reload
```

**🖥️ Frontend:**

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Visit **`http://localhost:5173`** 🎉

---

## 🔐 Environment Variables

**`backend/.env`** (see `backend/.env.example`):

| Variable | Description |
|---|---|
| `DATABASE_URL` | SQLAlchemy connection string, e.g. `postgresql+psycopg://aiventra:aiventra@localhost:5432/aiventra` |
| `JWT_SECRET_KEY` | Secret used to sign access/refresh tokens |
| `GROQ_API_KEY` | Your Groq API key ([console.groq.com](https://console.groq.com)) |
| `GROQ_PRIMARY_MODEL` | Default `llama-3.1-8b-instant` |
| `GROQ_CONTEXT_MODEL` | Default `llama-3.3-70b-versatile`, used for risk/root-cause/CAPA reasoning |
| `CORS_ORIGINS` | JSON array of allowed frontend origins |
| `MAX_UPLOAD_SIZE_MB` | Attachment upload limit (default 10) |

**`frontend/.env`** (see `frontend/.env.example`):

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Backend API base URL, e.g. `http://localhost:8000/api/v1` |

> ⚠️ **Never commit `.env`.** The repo's [`.gitignore`](.gitignore) already excludes it — only
> `.env.example` (no real secrets) is tracked.

---

## 🗄️ Database Schema

13 tables modeling the full complaint lifecycle:

| Table | Purpose |
|---|---|
| 👤 `users` | Accounts, roles (RBAC) |
| 🏢 `customers` | Complainant/organization details |
| 💊 `products` | Product master (name, strength/grade, API/FDF) |
| 📋 `complaints` | Aggregate root — origin, product/batch identification, complaint details, lifecycle status |
| 📎 `attachments` | Uploaded documents + extracted text |
| 🕓 `complaint_history` | Field-level change log (ALCOA+ audit trail) |
| 💬 `comments` | Investigator notes (internal/external) |
| ⚠️ `risk_assessments` | FMEA-style AI or manual risk scoring |
| ✅ `capas` | Corrective and Preventive Actions, linked to a complaint |
| 🧾 `audit_logs` | System-wide mutation trail |
| 🤖 `ai_sessions` | One row per LangGraph pipeline run — full agent output snapshot |
| 🔗 `duplicate_mappings` | AI-detected candidate duplicate complaints |
| 🔔 `notification_queue` | In-app notification delivery queue |

The complaint lifecycle is a state machine enforced in `ComplaintService`:

```
draft → pending_triage → { pending_information ⇄ pending_triage | under_investigation }
under_investigation → { pending_capa | closed }
pending_capa → closed
closed → reopened → under_investigation
```

---

## 🧠 LangGraph AI Workflow

The complaint intake pipeline is a 9-node LangGraph graph (`app/agent/graph.py`):

```
extraction → validation → completeness → classification → duplicate_detection
  → risk_analysis → root_cause → capa_recommendation → summary
```

| # | Node | LLM? | Purpose |
|---|---|---|---|
| 1️⃣ | **Extraction** | llama-3.1-8b-instant | Pulls structured fields (customer, product, batch, dates, description) from raw text/document |
| 2️⃣ | **Validation** | — | Deterministic sanity checks (date ordering, non-negative quantities) |
| 3️⃣ | **Completeness** | — | Flags missing mandatory fields for the Log Complaint form |
| 4️⃣ | **Classification** | llama-3.1-8b-instant | Assigns complaint type + initial severity/priority with reasoning |
| 5️⃣ | **Duplicate Detection** | — | Batch-number + description-similarity heuristic against existing complaints |
| 6️⃣ | **Risk Analysis** | llama-3.3-70b-versatile | FMEA-style scoring: patient safety impact × recurrence likelihood × detectability |
| 7️⃣ | **Root Cause** | llama-3.3-70b-versatile | Suggests a probable root cause category (Man/Machine/Material/Method/Measurement/Environment) |
| 8️⃣ | **CAPA Recommendation** | llama-3.3-70b-versatile | Proposes one corrective + one preventive action |
| 9️⃣ | **Summary** | llama-3.1-8b-instant | Executive summary + recommended next actions for the investigator |

Each node is a pure function over a typed `ComplaintAgentState` (TypedDict), independently unit
tested with mocked LLM calls (`backend/tests/unit/`). LLM output is parsed as strict JSON with
retry-on-malformed-response (`tenacity`), and every node degrades gracefully to a safe default
on failure rather than crashing the pipeline.

The same graph powers two entry points:

- 📥 **Standalone intake** (`POST /api/v1/ai/intake/analyze`) — runs before a complaint exists,
  used to autofill the Log Complaint form from an uploaded document or pasted text.
- 🔁 **Complaint re-analysis** (`POST /api/v1/ai/complaints/{id}/analyze`) — runs against a saved
  complaint, persisting an `AISession` + `RiskAssessment` + `DuplicateMapping` rows.

A separate lightweight Q&A path (`app/agent/copilot_qa.py`, `POST /api/v1/ai/ask`) grounds
conversational answers in a specific complaint's record and its latest AI session — this is
what powers "Ask AI Copilot" on the complaint detail page.

---

## 🎙️ Voice Input & Output

The AI Complaint Intake Assistant supports hands-free dictation and read-aloud responses, both
via the browser's native Web Speech API — **no external speech service, API key, or network
round trip involved.**

| Direction | API used | Implementation |
|---|---|---|
| 🎤 **Input** (dictate a complaint) | `SpeechRecognition` (`webkitSpeechRecognition` in Chrome/Edge) | `frontend/src/hooks/useVoiceInput.ts` |
| 🔊 **Output** (read a response aloud) | `SpeechSynthesis` | `frontend/src/hooks/useVoiceOutput.ts` |

**How it works:**

- 🎤 A mic button sits in the intake composer next to the attach/send controls
  (`AIIntakeAssistant.tsx`). Clicking it starts `SpeechRecognition` with `interimResults: true`;
  live partial transcript is shown as the input's placeholder while listening, and the final
  transcript is appended into the draft text box for the user to review or edit — it does not
  auto-submit, since a pharma complaint's batch numbers and product names are exactly the kind of
  detail generic browser STT can mangle.
- 🔊 Every AI result bubble in the chat gets a speaker icon. Clicking it composes a short spoken
  summary (severity + complaint type + the AI's own executive summary + risk reasoning, when
  present) and passes it to `SpeechSynthesisUtterance`. Only one bubble can speak at a time —
  starting a new one cancels whatever is currently playing.
- 🧭 Both hooks feature-detect at mount (`isSupported`) and the corresponding UI element (mic
  button, speaker icon) simply doesn't render when unsupported, rather than showing a button that
  silently fails. `SpeechRecognition` is Chrome/Edge-only as of this writing; Firefox and most
  Safari versions don't implement it. `SpeechSynthesis` has much broader support (Chrome, Edge,
  Safari, Firefox).
- ⚠️ Mic permission denial, no-speech timeouts, and other recognition errors surface as an inline
  message under the composer instead of failing silently.

No backend changes were needed — voice input feeds into the existing `analyzeText(text: string)`
path (`useComplaintIntake.ts`) exactly as if the text had been typed or pasted, and voice output
reads the existing `IntakeAnalysisResult.summary` / `risk_assessment.reasoning` fields the AI
pipeline already produces.

---

## 📚 API Documentation

Once the backend is running, interactive Swagger docs are available at:

```
http://localhost:8000/docs
```

Key endpoint groups:

- 🔐 `POST /api/v1/auth/login`, `/refresh`, `/register`, `GET /auth/me`
- 📋 `GET/POST/PATCH/DELETE /api/v1/complaints` + `/history`, `/comments`, `/capas`
- 📎 `POST /api/v1/attachments/upload`
- 🤖 `POST /api/v1/ai/intake/analyze`, `POST /api/v1/ai/complaints/{id}/analyze`, `GET .../sessions`, `POST /api/v1/ai/ask`
- 📊 `GET /api/v1/dashboard/overview`
- 🧾 `GET /api/v1/audit-logs`

---

## ✅ Testing

**Backend:**

```bash
cd backend
pytest tests/unit -v                    # 31 tests, no DB required
pytest tests/integration -m integration  # requires: docker compose up -d postgres
```

**Frontend:**

```bash
cd frontend
npm run test    # Vitest — component and Redux slice tests
```

---

## 👥 Demo Accounts & Data

After running `python -m app.db.seed`:

| Email | Password | Role |
|---|---|---|
| `admin@aiventra.ai` | `Admin@123` | 🛡️ Admin |
| `qa.manager@aiventra.ai` | `Password@123` | 🧪 QA Manager |
| `investigator@aiventra.ai` | `Password@123` | 🔍 Investigator |

The seed script generates 40 realistic pharmaceutical complaints spanning packaging damage,
broken bottles, incorrect labeling, API impurity, temperature excursions, tablet cracking, seal
leakage, contamination, batch mix-ups, and shipping damage — with associated risk assessments,
CAPA records, and history entries.

---

## 📦 Deployment

`docker-compose.yml` at the repo root orchestrates Postgres, backend, and frontend containers
for a single-host deployment. For production:

- 🔑 Set a strong `JWT_SECRET_KEY` and real `GROQ_API_KEY` via environment/secrets manager, not `.env` in the image.
- 🗄️ Point `DATABASE_URL` at a managed Postgres instance; run `alembic upgrade head` as a release step.
- 🌐 Serve the frontend build (`frontend/Dockerfile` multi-stage build) behind a reverse proxy/CDN.
- 🚧 Restrict `CORS_ORIGINS` to the real frontend origin.

---

## 🔭 Future Improvements

- 🔍 Replace the heuristic duplicate-detection node with embedding-based semantic search (pgvector).
- 🔔 WebSocket-based live notifications instead of the polling notification queue.
- 🏭 Multi-tenant support for multiple manufacturing sites.
- ✍️ E-signature / approval workflow for CAPA closure per 21 CFR Part 11.
- 🧪 Structured evaluation harness for the LangGraph pipeline (golden complaint set + assertions on
  classification/risk accuracy) to catch prompt regressions.

---

<div align="center">

Made with 💊 + 🤖 for the **AIVOA.AI Round 1 — AI Product Engineer** assignment.

</div>
