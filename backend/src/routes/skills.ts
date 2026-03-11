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
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ error: 'id must be a positive integer' });
  }

  const skill = db.prepare(`
    SELECT id, name, description, tags, author, created_at as createdAt
    FROM skills WHERE id = ?
  `).get(id);

  if (!skill) {
    return res.status(404).json({ error: 'Skill not found' });
  }
  return res.json(skill);
});

// POST /api/skills
router.post('/', (req: Request, res: Response) => {
  const { name, description, tags, author } = req.body;

  if (!name || typeof name !== 'string' || name.trim() === '') {
    return res.status(400).json({ error: 'name is required' });
  }
  if (name.trim().length > 100) {
    return res.status(400).json({ error: 'name must be 100 characters or fewer' });
  }
  if (description !== undefined && typeof description !== 'string') {
    return res.status(400).json({ error: 'description must be a string' });
  }
  if (description && description.length > 1000) {
    return res.status(400).json({ error: 'description must be 1000 characters or fewer' });
  }
  if (tags !== undefined && typeof tags !== 'string') {
    return res.status(400).json({ error: 'tags must be a string' });
  }
  if (tags && tags.length > 200) {
    return res.status(400).json({ error: 'tags must be 200 characters or fewer' });
  }
  if (author !== undefined && typeof author !== 'string') {
    return res.status(400).json({ error: 'author must be a string' });
  }
  if (author && author.length > 100) {
    return res.status(400).json({ error: 'author must be 100 characters or fewer' });
  }

  const result = db.prepare(`
    INSERT INTO skills (name, description, tags, author)
    VALUES (?, ?, ?, ?)
  `).run(name.trim(), description ?? '', tags ?? '', author ?? '');

  const skill = db.prepare(`
    SELECT id, name, description, tags, author, created_at as createdAt
    FROM skills WHERE id = ?
  `).get(result.lastInsertRowid);

  return res.status(201).json(skill);
});

export default router;
