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
