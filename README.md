# ARIA — Autonomous Research Intelligence Agent

A full-stack AI research platform that deploys multiple specialized agents to autonomously search the web, synthesize information, fact-check findings, and generate comprehensive cited research reports.

## Architecture

```
User Query → Planner Agent → Research Agent → Summarizer Agent → Fact Checker → Writer Agent → Report
                              (Tavily Search)   (BeautifulSoup)
```

### Agent Pipeline

| Agent | Role |
|-------|------|
| **Planner** | Breaks topic into 3–5 targeted search subtasks |
| **Researcher** | Searches web via Tavily, scrapes top URLs |
| **Summarizer** | Synthesizes findings by theme |
| **Fact Checker** | Cross-validates claims across sources |
| **Writer** | Generates structured Markdown report with citations |

## Tech Stack

- **Frontend**: React + Vite + Tailwind CSS + Framer Motion
- **Backend**: FastAPI (Python 3.11)
- **AI**: Groq API (llama-3.3-70b-versatile)
- **Search**: Tavily Search API
- **Database**: SQLite (via aiosqlite)
- **PDF Export**: WeasyPrint
- **Deployment**: Docker + Docker Compose

## Quick Start

### 1. Clone and configure

```bash
git clone <repo>
cd autonomous-ai-research-agent

# Copy and fill in your API keys
cp backend/.env.example backend/.env
```

Edit `backend/.env`:
```env
GROQ_API_KEY=your_groq_key        # https://console.groq.com
TAVILY_API_KEY=your_tavily_key    # https://tavily.com
GROQ_MODEL=llama-3.3-70b-versatile
```

### 2. Run with Docker

```bash
docker compose up --build
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

### 3. Local development (without Docker)

**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env      # fill in API keys
uvicorn main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Frontend runs at http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/research` | Start new research (SSE stream) |
| `POST` | `/followup` | Follow-up question (SSE stream) |
| `GET` | `/sessions` | List all sessions |
| `GET` | `/sessions/{id}` | Get session + messages |
| `DELETE` | `/sessions/{id}` | Delete session |
| `GET` | `/export/{id}` | Export session as PDF |
| `GET` | `/health` | Health check |

## Features

- 🔍 **Real-time web search** via Tavily API
- 🤖 **5 specialized AI agents** working in pipeline
- 📊 **Streaming progress** updates via SSE
- 📑 **Markdown reports** with citations
- 💬 **Conversational follow-ups** with full context
- 📥 **PDF export** with styled cover page
- 🕐 **Session history** persisted in SQLite
- 📱 **Mobile responsive** dark UI

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `GROQ_API_KEY` | ✅ | — | Groq API key |
| `GROQ_MODEL` | ❌ | `llama-3.3-70b-versatile` | Groq model |
| `TAVILY_API_KEY` | ❌ | — | Tavily key (falls back to DuckDuckGo) |
| `DB_PATH` | ❌ | `research.db` | SQLite database path |

## Notes

- Tavily API is optional — falls back to DuckDuckGo for search
- First run initializes the SQLite database automatically
- PDF export requires WeasyPrint system dependencies (included in Docker)
- Groq free tier: ~14,400 requests/day on Llama 3.3 70B
