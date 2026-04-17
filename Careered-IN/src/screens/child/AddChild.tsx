import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { addChild } from '../../services/api';

export default function AddChild() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    dob: '',
    grade: '',
    school_name: '',
    school_type: 'public',
    country: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await addChild(form);
      navigate('/profiles');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to add child');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <Link to="/profiles" className="back-link">← Back</Link>
      <h2>Add a child</h2>
      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Full name</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
        </div>

        <div className="field">
          <label>Date of birth</label>
          <input
            type="date"
            value={form.dob}
            onChange={(e) => setForm({ ...form, dob: e.target.value })}
            required
          />
        </div>

        <div className="field">
          <label>Current grade / year</label>
          <input
            type="text"
            placeholder="e.g. Grade 9, Year 10"
            value={form.grade}
            onChange={(e) => setForm({ ...form, grade: e.target.value })}
            required
          />
        </div>

        <div className="field">
          <label>School name <span style={{ fontWeight: 400, color: 'var(--text)' }}>(optional)</span></label>
          <input
            type="text"
            value={form.school_name}
            onChange={(e) => setForm({ ...form, school_name: e.target.value })}
          />
        </div>

        <div className="field">
          <label>School type</label>
          <select
            value={form.school_type}
            onChange={(e) => setForm({ ...form, school_type: e.target.value })}
          >
            <option value="public">Public</option>
            <option value="private">Private</option>
            <option value="international">International</option>
            <option value="homeschool">Homeschool</option>
          </select>
        </div>

        <div className="field">
          <label>Country <span style={{ fontWeight: 400, color: 'var(--text)' }}>(optional)</span></label>
          <input
            type="text"
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
          />
        </div>

        {error && <p className="error">{error}</p>}
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Saving…' : 'Save child'}
        </button>
      </form>
    </div>
  );
}
