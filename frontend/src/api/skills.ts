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
    let errorMessage = 'Failed to register skill';
    try {
      const err = await res.json();
      if (typeof err?.error === 'string') errorMessage = err.error;
    } catch { /* non-JSON error body, use default message */ }
    throw new Error(errorMessage);
  }
  return res.json();
}
