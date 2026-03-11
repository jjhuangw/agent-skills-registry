import { useState, useEffect } from 'react';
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await searchSkills(debouncedQuery);
        if (!cancelled) setSkills(data);
      } catch {
        if (!cancelled) setError('Failed to load skills. Is the backend running?');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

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
