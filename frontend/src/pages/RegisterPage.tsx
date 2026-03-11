import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerSkill } from '../api/skills';
import './RegisterPage.css';

export function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', description: '', tags: '', author: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timerRef.current), []);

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
      timerRef.current = setTimeout(() => navigate('/'), 1500);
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
                aria-describedby="name-error"
                aria-invalid={!!error}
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

            {error && <p id="name-error" role="alert" className="register__error">{error}</p>}

            <button type="submit" className="register__submit" disabled={loading}>
              {loading ? 'Registering...' : 'Register Skill'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
