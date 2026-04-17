import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getChildren } from '../../services/api';

interface Child {
  id: string;
  name: string;
  grade: string;
  dob: string;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    getChildren()
      .then((res) => setChildren(res.data))
      .catch(() => navigate('/login'))
      .finally(() => setLoading(false));
  }, [navigate]);

  const logout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className="dashboard">
      <header className="app-header">
        <span className="app-header-brand">
          Careered<span>.</span>in
        </span>
        <div className="app-header-right">
          <span className="app-header-greeting">Hi, {user.name}</span>
          <button className="btn-ghost" onClick={logout}>Log out</button>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="section-header">
          <h2>Your Children</h2>
          <Link to="/child/add">
            <button className="btn-primary">+ Add Child</button>
          </Link>
        </div>

        {loading && <p style={{ color: 'var(--text)' }}>Loading…</p>}

        <div className="children-grid">
          {!loading && children.length === 0 && (
            <div className="empty-state">
              <p>No children added yet.</p>
              <Link to="/child/add">Add your first child to get started →</Link>
            </div>
          )}

          {children.map((child) => (
            <div key={child.id} className="child-card">
              <h3>{child.name}</h3>
              <p className="child-grade">Grade {child.grade}</p>
              <div className="child-actions">
                <Link to={`/child/${child.id}`}>View profile</Link>
                <Link to={`/assessment/${child.id}`}>View assessment</Link>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
