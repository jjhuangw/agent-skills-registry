# Agent Skills Registry Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a monorepo web app where users can register and search AI agent skills, with a React/TypeScript frontend and a Node.js/Express/SQLite backend.

**Architecture:** Monorepo with `frontend/` (React + Vite + TypeScript + React Router) and `backend/` (Express + TypeScript + better-sqlite3). REST API at `localhost:3001/api/skills`. Root `package.json` runs both with `concurrently`.

**Tech Stack:** React 18, TypeScript, Vite, React Router v6, Express, better-sqlite3, concurrently, ts-node, nodemon

---

### Task 1: Initialize monorepo root

**Files:**
- Create: `package.json`
- Create: `.gitignore`

**Step 1: Create root package.json**

```json
{
  "name": "agent-skills-registry",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "concurrently \"npm run dev --prefix backend\" \"npm run dev --prefix frontend\"",
    "install:all": "npm install && npm install --prefix frontend && npm install --prefix backend"
  },
  "devDependencies": {
    "concurrently": "^8.2.2"
  }
}
```

**Step 2: Create .gitignore**

```
node_modules/
dist/
backend/data/
*.db
.env
```

**Step 3: Install root dependencies**

Run: `npm install`
Expected: `node_modules/` created with `concurrently`

**Step 4: Commit**

```bash
git init
git add package.json .gitignore
git commit -m "chore: initialize monorepo root"
```

---

### Task 2: Initialize backend project

**Files:**
- Create: `backend/package.json`
- Create: `backend/tsconfig.json`
- Create: `backend/src/index.ts`

**Step 1: Create backend/package.json**

```json
{
  "name": "agent-skills-backend",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "nodemon --watch src --ext ts --exec ts-node src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js"
  },
  "dependencies": {
    "better-sqlite3": "^9.4.3",
    "cors": "^2.8.5",
    "express": "^4.18.3"
  },
  "devDependencies": {
    "@types/better-sqlite3": "^7.6.8",
    "@types/cors": "^2.8.17",
    "@types/express": "^4.17.21",
    "@types/node": "^20.11.5",
    "nodemon": "^3.0.3",
    "ts-node": "^10.9.2",
    "typescript": "^5.3.3"
  }
}
```

**Step 2: Create backend/tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "lib": ["ES2020"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

**Step 3: Create backend/src/index.ts**

```ts
import express from 'express';
import cors from 'cors';
import skillsRouter from './routes/skills';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());
app.use('/api/skills', skillsRouter);

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});

export default app;
```

**Step 4: Install backend dependencies**

Run: `npm install` in `backend/`
Expected: `node_modules/` created

---

### Task 3: Set up SQLite database

**Files:**
- Create: `backend/src/db/database.ts`
- Create: `backend/data/.gitkeep`

**Step 1: Create backend/src/db/database.ts**

```ts
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dataDir = path.join(__dirname, '../../data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Database(path.join(dataDir, 'skills.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS skills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    tags TEXT DEFAULT '',
    author TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

export default db;
```

**Step 2: Create backend/data/.gitkeep**

Create an empty file at `backend/data/.gitkeep` so the directory is tracked by git (the .db file is gitignored).

**Step 3: Verify DB initializes correctly**

Run: `npx ts-node -e "import './src/db/database'" ` in `backend/`
Expected: No errors, `data/skills.db` created

**Step 4: Commit**

```bash
git add backend/
git commit -m "feat: initialize backend with Express and SQLite"
```

---

### Task 4: Implement skills routes

**Files:**
- Create: `backend/src/routes/skills.ts`

**Step 1: Create backend/src/routes/skills.ts**

```ts
import { Router, Request, Response } from 'express';
import db from '../db/database';

const router = Router();

// GET /api/skills?q=<query>
router.get('/', (req: Request, res: Response) => {
  const q = (req.query.q as string) || '';
  const pattern = `%${q}%`;

  const skills = db.prepare(`
    SELECT id, name, description, tags, author, created_at as createdAt
    FROM skills
    WHERE name LIKE ? OR description LIKE ? OR tags LIKE ?
    ORDER BY created_at DESC
  `).all(pattern, pattern, pattern);

  res.json(skills);
});

// GET /api/skills/:id
router.get('/:id', (req: Request, res: Response) => {
  const skill = db.prepare(`
    SELECT id, name, description, tags, author, created_at as createdAt
    FROM skills WHERE id = ?
  `).get(req.params.id);

  if (!skill) {
    return res.status(404).json({ error: 'Skill not found' });
  }
  res.json(skill);
});

// POST /api/skills
router.post('/', (req: Request, res: Response) => {
  const { name, description = '', tags = '', author = '' } = req.body;

  if (!name || typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({ error: 'name is required' });
  }

  const result = db.prepare(`
    INSERT INTO skills (name, description, tags, author)
    VALUES (?, ?, ?, ?)
  `).run(name.trim(), description, tags, author);

  const skill = db.prepare(`
    SELECT id, name, description, tags, author, created_at as createdAt
    FROM skills WHERE id = ?
  `).get(result.lastInsertRowid);

  res.status(201).json(skill);
});

export default router;
```

**Step 2: Start backend dev server**

Run: `npm run dev` in `backend/`
Expected: "Backend running on http://localhost:3001"

**Step 3: Smoke test the API**

Run: `curl -X POST http://localhost:3001/api/skills -H "Content-Type: application/json" -d '{"name":"Code Reviewer","description":"Reviews code","tags":"coding,review","author":"Alice"}'`
Expected: JSON with id=1

Run: `curl "http://localhost:3001/api/skills?q=code"`
Expected: Array with the skill you just created

**Step 4: Commit**

```bash
git add backend/src/routes/
git commit -m "feat: add skills REST API routes"
```

---

### Task 5: Initialize frontend project with Vite

**Files:**
- Create: `frontend/` (via Vite scaffold)

**Step 1: Scaffold frontend**

Run from repo root:
```bash
npm create vite@latest frontend -- --template react-ts
```

**Step 2: Install additional frontend dependencies**

Run in `frontend/`:
```bash
npm install react-router-dom
npm install -D @types/react-router-dom
```

**Step 3: Update frontend/vite.config.ts to proxy API**

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
```

**Step 4: Commit**

```bash
git add frontend/
git commit -m "feat: scaffold React/TypeScript frontend with Vite"
```

---

### Task 6: Define shared types and API client

**Files:**
- Create: `frontend/src/types/skill.ts`
- Create: `frontend/src/api/skills.ts`

**Step 1: Create frontend/src/types/skill.ts**

```ts
export interface Skill {
  id: number;
  name: string;
  description: string;
  tags: string;
  author: string;
  createdAt: string;
}

export interface CreateSkillInput {
  name: string;
  description: string;
  tags: string;
  author: string;
}
```

**Step 2: Create frontend/src/api/skills.ts**

```ts
import type { Skill, CreateSkillInput } from '../types/skill';

const BASE = '/api/skills';

export async function searchSkills(query: string): Promise<Skill[]> {
  const res = await fetch(`${BASE}?q=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error('Failed to fetch skills');
  return res.json();
}

export async function registerSkill(input: CreateSkillInput): Promise<Skill> {
  const res = await fetch(BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error || 'Failed to register skill');
  }
  return res.json();
}
```

**Step 3: Commit**

```bash
git add frontend/src/types/ frontend/src/api/
git commit -m "feat: add Skill types and API client"
```

---

### Task 7: Build SkillCard component

**Files:**
- Create: `frontend/src/components/SkillCard.tsx`
- Create: `frontend/src/components/SkillCard.css`

**Step 1: Create frontend/src/components/SkillCard.tsx**

```tsx
import { useState } from 'react';
import type { Skill } from '../types/skill';
import './SkillCard.css';

interface Props {
  skill: Skill;
}

export function SkillCard({ skill }: Props) {
  const [expanded, setExpanded] = useState(false);
  const tags = skill.tags ? skill.tags.split(',').map(t => t.trim()).filter(Boolean) : [];

  return (
    <div
      className={`skill-card ${expanded ? 'skill-card--expanded' : ''}`}
      onClick={() => setExpanded(prev => !prev)}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && setExpanded(prev => !prev)}
    >
      <h3 className="skill-card__name">{skill.name}</h3>
      {skill.author && <p className="skill-card__author">by {skill.author}</p>}
      <div className="skill-card__tags">
        {tags.map(tag => (
          <span key={tag} className="skill-card__tag">{tag}</span>
        ))}
      </div>
      {expanded && skill.description && (
        <p className="skill-card__description">{skill.description}</p>
      )}
    </div>
  );
}
```

**Step 2: Create frontend/src/components/SkillCard.css**

```css
.skill-card {
  background: #fff;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: box-shadow 0.2s;
}

.skill-card:hover {
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
}

.skill-card--expanded {
  border-color: #4f46e5;
}

.skill-card__name {
  margin: 0 0 4px;
  font-size: 1.1rem;
  color: #111;
}

.skill-card__author {
  margin: 0 0 8px;
  font-size: 0.875rem;
  color: #666;
}

.skill-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
}

.skill-card__tag {
  background: #e0e7ff;
  color: #4f46e5;
  border-radius: 999px;
  padding: 2px 10px;
  font-size: 0.75rem;
}

.skill-card__description {
  margin: 8px 0 0;
  font-size: 0.9rem;
  color: #333;
  line-height: 1.5;
}
```

**Step 3: Commit**

```bash
git add frontend/src/components/
git commit -m "feat: add SkillCard component"
```

---

### Task 8: Build Home page (search)

**Files:**
- Create: `frontend/src/pages/HomePage.tsx`
- Create: `frontend/src/pages/HomePage.css`

**Step 1: Create frontend/src/pages/HomePage.tsx**

```tsx
import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { searchSkills } from '../api/skills';
import { SkillCard } from '../components/SkillCard';
import type { Skill } from '../types/skill';
import './HomePage.css';

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export function HomePage() {
  const [query, setQuery] = useState('');
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const debouncedQuery = useDebounce(query, 300);

  const fetchSkills = useCallback(async (q: string) => {
    setLoading(true);
    setError('');
    try {
      const data = await searchSkills(q);
      setSkills(data);
    } catch {
      setError('Failed to load skills. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSkills(debouncedQuery);
  }, [debouncedQuery, fetchSkills]);

  return (
    <div className="home">
      <header className="home__header">
        <h1>Agent Skills Registry</h1>
        <Link to="/register" className="home__register-btn">+ Register a Skill</Link>
      </header>

      <input
        className="home__search"
        type="text"
        placeholder="Search skills by name, description, or tags..."
        value={query}
        onChange={e => setQuery(e.target.value)}
        aria-label="Search skills"
      />

      {error && <p className="home__error">{error}</p>}

      {loading ? (
        <p className="home__status">Loading...</p>
      ) : skills.length === 0 ? (
        <p className="home__status">No skills found. Be the first to register one!</p>
      ) : (
        <div className="home__grid">
          {skills.map(skill => (
            <SkillCard key={skill.id} skill={skill} />
          ))}
        </div>
      )}
    </div>
  );
}
```

**Step 2: Create frontend/src/pages/HomePage.css**

```css
.home {
  max-width: 900px;
  margin: 0 auto;
  padding: 32px 16px;
}

.home__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.home__header h1 {
  margin: 0;
  font-size: 1.75rem;
  color: #111;
}

.home__register-btn {
  background: #4f46e5;
  color: #fff;
  padding: 10px 20px;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 600;
  transition: background 0.2s;
}

.home__register-btn:hover {
  background: #4338ca;
}

.home__search {
  width: 100%;
  padding: 12px 16px;
  font-size: 1rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  margin-bottom: 24px;
  box-sizing: border-box;
  outline: none;
}

.home__search:focus {
  border-color: #4f46e5;
  box-shadow: 0 0 0 3px rgba(79,70,229,0.15);
}

.home__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 16px;
}

.home__status {
  color: #666;
  text-align: center;
  margin-top: 40px;
}

.home__error {
  color: #dc2626;
  margin-bottom: 16px;
}
```

**Step 3: Commit**

```bash
git add frontend/src/pages/HomePage.tsx frontend/src/pages/HomePage.css
git commit -m "feat: add HomePage with debounced skill search"
```

---

### Task 9: Build Register page

**Files:**
- Create: `frontend/src/pages/RegisterPage.tsx`
- Create: `frontend/src/pages/RegisterPage.css`

**Step 1: Create frontend/src/pages/RegisterPage.tsx**

```tsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerSkill } from '../api/skills';
import './RegisterPage.css';

export function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', description: '', tags: '', author: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Skill name is required.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await registerSkill(form);
      setSuccess(true);
      setTimeout(() => navigate('/'), 1500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to register skill.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register">
      <div className="register__card">
        <div className="register__nav">
          <Link to="/" className="register__back">← Back to search</Link>
        </div>
        <h2>Register a Skill</h2>

        {success ? (
          <p className="register__success">Skill registered! Redirecting...</p>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <div className="register__field">
              <label htmlFor="name">Name <span className="register__required">*</span></label>
              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Code Reviewer"
              />
            </div>

            <div className="register__field">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={4}
                placeholder="What does this skill do?"
              />
            </div>

            <div className="register__field">
              <label htmlFor="tags">Tags</label>
              <input
                id="tags"
                name="tags"
                type="text"
                value={form.tags}
                onChange={handleChange}
                placeholder="e.g. coding, review, quality (comma-separated)"
              />
            </div>

            <div className="register__field">
              <label htmlFor="author">Author</label>
              <input
                id="author"
                name="author"
                type="text"
                value={form.author}
                onChange={handleChange}
                placeholder="Your name (optional)"
              />
            </div>

            {error && <p className="register__error">{error}</p>}

            <button type="submit" className="register__submit" disabled={loading}>
              {loading ? 'Registering...' : 'Register Skill'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
```

**Step 2: Create frontend/src/pages/RegisterPage.css**

```css
.register {
  min-height: 100vh;
  background: #f9fafb;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 40px 16px;
}

.register__card {
  background: #fff;
  border-radius: 12px;
  padding: 32px;
  width: 100%;
  max-width: 520px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.08);
}

.register__nav {
  margin-bottom: 16px;
}

.register__back {
  color: #4f46e5;
  text-decoration: none;
  font-size: 0.9rem;
}

.register__card h2 {
  margin: 0 0 24px;
  font-size: 1.5rem;
}

.register__field {
  margin-bottom: 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.register__field label {
  font-weight: 600;
  font-size: 0.9rem;
  color: #374151;
}

.register__required {
  color: #dc2626;
}

.register__field input,
.register__field textarea {
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 1rem;
  outline: none;
  resize: vertical;
}

.register__field input:focus,
.register__field textarea:focus {
  border-color: #4f46e5;
  box-shadow: 0 0 0 3px rgba(79,70,229,0.15);
}

.register__error {
  color: #dc2626;
  margin-bottom: 12px;
}

.register__success {
  color: #16a34a;
  font-size: 1.1rem;
  text-align: center;
  padding: 20px 0;
}

.register__submit {
  width: 100%;
  background: #4f46e5;
  color: #fff;
  border: none;
  border-radius: 6px;
  padding: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.register__submit:hover:not(:disabled) {
  background: #4338ca;
}

.register__submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
```

**Step 3: Commit**

```bash
git add frontend/src/pages/RegisterPage.tsx frontend/src/pages/RegisterPage.css
git commit -m "feat: add RegisterPage with skill submission form"
```

---

### Task 10: Wire up React Router and global styles

**Files:**
- Modify: `frontend/src/main.tsx`
- Modify: `frontend/src/App.tsx`
- Modify: `frontend/src/index.css`

**Step 1: Update frontend/src/App.tsx**

```tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { RegisterPage } from './pages/RegisterPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
```

**Step 2: Update frontend/src/index.css (global resets)**

Replace contents with:
```css
*, *::before, *::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  background: #f9fafb;
  color: #111;
}
```

**Step 3: Start the full app**

Run from repo root: `npm run dev`
Expected: Backend on port 3001, frontend on port 5173

**Step 4: Manual smoke test**
- Visit `http://localhost:5173` — see search page
- Click "+ Register a Skill", fill form, submit
- Redirected back to home, skill appears in grid
- Search for the skill by name or tag

**Step 5: Commit**

```bash
git add frontend/src/App.tsx frontend/src/main.tsx frontend/src/index.css
git commit -m "feat: wire up React Router and complete app integration"
```

---

### Task 11: Delete Vite boilerplate files

**Files:**
- Delete: `frontend/src/App.css`
- Delete: `frontend/src/assets/react.svg`
- Delete: `frontend/public/vite.svg`

**Step 1: Remove boilerplate**

```bash
rm frontend/src/App.css
rm frontend/src/assets/react.svg
rm frontend/public/vite.svg
```

**Step 2: Commit**

```bash
git add -A
git commit -m "chore: remove Vite boilerplate files"
```

---

### Task 12: Verify full app works end-to-end

**Step 1: Start both servers**

Run: `npm run dev` from root

**Step 2: Test register flow**
- Visit `http://localhost:5173/register`
- Submit a skill with name "Data Analyst", tags "data,analysis", author "Bob"
- Confirm redirect to home and skill appears

**Step 3: Test search**
- Type "data" in search bar
- Confirm "Data Analyst" appears
- Clear search, confirm all skills show
- Click a card to expand description

**Step 4: Test validation**
- Visit `/register`, submit empty form
- Confirm "Skill name is required" error appears

**Step 5: Final commit**

```bash
git add .
git commit -m "chore: verify end-to-end and finalize"
```
