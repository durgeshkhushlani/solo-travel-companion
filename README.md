<div align="center">

# ✈️ Solo Travel Companion

### Connect · Explore · Travel Together

*Solo trips, never alone.* Post a trip, find your crew, chat before you go.

### 🌐 Live: [solo-travel-companion.vercel.app](https://solo-travel-companion.vercel.app)

![Node](https://img.shields.io/badge/Node-20+-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-pgvector-4169E1?logo=postgresql&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-realtime-010101?logo=socket.io)
![Gemini](https://img.shields.io/badge/AI-Gemini-8E75B2?logo=googlegemini&logoColor=white)
![Tests](https://img.shields.io/badge/tests-426%20unit%20%7C%2074%20integration%20%7C%20166%20frontend-brightgreen)

</div>

---

## 🌍 What is it?

STC is a full-stack web app for solo travellers. A **Host** publishes a **Travel Plan** with a day-by-day itinerary, other travellers send a **Join Request**, and accepted **Companions** become **Friends** who can chat privately. An AI layer helps write itineraries, ranks the best matches and answers questions about trips.

## ✨ Features

| | |
|---|---|
| 🗺️ **Travel Plans** | Day-by-day itineraries, fixed interest tags, dates, Max Companions |
| 🔎 **Explore feed** | Search, tag and date filters, "Open only", recommendations with a personal reason |
| 🤝 **Join Requests** | Host accepts or rejects; status turns OPEN → FULL automatically |
| 💬 **Chat** | Real-time private chat with timestamps and an unread badge |
| 👤 **Profiles** | Avatar, bio, travel style, interests, trips hosted and joined |
| 🤖 **AI** | Itinerary generator, companion matching, Travel Assistant (a LangGraph agent over Gemini) |
| 🔎 **People search** | Find travellers by name and send a Friend Request; search your own Friends |
| 🛡️ **Admin** | Stats, deactivate users, **Hide** a plan (reversible) or **Delete permanently** |
| 🚫 **Safety** | Block users, confirmation dialogs for every risky action, role-based access |

## 🧠 How it fits together

```mermaid
flowchart LR
    U([Traveller]) --> FE[React + Vite SPA]
    FE -- REST /api --> BE[Express API]
    FE -- WebSocket --> SIO[Socket.IO]
    SIO --- BE
    BE --> DB[(PostgreSQL + pgvector)]
    BE -- itinerary, matching, assistant --> G[[Gemini API]]
```

The backend is layered so the rules live in one place:

```mermaid
flowchart TD
    R[Routes + validation - zod] --> C[Controllers]
    C --> S[Services - product rules]
    S --> Repo[Repositories - Prisma / SQL]
    S --> AI[AI ports - LlmClient, Embedder]
    AI --> GA[Gemini adapter]
    Repo --> PG[(PostgreSQL)]
```

## 🧳 Trip life cycle

```mermaid
sequenceDiagram
    actor Host
    actor Companion
    participant STC
    Host->>STC: Create Travel Plan (Max Companions = 2)
    Companion->>STC: Join Request
    STC-->>Host: Pending request
    Host->>STC: Accept
    STC-->>Companion: Now a Companion and a Friend
    Companion->>Host: Private chat
    Note over STC: 2 of 2 accepted → status FULL
```

```mermaid
stateDiagram-v2
    [*] --> OPEN
    OPEN --> FULL: Companions reach the maximum
    FULL --> OPEN: a Companion leaves
    OPEN --> CLOSED: trip starts or Host closes it
    FULL --> CLOSED: trip starts or Host closes it
```

### Rules the app enforces

- The Host is never counted as a Companion.
- Max Companions counts **accepted** Companions only.
- Plan status is worked out when read, never stored.
- Blocked people are left out of matches and cannot contact you.
- Accepting a request creates a Friendship.

## 🚀 Run it locally

You need **Git**, **Node.js 20+** and **Docker Desktop** running. Five commands (macOS/Linux; on Windows use `copy` instead of `cp`):

```bash
git clone https://github.com/durgeshkhushlani/solo-travel-companion.git && cd solo-travel-companion
docker compose up -d postgres
cd backend && cp .env.example .env && npm install && npx prisma migrate dev && npm run dev
# in a second terminal, from the project folder:
cd frontend && cp .env.example .env.local && npm install && npm run dev
```

Open http://localhost:5173 (API on http://localhost:5000). Or run everything in containers: `docker compose up --build`.

### Optional settings (`backend/.env`)

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Turns on the AI features. Without it the AI endpoints answer 503 and the rest works. |
| `GEMINI_MODEL` | Chat model, e.g. `gemini-3.5-flash-lite` |
| `GEMINI_EMBEDDING_MODEL` | Defaults to `gemini-embedding-001` |
| `CLIENT_ORIGIN` | Must match the website address, or login fails |

### Make an admin

```bash
cd backend
npm run make-admin -- you@example.com   # then log in again
```

## 🧪 Tests

```bash
cd backend && npm test                  # unit, no database
cd backend && npm run test:integration  # needs Postgres with pgvector (see TESTING.md)
cd frontend && npm test
```

## 🗂️ Project layout

```text
backend/     Express API, Socket.IO, Prisma, AI layer (src/ai)
frontend/    React 18, Vite, Tailwind, React Router
docs/        Architecture, API, requirements, deployment
render.yaml  Render blueprint (API + Postgres)
```

## ☁️ Deployment

API and database on **Render** (`render.yaml`), website on **Vercel**. Set `GEMINI_MODEL` and `CLIENT_ORIGIN` on Render and point `frontend/vercel.json` at your API address. Details and limits: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## 📚 More docs

[DESIGN](DESIGN.md) · [TESTING](TESTING.md) · [UBIQUITOUS_LANGUAGE](UBIQUITOUS_LANGUAGE.md) · [Architecture](docs/ARCHITECTURE.md) · [API](docs/API.md) · [Requirements](docs/REQUIREMENTS.md) · [AI log](docs/AI_LOG.md)

---

<div align="center">Made for travellers who would rather not go alone. 🎒</div>
