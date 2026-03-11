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
