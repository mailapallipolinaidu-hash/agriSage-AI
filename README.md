# AgriSage AI — Agriculture Crop Advisory Assistant

A full-stack, AI-powered agritech decision-support platform built with **React (Vite + TypeScript + Tailwind CSS)**, **Node.js + Express**, **Supabase (PostgreSQL + Auth + RLS)**, **Zod**, and the official **`@google/genai`** SDK.

## Architecture

- `supabase/migrations/001_initial_schema.sql` — Tables (`profiles`, `plots`, `advisories`, `chat_messages`), indexes, triggers, and strict Row Level Security (RLS) policies.
- `server/` — Express API (`/api/v1`) with JWT verification (`supabase.auth.getUser`), Helmet, CORS allow-listing, rate limiting, Zod request/response validation, retry-on-validation-failure Gemini wrapper, and owner-scoped queries.
- `client/` — Mobile-responsive React application with Supabase Auth, React Hook Form + Zod validation, Recharts N-P-K soil visuals, printable advisory reports, JSON/CSV exports, and persistent Plot Copilot Chat.

## Quick Setup

### 1. Configure Supabase
1. Create a new project in [Supabase](https://supabase.com).
2. Open the **SQL Editor** and run `supabase/migrations/001_initial_schema.sql`.
3. Under **Project Settings → API**, copy:
   - Project URL (`SUPABASE_URL` / `VITE_SUPABASE_URL`)
   - Anon public key (`VITE_SUPABASE_ANON_KEY`)
   - Service role key (`SUPABASE_SERVICE_ROLE_KEY` — **backend only**)

### 2. Configure Environment Variables

**Backend (`server/.env`):**
```bash
cp server/.env.example server/.env
```
Fill in `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `GEMINI_API_KEY`.

**Frontend (`client/.env`):**
```bash
cp client/.env.example client/.env
```
Fill in `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_API_BASE_URL` (default `http://localhost:5000/api/v1`).

### 3. Install & Run Locally

**Terminal 1 — Backend:**
```bash
cd server
npm install
npm run dev
```
Health check: `GET http://localhost:5000/api/v1/health`

**Terminal 2 — Frontend:**
```bash
cd client
npm install
npm run dev
```
Open `http://localhost:5173`.

## Production Builds

```bash
cd server && npm run build
cd client && npm run build
```

## API Endpoints (`/api/v1`)

| Method | Route | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Server health check |
| `GET/PATCH` | `/profile` | Bearer JWT | Read / update profile and unit system |
| `GET` | `/dashboard/summary` | Bearer JWT | KPI counts, plots summary, recent 5 advisories |
| `GET/POST` | `/plots` | Bearer JWT | List (with `?search=&soil_type=`) and create plots |
| `GET/PATCH/DELETE` | `/plots/:plotId` | Bearer JWT | Read, update, or delete an owned plot |
| `GET` | `/advisories` | Bearer JWT | Filterable advisory archive |
| `POST` | `/advisories/generate` | Bearer JWT | Generate & persist Gemini structured advisory |
| `GET/PATCH/DELETE` | `/advisories/:id` | Bearer JWT | View report, update status, or delete |
| `GET/POST` | `/plots/:plotId/chat` | Bearer JWT | Persistent Plot Copilot chat grounded in plot context |

## Security Notes
- `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are strictly server-side.
- Every protected route verifies the Supabase JWT and filters every database query by `user_id = req.user.id`.
- Global rate limit: 100 req / 15 min. AI endpoints (`/advisories/generate`, `/plots/:plotId/chat`): 20 req / 15 min per user.
- Plot Copilot renders a safe subset of markdown in React without `dangerouslySetInnerHTML`.
