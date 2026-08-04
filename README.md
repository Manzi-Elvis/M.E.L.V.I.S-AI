# MELVIS AI

An intelligent desktop assistant — chat, voice, automation, and more,
built phase by phase.

## Stack

- **Frontend:** Electron + React + Vite + Tailwind CSS
- **Backend:** FastAPI + Socket.IO
- **AI:** Google Gemini

## Project structure

```
melvis-ai/
├── frontend/     Electron + React + Vite app
└── backend/      FastAPI + Socket.IO server
```

## Getting started

### Backend

```bash
cd backend
python3 -m venv venv
./venv/bin/pip install -r requirements.txt
cp .env.example .env   # then add your GEMINI_API_KEY
./venv/bin/uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run electron:dev   # runs Vite + Electron together
# or: npm run dev       # browser-only, no Electron shell
```

## Roadmap

Built phase by phase, each on its own git branch and merged to `main`
only after being verified working.

- [x] **Phase 0** — Foundation: repo, tooling, scaffolding, health check
- [ ] **Phase 1** — Chat UI matching the reference design
- [ ] **Phase 2** — Core chat backend (Gemini text)
- [ ] **Phase 3** — Voice interaction
- [ ] **Phase 4** — Desktop automation
- [ ] **Phase 5** — File & project management
- [ ] **Phase 6** — Web agent
- [ ] **Phase 7** — CAD generation
- [ ] **Phase 8** — Face/hand tracking
- [ ] **Phase 9** — Packaging & polish
