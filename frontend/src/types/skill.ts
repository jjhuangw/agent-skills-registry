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
