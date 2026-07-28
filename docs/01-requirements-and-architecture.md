# Aiventra — Requirements Analysis & System Architecture

## 1. Domain Context: Pharmaceutical QMS Customer Complaints

In pharmaceutical manufacturing (API — Active Pharmaceutical Ingredient, and FDF — Finished
Dosage Form), a **Quality Management System (QMS)** governs how quality-related events are
captured, investigated, and closed under GMP (Good Manufacturing Practice) regulations
(21 CFR 211, ICH Q10, WHO GMP). Key QMS modules include Deviations, CAPA, Change Control,
Complaints, and Audits — Aiventra implements the **Customer Complaint** module and its
downstream links into Risk Assessment and CAPA.

### Complaint Lifecycle (regulatory reality this app models)

1. **Intake** — a complaint arrives via a customer, distributor, or pharmacovigilance channel
   (email, PDF, phone log, portal). It must be logged within a defined SLA (often 24–48h) with
   a unique complaint ID.
2. **Triage / Completeness Check** — QA reviews whether the complaint contains enough
   information (batch/lot number, product name, manufacturing date, complainant details) to
   begin an investigation. Incomplete complaints get a "pending information" status.
3. **Classification** — complaint is categorized (e.g., Product Quality Defect — Critical/Major/
   Minor, Packaging, Adverse Event, Counterfeit Suspicion) and an initial severity/priority is
   assigned. Critical complaints (e.g., contamination, mislabeling that could cause patient harm)
   trigger expedited handling and may require regulatory notification.
4. **Duplicate Detection** — QA checks whether this complaint refers to the same batch/issue as
   an existing open complaint, to avoid duplicate investigations and to spot emerging trends
   (multiple complaints against one batch is itself a signal).
5. **Investigation / Root Cause Analysis (RCA)** — using tools like 5-Why, Fishbone/Ishikawa,
   Fault Tree Analysis; investigators correlate the complaint with batch manufacturing records,
   deviation records, and stability data.
6. **Risk Assessment** — evaluates patient safety impact, likelihood of recurrence, and
   detectability (similar to FMEA scoring) to compute a risk score/severity.
7. **CAPA (Corrective and Preventive Action)** — corrective action addresses the immediate
   issue; preventive action addresses the systemic root cause so it doesn't recur. CAPAs have
   owners, due dates, and effectiveness checks.
8. **Closure & Trending** — complaint is closed with a written resolution communicated back to
   the customer; data feeds into Annual Product Quality Review (APQR) trend analysis.

### Why this shapes the product (not generic CRUD)

- A "Complaint" is not a flat record — it is a state machine (`Draft → Pending Triage → Under
  Investigation → Pending CAPA → Closed → Reopened`) with an audit trail, because GMP requires
  data integrity (ALCOA+: Attributable, Legible, Contemporaneous, Original, Accurate).
- Every field change must be traceable (who, when, why) — hence `Audit Logs` and `Complaint
  History` as first-class entities, not an afterthought.
- Severity/Risk isn't a static dropdown; it's a computed, explainable score (patient safety,
  recurrence likelihood, batch impact) — this is exactly the surface for the AI Copilot.
- CAPA and Root Cause are distinct, linked entities — a complaint can have one investigation
  but multiple CAPAs (corrective + preventive), each independently tracked to closure.

## 2. Product Scope (this build)

Full-scope build per the master prompt. Primary flagship feature: **AI Copilot** — an
assistant (not a chatbot) that reads uploaded complaint documents (PDF/email/text/image-stub),
extracts structured fields via a LangGraph pipeline backed by Groq (`gemma2-9b-it`, with
`llama-3.3-70b-versatile` available for heavier reasoning), and produces a structured
recommendation: summary, severity/risk classification with reasoning, duplicate matches, root
cause suggestion, CAPA suggestion, missing-info flags, and next actions — all rendered live into
the Log Complaint form and a dedicated Copilot panel.

## 3. System Architecture

### 3.1 High-level topology

```
┌─────────────────────┐        ┌──────────────────────────┐        ┌──────────────────┐
│   React + TS SPA     │  REST  │      FastAPI Backend      │  SQL   │   PostgreSQL      │
│  (Redux Toolkit,      │◄──────►│  (Clean Architecture:     │◄──────►│  (complaints,     │
│   MUI, React Query)   │  JSON  │   routers → services →    │        │   users, CAPA,    │
│                       │        │   repositories → models)  │        │   audit_logs, …)  │
└─────────────────────┘        └───────────┬──────────────┘        └──────────────────┘
                                            │
                                            │  invokes
                                            ▼
                                ┌──────────────────────────┐
                                │   LangGraph Agent Graph   │
                                │  Input → Extraction →     │
                                │  Validation → Completeness│
                                │  → Classification →       │
                                │  Duplicate Detection →    │
                                │  Risk Analysis → Root     │
                                │  Cause → CAPA → Summary   │
                                └───────────┬──────────────┘
                                            │ LLM calls
                                            ▼
                                  ┌───────────────────┐
                                  │   Groq API         │
                                  │  gemma2-9b-it /    │
                                  │  llama-3.3-70b     │
                                  └───────────────────┘
```

### 3.2 Backend — Clean Architecture layers

```
app/
  api/            → FastAPI routers (HTTP concerns only: request/response models, status codes)
  schemas/        → Pydantic request/response DTOs (typed contracts, separate from ORM models)
  services/       → business logic (complaint lifecycle rules, orchestrates repos + AI agent)
  repositories/   → data access layer, one per aggregate (ComplaintRepository, UserRepository…)
  models/         → SQLAlchemy ORM models (DB shape only, no business logic)
  agent/          → LangGraph graph definition, nodes, Groq client wrapper
  core/           → config (pydantic-settings/env), security (JWT, password hashing), logging
  db/             → session/engine setup, Alembic migrations
```

Dependency rule: routers depend on services; services depend on repository *interfaces*
(Protocol classes) and are unit-testable with fakes; repositories depend on the DB session.
Dependency injection via FastAPI's `Depends`.

### 3.3 Frontend — feature-folder structure

```
src/
  app/            → store setup, root App, router
  features/
    complaints/   → list, detail, create — slice, api hooks, components
    copilot/      → AI Copilot panel — slice, components
    dashboard/    → executive dashboard widgets
    auth/         → login, JWT handling, RBAC guards
    admin/        → user/role management
  components/     → shared design-system components (Button wrappers, DataTable, StatCard…)
  hooks/          → shared hooks (useDebounce, useCommandPalette…)
  api/            → axios instance, React Query client, typed endpoint functions
  theme/          → MUI theme (Inter, palette, dark mode)
  types/          → shared TS types mirroring backend Pydantic schemas
```

### 3.4 AI Agent — LangGraph node graph

`Input → Extraction → Validation → CompletenessCheck → Classification → DuplicateDetection →
RiskAnalysis → RootCauseRecommendation → CAPARecommendation → SummaryGeneration → JSONOutput`

Each node is a pure function `(ComplaintAgentState) -> ComplaintAgentState`, so nodes are
unit-testable independent of the graph. State is a typed `TypedDict`/Pydantic model carrying
raw text, extracted fields, validation flags, classification, duplicate candidates, risk score,
root cause suggestion, CAPA suggestion, and the running summary — the same shape the API
returns to the frontend as the "AI Session" result.

### 3.5 Auth & RBAC

JWT access + refresh tokens; roles: `admin`, `qa_manager`, `investigator`, `viewer`. Route
guards on both API (dependency-based) and frontend (route-level + component-level).

### 3.6 Cross-cutting

- Structured logging (JSON logs, request IDs) for traceability — mirrors GMP's audit
  requirements and helps interview walkthroughs.
- All mutations to a Complaint write a `ComplaintHistory`/`AuditLog` row inside the same
  transaction (service-layer responsibility, not trigger-based) — keeps logic visible in Python
  for the walkthrough video.
- Alembic migrations from day one so schema evolution is demonstrable.

## 4. Phased delivery plan (tracked in TodoWrite)

1. Requirements & architecture (this doc)
2. Database schema design
3. API design
4. Frontend design system
5. Backend implementation
6. LangGraph agent
7. Redux integration
8. AI Copilot
9. Testing
10. Performance optimization
11. UI polish
12. Documentation
