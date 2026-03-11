export interface Skill {
  id: number;
  name: string;
  description: string;
  /** Comma-separated list of tags, e.g. "coding,review,quality" */
  tags: string;
  author: string;
  createdAt: string;
}

export interface CreateSkillInput {
  name: string;
  description?: string;
  /** Comma-separated list of tags, e.g. "coding,review,quality" */
  tags?: string;
  author?: string;
}
