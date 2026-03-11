# Agent Skills Registry — Design Document

**Date:** 2026-03-11  
**Status:** Approved

## Overview

A web application that allows users to register and search AI agent skills. No authentication required. Skills are stored in a SQLite database. The project is a monorepo with separate frontend and backend packages.

---

## Architecture

```
registion/
├── frontend/          # React + TypeScript + Vite
│   ├── src/
│   │   ├── components/   # SkillCard, SearchBar, RegisterForm
│   │   ├── pages/        # HomePage (search), RegisterPage
│   │   ├── api/          # fetch wrapper for backend calls
│   │   └── types/        # Skill type definitions
│   └── package.json
├── backend/           # Node.js + Express + SQLite (better-sqlite3)
│   ├── src/
│   │   ├── routes/       # skills.ts (GET + POST)
│   │   ├── db/           # SQLite setup and migrations
│   │   └── index.ts      # Express app entry point
│   ├── data/             # skills.db (SQLite file, gitignored)
│   └── package.json
└── package.json       # Root: runs both concurrently via concurrently
```

---

## Data Model

### Skill

```ts
interface Skill {
  id: number;
  name: string;        // required
  description: string; // optional
  tags: string;        // comma-separated, e.g. "coding,analysis"
  author: string;      // optional, submitter name
  createdAt: string;   // ISO timestamp
}
```

### SQLite Table

```sql
CREATE TABLE IF NOT EXISTS skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  tags TEXT DEFAULT '',
  author TEXT DEFAULT '',
  created_at TEXT DEFAULT (datetime('now'))
);
```

---

## REST API

Base URL: `http://localhost:3001/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/skills?q=<query>` | Search skills by name, description, or tags (empty q returns all) |
| POST | `/skills` | Register a new skill |
| GET | `/skills/:id` | Get a single skill by ID |

### POST /skills — Request body
```json
{
  "name": "Code Reviewer",
  "description": "Reviews code for bugs and style issues",
  "tags": "coding,review,quality",
  "author": "Alice"
}
```

---

## Frontend Pages

### Home Page (`/`)
- Search bar at top, queries backend as user types (300ms debounce)
- Grid of SkillCard components showing name, tags, author
- Click a card to expand inline and see description
- "Register a Skill" button navigates to `/register`
- Shows "No skills found" state when results are empty

### Register Page (`/register`)
- Form fields: Name (required), Description (textarea), Tags (comma-separated), Author
- Client-side validation: name must not be empty
- On success: show success message and redirect to home after 1.5s
- On error: show inline error message

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, TypeScript, Vite, React Router v6 |
| Styling | CSS Modules or plain CSS |
| Backend | Node.js, Express, TypeScript (ts-node) |
| Database | SQLite via `better-sqlite3` |
| Dev tooling | concurrently (run both from root) |

---

## Error Handling

- Backend: validates `name` is non-empty, returns 400 with error message on failure
- Frontend: displays API errors inline in forms and search results
- Database errors: caught and returned as 500 responses

---

## Non-Goals (YAGNI)

- No user authentication
- No skill editing or deletion
- No pagination (simple full-list search is sufficient for MVP)
- No image/icon uploads
