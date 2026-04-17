import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getChildren } from '../../services/api';
import './ProfileSelect.css';

interface Child {
  id: string;
  name: string;
  grade: string;
  dob: string;
}

// Generate a consistent gradient per child based on their name
const AVATAR_GRADIENTS = [
  ['#c2410c', '#fb923c'],
  ['#92400e', '#fbbf24'],
  ['#7c2d12', '#f97316'],
  ['#78350f', '#fcd34d'],
  ['#b45309', '#fde68a'],
  ['#9a3412', '#fdba74'],
  ['#7c3a00', '#fca55d'],
  ['#6b2e00', '#f0954a'],
];

function getGradient(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  const [from, to] = AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
  return `linear-gradient(135deg, ${from}, ${to})`;
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export default function ProfileSelect() {
  const navigate = useNavigate();
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    getChildren()
      .then((res) => setChildren(res.data))
      .catch(() => {}) // silently handle — show empty state
      .finally(() => setLoading(false));
  }, []);

  const logout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className="profiles-screen">
      {/* Background layers */}
      <div className="profiles-bg" />
      <div className="profiles-vignette" />

      {/* Header */}
      <header className="profiles-header">
        <span className="profiles-brand">
          Careered<span>.</span>in
        </span>
        <button className="profiles-logout" onClick={logout}>
          Sign out
        </button>
      </header>

      {/* Main */}
      <main className="profiles-main">
        {loading ? (
          <div className="profiles-loading">
            <div className="profiles-spinner" />
          </div>
        ) : (
          <>
            <h1 className="profiles-heading">Who's learning today?</h1>

            <div className="profiles-grid">
              {/* Existing child profiles */}
              {children.map((child) => (
                <button
                  key={child.id}
                  className={`profile-item ${hoveredId === child.id ? 'hovered' : ''}`}
                  onClick={() => navigate(`/child/${child.id}`)}
                  onMouseEnter={() => setHoveredId(child.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <div
                    className="profile-avatar"
                    style={{ background: getGradient(child.name) }}
                  >
                    <span className="profile-initials">{getInitials(child.name)}</span>
                    <div className="profile-avatar-overlay" />
                  </div>
                  <span className="profile-name">{child.name}</span>
                  <span className="profile-grade">Grade {child.grade}</span>
                </button>
              ))}

              {/* Add new child */}
              <button
                className={`profile-item profile-item-add ${hoveredId === '__add' ? 'hovered' : ''}`}
                onClick={() => navigate('/child/add')}
                onMouseEnter={() => setHoveredId('__add')}
                onMouseLeave={() => setHoveredId(null)}
              >
                <div className="profile-avatar profile-avatar-add">
                  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                </div>
                <span className="profile-name">Add Child</span>
                <span className="profile-grade">&nbsp;</span>
              </button>
            </div>

            {children.length === 0 && (
              <p className="profiles-empty">
                Add your first child to get started
              </p>
            )}

            {/* Manage link */}
            {children.length > 0 && (
              <button
                className="profiles-manage"
                onClick={() => navigate('/dashboard')}
              >
                Manage Profiles
              </button>
            )}
          </>
        )}
      </main>

      {/* Greeting footer */}
      <footer className="profiles-footer">
        Signed in as {user.email}
      </footer>
    </div>
  );
}
