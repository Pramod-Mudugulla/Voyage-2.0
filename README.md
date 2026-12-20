# VOYAGE 2.0

An AI-powered trip planner and dual-sided travel marketplace built with a **Python FastAPI** backend and a **React 19 + TypeScript** frontend. Everything uses **100% free** tools and zero-key public APIs (with your Gemini API key kept safely server-side).

---

## Key Features

- **AI Trip Itinerary Generator**: Creates detailed, day-by-day itineraries tailored to budget, quality tier (Cheapest / Moderate / Best), travel mode, group size, pace, moods, kids/pets, dietary needs, and hidden gems using **Google Gemini 2.5 Flash** (`google-genai` SDK with Pydantic v2 structured output).
- **In-Place AI Event Editing**: Click any event in an itinerary to replace or reschedule it with natural language — the backend updates the schedule and recalculates costs automatically.
- **Deterministic Cost Accuracy**: Server-side cost validation sums travel, lodging, and per-person event costs so AI math drift is eliminated.
- **Real Weather Forecasts (Free)**: Automatically replaces AI-guessed weather with live daily forecasts from **Open-Meteo** when trip dates are within the 16-day forecast window.
- **Live Currency Conversion (Free)**: Converts trip currencies using live ECB exchange rates from **Frankfurter** (`GET /api/currency/convert`).
- **Interactive Maps (Free)**: Embedded **OpenStreetMap** map right inside the itinerary Map View (plus **Nominatim** geocoding and direct Google Maps route links).
- **One-Click Calendar Export (`.ics`)**: Export any saved trip directly into Google Calendar, Apple Calendar, or Outlook.
- **Real Auth & Persistence**: Server-side `scrypt` password hashing, HMAC-SHA256 signed bearer tokens, and **SQLite** persistence (WAL mode) replacing the old `localStorage` mock database.
- **Dual-Role Platform (Travelers & Hosts)**: Travelers generate, save, and export trips or browse packages; hosts create/publish tour packages, manage bookings, and view analytics.
- **Interactive API Docs**: Built-in Swagger UI at `/docs` and ReDoc at `/redoc`.

---

## Architecture

```mermaid
flowchart LR
    U[Browser] --> FE[React 19 + TypeScript + Vite]
    FE -->|/api proxy| BE[Python FastAPI Backend]
    BE --> DB[(SQLite)]
    BE --> AI[Google Gemini 2.5 Flash]
    BE --> OM[Open-Meteo Weather]
    BE --> FF[Frankfurter Currency]
    BE --> NOM[OSM Nominatim Geocode]
```

### Project Structure

```text
Voyage-2.0/
├── backend/
│   ├── main.py              # FastAPI app, routes, CORS, lifespan, .ics export
│   ├── config.py            # Environment config (reads ../.env.local & backend/.env)
│   ├── database.py          # Lightweight SQLite schema & connection helpers
│   ├── schemas.py           # Pydantic v2 models matching frontend types
│   ├── security.py          # scrypt password hashing & HMAC-SHA256 tokens
│   ├── requirements.txt     # Minimal Python dependencies
│   ├── .env.example         # Environment variable template
│   └── services/
│       ├── ai.py            # google-genai client & deterministic cost math
│       └── travel_apis.py   # Free Open-Meteo, Frankfurter & Nominatim helpers
├── components/              # React UI views & components
├── contexts/                # Theme & Toast contexts
├── services/
│   ├── apiClient.ts         # Fetch wrapper with Bearer auth & downloads
│   ├── authService.ts       # Auth endpoints client
│   ├── geminiService.ts     # AI endpoints client
│   └── storageService.ts    # Trips, settings, packages, bookings & export client
├── vite.config.ts           # Vite config with /api proxy to port 8000
├── package.json
└── README.md
```

---

## Tech Stack (100% Free)

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 6, Framer Motion, Tailwind CSS |
| **Backend** | Python 3.13+, FastAPI, Uvicorn, **LangGraph**, **LangSmith**, Pydantic v2, `pydantic-settings` |
| **AI** | Google Gemini 2.5 Flash via `langchain-google-genai` (free tier) |
| **Database** | SQLite (stdlib `sqlite3`, WAL mode) |
| **Auth** | stdlib `hashlib.scrypt` + HMAC-SHA256 signed bearer tokens |
| **Weather** | [Open-Meteo](https://open-meteo.com/) (free, no API key) |
| **Currency** | [Frankfurter](https://frankfurter.dev/) (free, no API key, ECB rates) |
| **Maps & Geocoding** | [OpenStreetMap](https://www.openstreetmap.org/) + [Nominatim](https://nominatim.openstreetmap.org/) (free, no API key) |

---

## LangGraph Multi-Agent Workflow & LangSmith Tracing

Trip generation runs through a simple 3-node **LangGraph** state graph in `backend/services/graph.py`:

```mermaid
flowchart LR
    START((START)) --> P[planner_agent<br/>Gemini structured itinerary]
    P --> E[enrichment_node<br/>Exact cost math + Open-Meteo weather]
    E --> A[budget_auditor_agent<br/>Checks budget vs. target]
    A -->|over budget > 5% & retries < 1| P
    A -->|within budget| END((END))
```

- **LangSmith Tracing (Optional, Free Tier)**: Add `LANGSMITH_TRACING=true` and `LANGSMITH_API_KEY=...` (from [smith.langchain.com](https://smith.langchain.com)) to `backend/.env` or `.env.local` to trace every planner, enrichment, auditor, regenerate, and review-summary run. When disabled or unset, tracing safely no-ops.

## Quick Start

### 1. Configure Environment Variables

Add your Gemini API key to `.env.local` in the project root (or copy `backend/.env.example` to `backend/.env`):

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
VOYAGE_SECRET_KEY=change-this-to-a-long-random-string
CORS_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
```

> Get a free Gemini API key from [Google AI Studio](https://aistudio.google.com/). It stays strictly on the Python backend and is never bundled into the frontend.

### 2. Start the FastAPI Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
```

- API base URL: `http://127.0.0.1:8000`
- Interactive Swagger docs: `http://127.0.0.1:8000/docs`

### 3. Start the React Frontend

In a second terminal from the project root:

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`. Vite automatically proxies `/api/*` requests to `http://127.0.0.1:8000`.

---

## API Endpoints Overview

| Category | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Health** | `GET` | `/api/health` | Server health & AI key status |
| **Auth** | `POST` | `/api/auth/signup` | Register traveler or host |
| **Auth** | `POST` | `/api/auth/login` | Sign in and get bearer token |
| **Auth** | `GET` | `/api/auth/me` | Current authenticated user |
| **Auth** | `PUT` | `/api/auth/profile` | Update name, email, avatar |
| **Auth** | `POST` | `/api/auth/upgrade` | Change subscription tier |
| **Auth** | `POST` | `/api/auth/usage/increment` | Increment monthly plan usage |
| **AI** | `POST` | `/api/ai/generate` | Generate full itinerary (form or prompt) |
| **AI** | `POST` | `/api/ai/regenerate-event` | Replace or reschedule a single event |
| **AI** | `POST` | `/api/ai/summarize-reviews` | Summarize trip reviews |
| **Trips** | `GET` | `/api/trips` | List saved trips |
| **Trips** | `PUT` | `/api/trips/{trip_id}` | Save/update trip (recalculates cost) |
| **Trips** | `DELETE` | `/api/trips/{trip_id}` | Delete a trip |
| **Trips** | `GET` | `/api/trips/{trip_id}/export/ics` | Export trip as `.ics` calendar |
| **Settings** | `GET` / `PUT` | `/api/settings` | Get or update default currency |
| **Packages** | `GET` / `PUT` / `DELETE` | `/api/packages` | Browse and manage host packages |
| **Bookings** | `GET` / `POST` / `PATCH` | `/api/bookings` | Create and manage package bookings |
| **Travel Tools** | `GET` | `/api/currency/convert` | Live currency conversion (Frankfurter) |
| **Travel Tools** | `GET` | `/api/geocode` | Place-to-coordinates lookup (Nominatim) |
| **Travel Tools** | `GET` | `/api/weather` | Live daily forecast (Open-Meteo) |

---

## Verification

```powershell
# Production frontend build
npm run build

# Backend syntax / import check
.\backend\.venv\Scripts\python.exe -c "import sys; sys.path.insert(0, 'backend'); import main; print('OK')"
```
