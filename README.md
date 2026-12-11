# Event Ticket Booking System

A full-stack Event Ticket Booking System for the Incubyte TDD assessment. This repository currently contains the Phase 0 monorepo foundation with separate `backend/` and `frontend/` applications.

## Project Structure

- `backend/` — Node.js + TypeScript + Express application skeleton
- `frontend/` — React + TypeScript + Vite + Tailwind CSS v4 application skeleton
- `prompts/` — Preserved AI conversation history for the assessment

## Technology Stack (Phase 0)

- **Backend**: Node.js, TypeScript, Express, dotenv, cors, tsx
- **Frontend**: React, TypeScript, Vite, Tailwind CSS v4 (`@tailwindcss/vite`)

## Current Setup Commands

### Backend

```bash
cd backend
npm install
npm run typecheck
npm run build
npm run dev
```

The backend development server listens on port `5000` by default (or `process.env.PORT`).

### Frontend

```bash
cd frontend
npm install
npm run typecheck
npm run build
npm run dev
```

The Vite development server proxies `/api` requests to `http://localhost:5000`.

## My AI Usage

- **ChatGPT**: Used during project planning to define the engineering guidelines (`AGENTS.md`) and structure the Phase 0 initialization task.
- **Gemini**: Used in Phase 0 to inspect the repository, review the assessment specification and `AGENTS.md`, scaffold the `backend/` and `frontend/` projects, configure TypeScript, Express, Vite, and Tailwind CSS v4, add repository foundation files (`.gitignore`, `prompts/.gitkeep`, `README.md`), and verify builds and server startup.

Personal reflections and full workflow impact notes will be added as development progresses.
