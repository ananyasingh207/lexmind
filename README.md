# LexMind — AI-Assisted Legal Workflow Management Prototype

**LexMind** is a full-stack legal practice and chamber management prototype built for solo advocates and small law firms in India. It unifies case dockets, client profiles, court hearing cause lists, document storage with local text extraction, task tracking, and offline document-aware legal assistance and drafting inside a single Next.js application.

> **Academic Prototype Notice:** All AI Assistant and AI Drafting capabilities run 100% locally without external AI APIs, API keys, vector databases, or paid services. Generated answers and template drafts are demonstration outputs requiring advocate review before court reliance.

---

## Key Features

### 1. Public Landing & Authentication
- **Cinematic Video Landing Page (`/`)**: Full-screen hero video (`public/videos/hero.mp4`) with **Features**, **How It Works**, and **Resources** sections, plus auth-aware navigation (`Login` / `Sign Up` when signed out; `Dashboard` / `Logout` when signed in).
- **Advocate Registration & Login (`/register`, `/login`)**: Credential-based authentication with `bcryptjs` password hashing and HMAC-SHA256 signed `HttpOnly` session cookies (`lexmind_session`).
- **Strict User-Level Data Isolation**: Every database query and API route validates the signed session cookie and scopes records strictly to the logged-in advocate (`userId`).

### 2. Dashboard (`/dashboard`)
- **Live Chamber Metrics**: Real-time SQLite counts for **Total Cases**, **Active Cases**, **Total Clients**, **Upcoming Hearings**, and **Pending Tasks**.
- **Quick Actions**: One-click modals to add a case, add a client, schedule a hearing, or upload a document.
- **Upcoming Hearings**: Chronological view of upcoming court dates with case number, client, and court name.
- **Case Overview**: SVG donut chart visualizing **Active**, **Pending**, and **Closed** matter distribution.
- **Tasks & Deadlines**: Create, edit, delete, complete/reopen, and filter tasks (`Pending`, `Completed`, `All`).
- **Recent Activity**: Live feed derived from newly created cases, uploaded documents, updated hearings, and completed tasks.

### 3. Case Management & Case Details (`/cases`, `/cases/[id]`)
- **Full CRUD & Filtering**: Create, edit, and delete cases with search by title/case number, status tabs (`All`, `Active`, `Pending`, `Closed`), practice area filter, and court filter.
- **Dedicated Case Dossier (`/cases/[id]`)**:
  - Basic case metadata and associated client profile card
  - **Local Demo Case Summary** synthesized from case records, hearings, tasks, and document excerpts
  - **Chronological Hearing Timeline** with inline add/edit/delete
  - **Case Documents** upload, download, and deletion
  - **Case Tasks** checklist and **Persistent Case Notes** editor

### 4. Client Directory (`/clients`)
- Full CRUD for `Individual`, `Corporate / Pvt Ltd`, `Partnership / LLP`, `MSME / Proprietorship`, and `Trust / Society` clients.
- Search by name, phone, or email, filter by client type, and inspect all linked cases in the Client Details modal.

### 5. Hearing Management (`/hearings`)
- Track upcoming, past, and all hearings chronologically with search by case or court.
- Record hearing type, outcome (`Scheduled`, `Adjourned`, `Interim Order Passed`, `Notice Issued`, `Part-Heard`, `Evidence Recorded`, `Disposed / Reserved`), adjournment reasons, interim order summaries, next action items, and next hearing dates.

### 6. Document Management (`/documents`)
- Upload **PDF**, **TXT**, and **DOCX** files locally (up to 10 MB) with file extension and MIME validation.
- Automatic local text extraction (`unpdf` for PDFs, UTF-8 for TXT, pure-Node ZIP/XML reader for DOCX) stored in SQLite for search and AI retrieval.
- Preview extracted text in-browser, download/open files via ownership-checked `/api/documents/[id]/download`, and delete documents cleanly from both DB and disk.

### 7. AI Legal Assistant — Local Demo Mode (`/assistant`)
- Interactive chat interface backed by persistent SQLite `ChatMessage` history.
- Uses local keyword extraction and legal-intent scoring (`src/lib/assistant.ts`) across the advocate's uploaded document text and case/hearing records.
- Supports optional case scoping and displays **Source References** (document name, category, case number, and matched excerpt) beneath responses.

### 8. AI Drafting Assistant — Template-Based Demo (`/drafting`)
- Generates editable legal drafts across five Indian legal formats:
  - **Legal Notice**
  - **Bail Application**
  - **Written Statement**
  - **Case Summary**
  - **Basic Petition**
- Automatically populates advocate profile, chamber details, client details, case metadata, latest hearing info, and relevant uploaded document excerpts (`[PLACEHOLDER]` markers used when optional fields are absent).
- Supports live editing, **Copy to Clipboard**, and **Download `.TXT`**, with **Source References** displayed below.

### 9. Chamber Settings & Global Utilities (`/settings`)
- Update advocate name, chamber/law firm name, Bar Council enrolment number, chamber phone, and password.
- Top bar includes live cross-entity search (`/api/search`) and a notifications dropdown for upcoming hearings and pending tasks.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, TypeScript) |
| UI & Styling | React 19, Tailwind CSS v4 (`@tailwindcss/postcss`), Lucide React |
| Database & ORM | SQLite (`file:./dev.db`), Prisma ORM v6 |
| Authentication | `bcryptjs` password hashing + HMAC-SHA256 `HttpOnly` cookies |
| File Processing | Local disk storage (`uploads/`) + `unpdf` (PDF) + pure-Node DOCX/TXT extraction |

---

## Database Models (`prisma/schema.prisma`)

- **`User`**: Advocate account, hashed password, chamber name, Bar registration, phone.
- **`Client`**: Client profile linked to `User`.
- **`Case`**: Legal matter linked to `User` and `Client`, including `caseNotes`.
- **`Hearing`**: Court dates, outcomes, adjournments, interim orders, next actions linked to `User` and `Case`.
- **`Document`**: File metadata, safe `storageKey`, and `extractedText` linked to `User` and `Case`.
- **`Task`**: Priority/status/due-date tasks linked to `User` and optionally `Case`.
- **`ChatMessage`**: Assistant conversation history and serialized `sourcesJson` linked to `User` and optionally `Case`.

---

## API Routes Overview

| Endpoint | Methods | Purpose |
| --- | --- | --- |
| `/api/auth/register` | `POST` | Register advocate account & issue session cookie |
| `/api/auth/login` | `POST` | Authenticate advocate & issue session cookie |
| `/api/auth/logout` | `POST` | Clear session cookie |
| `/api/auth/me` | `GET`, `PATCH` | Read/update advocate profile & change password |
| `/api/dashboard` | `GET` | Aggregated metrics, upcoming hearings, tasks, activity |
| `/api/search` | `GET` | Cross-search cases, clients, documents, hearings |
| `/api/cases` | `GET`, `POST` | List/filter cases and create a case |
| `/api/cases/[id]` | `GET`, `PATCH`, `DELETE` | Case dossier + demo summary, update, cascade delete |
| `/api/clients` | `GET`, `POST` | Search/list clients and create a client |
| `/api/clients/[id]` | `GET`, `PATCH`, `DELETE` | Client profile + linked cases, update, delete |
| `/api/hearings` | `GET`, `POST` | Filter/list hearings (`upcoming`, `past`, `all`) and create |
| `/api/hearings/[id]` | `PATCH`, `DELETE` | Update or delete a hearing record |
| `/api/documents` | `GET`, `POST` | Search/list documents and upload + extract text |
| `/api/documents/[id]` | `GET`, `DELETE` | Fetch document metadata/text or delete file + record |
| `/api/documents/[id]/download` | `GET` | Ownership-verified file download/inline preview |
| `/api/tasks` | `GET`, `POST` | Filter/list tasks and create a task |
| `/api/tasks/[id]` | `PATCH`, `DELETE` | Toggle/edit task or delete task |
| `/api/assistant` | `GET`, `POST`, `DELETE` | Chat history, local keyword RAG reply, clear history |
| `/api/drafting` | `POST` | Generate editable template draft with source references |

---

## Local Setup

### Prerequisites
- Node.js 20+ (tested on Node.js `v22.20.0`)
- npm

### 1. Install Dependencies
```bash
git clone https://github.com/ananyasingh207/lexmind.git
cd lexmind
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Default `.env` values:
```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="replace-with-a-random-32-char-secret"
```

### 3. Initialize SQLite & Seed Sample Data
```bash
npx prisma db push
npm run seed
```

### 4. Start the Development Server
```bash
npm run dev
```
Open **`http://localhost:3000`** in your browser.

---

## Demo Accounts

The seed script (`prisma/seed.ts`) populates realistic fictional Indian legal data (Commercial, Sec. 138 NI Act, High Court Writ, Property, Family, and Consumer cases):

- **Primary Demo Advocate**
  - **Email:** `advocate@lexmind.in`
  - **Password:** `Password@123`
  - *(Also accessible via the **Fill** helper on `/login`)*

- **Secondary Advocate (for testing user-level data isolation)**
  - **Email:** `vikram@lexmind.in`
  - **Password:** `Password@123`

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server (`next dev --webpack`) |
| `npm run build` | Build production bundle (`next build --webpack`) |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint checks |
| `npm run seed` | Reset and seed the SQLite database with sample records |

---

## Project Structure

```text
lexmind/
├── prisma/
│   ├── schema.prisma          # SQLite data models & relations
│   └── seed.ts                # Fictional Indian legal sample data seeder
├── public/
│   ├── logos/LexMindLogo.png  # Brand logo
│   └── videos/hero.mp4        # Landing page hero background video
├── src/
│   ├── app/
│   │   ├── (protected)/       # Authenticated dashboard & modules
│   │   │   ├── assistant/     # AI Legal Assistant (Local Demo)
│   │   │   ├── cases/         # Cases list & [id] dossier
│   │   │   ├── clients/       # Client directory
│   │   │   ├── dashboard/     # Chamber overview dashboard
│   │   │   ├── documents/     # Document vault & text preview
│   │   │   ├── drafting/      # Template-based AI Drafting
│   │   │   ├── hearings/      # Court hearing cause list
│   │   │   └── settings/      # Advocate profile & password
│   │   ├── api/               # Next.js App Router REST endpoints
│   │   ├── login/             # Advocate sign-in page
│   │   ├── register/          # Advocate registration page
│   │   └── page.tsx           # Public landing page
│   ├── components/
│   │   ├── modals/            # Reusable Case/Client/Hearing/Document/Task modals
│   │   ├── ui/                # Modal, ConfirmDialog, StatusBadge, Toast, GetStartedButton
│   │   ├── AppShell.tsx       # Persistent sidebar, global search & notifications
│   │   ├── AuthSplitLayout.tsx# Shared split-screen auth layout
│   │   └── LandingNavbar.tsx  # Responsive landing navigation
│   └── lib/
│       ├── assistant.ts       # Local keyword-based retrieval & reply generator
│       ├── auth.ts            # bcryptjs hashing & signed cookie sessions
│       ├── case-summary.ts    # Deterministic demo case summary builder
│       ├── constants.ts       # Legal enums & en-IN formatting helpers
│       ├── drafting.ts        # Template-based legal drafting engine
│       ├── pdf.ts             # PDF, TXT & DOCX text extraction
│       ├── prisma.ts          # Prisma client singleton
│       └── storage.ts         # Path-safe local upload storage
└── package.json
```
