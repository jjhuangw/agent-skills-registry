import { useState } from 'react';
import type { Skill } from '../types/skill';
import './SkillCard.css';

interface Props {
  skill: Skill;
}

export function SkillCard({ skill }: Props) {
  const [expanded, setExpanded] = useState(false);
  const tags = [...new Set(skill.tags ? skill.tags.split(',').map(t => t.trim()).filter(Boolean) : [])];

  return (
    <button
      type="button"
      className={`skill-card ${expanded ? 'skill-card--expanded' : ''}`}
      onClick={() => setExpanded(prev => !prev)}
      aria-expanded={expanded}
    >
      <h3 className="skill-card__name">{skill.name}</h3>
      {skill.author && <p className="skill-card__author">by {skill.author}</p>}
      <div className="skill-card__tags">
        {tags.map((tag, index) => (
          <span key={index} className="skill-card__tag">{tag}</span>
        ))}
      </div>
      {expanded && skill.description && (
        <p className="skill-card__description">{skill.description}</p>
      )}
    </button>
  );
}
