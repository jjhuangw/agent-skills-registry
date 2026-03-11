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
