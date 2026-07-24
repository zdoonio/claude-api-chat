# Claude Chat

A fullstack chat application for interacting with the Claude API, built with FastAPI (backend) and React + Redux + TypeScript (frontend).

## Features

- Real-time streaming responses via Server-Sent Events
- Markdown rendering with GFM support
- Model selection (Sonnet, Haiku) with temperature control
- Optional system prompt configuration
- Dark mode support

## Prerequisites

- Python 3.12+
- Node.js 20+
- [Anthropic API key](https://console.anthropic.com/)

## Setup

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
pip install -r requirements.txt
uvicorn main:app --port 8080 --reload
```

The API server runs on `http://localhost:8080`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The dev server runs on `http://localhost:5173` and proxies `/api` requests to the backend.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/chat` | Non-streaming chat |
| POST | `/api/chat/stream` | Streaming chat (SSE) |
| GET | `/api/health` | Health check |

## Project Structure

```
backend/
  main.py          FastAPI server with Claude API integration
  requirements.txt Python dependencies
  .env             Your API key
frontend/
  src/
    store/         Redux Toolkit slices
    components/    React UI components
    App.tsx        Root component
  vite.config.ts   Vite config with /api proxy to port 8080
```
