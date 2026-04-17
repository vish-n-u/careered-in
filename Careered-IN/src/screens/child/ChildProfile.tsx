import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  getChild,
  getAcademicRecords,
  getActivities,
  getAchievements,
  addAcademicRecord,
  addActivity,
  addAchievement,
  generateAssessment,
} from '../../services/api';
import './ChildProfile.css';

// ── Types ────────────────────────────────────────────────────────────────────

interface Child {
  id: string;
  name: string;
  dob: string;
  grade: string;
  gender?: string;
  school_name?: string;
  school_type?: string;
  country?: string;
}

interface AcademicRecord {
  id: string;
  subject: string;
  score: number;
  max_score: number;
  year: number;
  term?: string;
  grade_period?: string;
}

interface Activity {
  id: string;
  category: string;
  name: string;
  proficiency_level?: string;
  years_active?: number;
  is_current?: boolean;
}

interface Achievement {
  id: string;
  title: string;
  year?: number;
  category: string;
  description?: string;
}

type Tab = 'academics' | 'activities' | 'achievements';

// ── Helpers ──────────────────────────────────────────────────────────────────

function avatarGradient(name: string) {
  const palettes = [
    ['#f97316', '#ea580c'],
    ['#f59e0b', '#d97706'],
    ['#ef4444', '#dc2626'],
    ['#10b981', '#059669'],
    ['#3b82f6', '#2563eb'],
    ['#8b5cf6', '#7c3aed'],
    ['#ec4899', '#db2777'],
    ['#14b8a6', '#0d9488'],
  ];
  let hash = 0;
  for (const c of name) hash = (hash * 31 + c.charCodeAt(0)) & 0xff;
  const [a, b] = palettes[hash % palettes.length];
  return `linear-gradient(135deg, ${a}, ${b})`;
}

function computeAge(dob: string) {
  return Math.floor((Date.now() - new Date(dob).getTime()) / (365.25 * 24 * 3600 * 1000));
}

function scorePct(score: number, max: number) {
  return Math.round((score / max) * 100);
}

function scoreColor(pct: number) {
  if (pct >= 80) return '#10b981';
  if (pct >= 60) return '#f59e0b';
  return '#ef4444';
}

const CATEGORY_META: Record<string, { label: string; bg: string; color: string; icon: string }> = {
  sport:     { label: 'Sport',        bg: '#dbeafe', color: '#1d4ed8', icon: '⚽' },
  creative:  { label: 'Creative',     bg: '#fce7f3', color: '#9d174d', icon: '🎨' },
  coding:    { label: 'Coding',       bg: '#d1fae5', color: '#065f46', icon: '💻' },
  music:     { label: 'Music',        bg: '#ede9fe', color: '#5b21b6', icon: '🎵' },
  academic:  { label: 'Academic',     bg: '#fef3c7', color: '#92400e', icon: '📚' },
  volunteer: { label: 'Volunteering', bg: '#cffafe', color: '#0e7490', icon: '🤝' },
  hobby:     { label: 'Hobby',        bg: '#fef9c3', color: '#713f12', icon: '⭐' },
  other:     { label: 'Other',        bg: '#f3f4f6', color: '#374151', icon: '•'  },
};

const ACHIEVEMENT_CATEGORY_META: Record<string, { color: string; bg: string }> = {
  academic:   { color: '#92400e', bg: '#fef3c7' },
  sport:      { color: '#1d4ed8', bg: '#dbeafe' },
  creative:   { color: '#9d174d', bg: '#fce7f3' },
  leadership: { color: '#065f46', bg: '#d1fae5' },
  other:      { color: '#374151', bg: '#f3f4f6' },
};

// ── Sub-components ────────────────────────────────────────────────────────────

function AddRecordForm({
  onSave,
  onClose,
}: {
  onSave: (data: { subject: string; score: number; max_score: number; term: string; year: number }) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    subject: '', score: '', max_score: '100', term: '', year: String(new Date().getFullYear()),
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onSave({
      subject: form.subject,
      score: Number(form.score),
      max_score: Number(form.max_score),
      term: form.term,
      year: Number(form.year),
    });
    setSaving(false);
    onClose();
  };

  return (
    <form className="cp-add-form" onSubmit={handleSubmit}>
      <div className="cp-add-form-grid">
        <div className="field cp-span-2">
          <label>Subject</label>
          <input
            placeholder="e.g. Mathematics"
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            required
            autoFocus
          />
        </div>
        <div className="field">
          <label>Score</label>
          <input
            type="number"
            placeholder="82"
            value={form.score}
            onChange={(e) => setForm({ ...form, score: e.target.value })}
            required
          />
        </div>
        <div className="field">
          <label>Out of</label>
          <input
            type="number"
            value={form.max_score}
            onChange={(e) => setForm({ ...form, max_score: e.target.value })}
          />
        </div>
        <div className="field">
          <label>Term <span className="cp-optional">(optional)</span></label>
          <input
            placeholder="e.g. Term 1"
            value={form.term}
            onChange={(e) => setForm({ ...form, term: e.target.value })}
          />
        </div>
        <div className="field">
          <label>Year</label>
          <input
            type="number"
            value={form.year}
            onChange={(e) => setForm({ ...form, year: e.target.value })}
            required
          />
        </div>
      </div>
      <div className="cp-form-actions">
        <button type="button" className="cp-btn-ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="cp-btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save Record'}
        </button>
      </div>
    </form>
  );
}

function AddActivityForm({
  onSave,
  onClose,
}: {
  onSave: (data: { category: string; name: string; proficiency_level?: string; years_active?: number }) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    category: 'sport', name: '', proficiency_level: '', years_active: '1',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onSave({
      category: form.category,
      name: form.name,
      proficiency_level: form.proficiency_level || undefined,
      years_active: form.years_active ? Number(form.years_active) : undefined,
    });
    setSaving(false);
    onClose();
  };

  return (
    <form className="cp-add-form" onSubmit={handleSubmit}>
      <div className="cp-add-form-grid">
        <div className="field">
          <label>Category</label>
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {Object.entries(CATEGORY_META).map(([val, meta]) => (
              <option key={val} value={val}>{meta.icon} {meta.label}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Name</label>
          <input
            placeholder="e.g. Basketball"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
            autoFocus
          />
        </div>
        <div className="field">
          <label>Proficiency <span className="cp-optional">(optional)</span></label>
          <select value={form.proficiency_level} onChange={(e) => setForm({ ...form, proficiency_level: e.target.value })}>
            <option value="">— not set —</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
        <div className="field">
          <label>Years active</label>
          <input
            type="number"
            min="0"
            value={form.years_active}
            onChange={(e) => setForm({ ...form, years_active: e.target.value })}
          />
        </div>
      </div>
      <div className="cp-form-actions">
        <button type="button" className="cp-btn-ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="cp-btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save Activity'}
        </button>
      </div>
    </form>
  );
}

function AddAchievementForm({
  onSave,
  onClose,
}: {
  onSave: (data: { title: string; year?: number; category: string; description?: string }) => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    title: '', year: String(new Date().getFullYear()), category: 'other', description: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onSave({
      title: form.title,
      year: form.year ? Number(form.year) : undefined,
      category: form.category,
      description: form.description || undefined,
    });
    setSaving(false);
    onClose();
  };

  return (
    <form className="cp-add-form" onSubmit={handleSubmit}>
      <div className="cp-add-form-grid">
        <div className="field cp-span-2">
          <label>Title</label>
          <input
            placeholder="e.g. District Chess Champion"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
            autoFocus
          />
        </div>
        <div className="field">
          <label>Category</label>
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            <option value="academic">Academic</option>
            <option value="sport">Sport</option>
            <option value="creative">Creative</option>
            <option value="leadership">Leadership</option>
            <option value="other">Other</option>
          </select>
        </div>
        <div className="field">
          <label>Year <span className="cp-optional">(optional)</span></label>
          <input
            type="number"
            value={form.year}
            onChange={(e) => setForm({ ...form, year: e.target.value })}
          />
        </div>
        <div className="field cp-span-2">
          <label>Description <span className="cp-optional">(optional)</span></label>
          <input
            placeholder="Brief description…"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
      </div>
      <div className="cp-form-actions">
        <button type="button" className="cp-btn-ghost" onClick={onClose}>Cancel</button>
        <button type="submit" className="cp-btn-primary" disabled={saving}>
          {saving ? 'Saving…' : 'Save Achievement'}
        </button>
      </div>
    </form>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

export default function ChildProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [child, setChild] = useState<Child | null>(null);
  const [records, setRecords] = useState<AcademicRecord[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>('academics');
  const [generating, setGenerating] = useState(false);
  const [loading, setLoading] = useState(true);

  const [showRecordForm, setShowRecordForm] = useState(false);
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [showAchievForm, setShowAchievForm] = useState(false);

  useEffect(() => {
    if (!id) return;
    Promise.all([
      getChild(id),
      getAcademicRecords(id),
      getActivities(id),
      getAchievements(id),
    ]).then(([c, r, a, ach]) => {
      setChild(c.data);
      setRecords(r.data);
      setActivities(a.data);
      setAchievements(ach.data);
    }).finally(() => setLoading(false));
  }, [id]);

  const handleGenerateAssessment = async () => {
    if (!id) return;
    setGenerating(true);
    try {
      await generateAssessment(id);
      navigate(`/assessment/${id}`);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Assessment failed');
    } finally {
      setGenerating(false);
    }
  };

  const handleAddRecord = async (data: Parameters<typeof addAcademicRecord>[1]) => {
    if (!id) return;
    await addAcademicRecord(id, data);
    const updated = await getAcademicRecords(id);
    setRecords(updated.data);
  };

  const handleAddActivity = async (data: Parameters<typeof addActivity>[1]) => {
    if (!id) return;
    await addActivity(id, data);
    const updated = await getActivities(id);
    setActivities(updated.data);
  };

  const handleAddAchievement = async (data: Parameters<typeof addAchievement>[1]) => {
    if (!id) return;
    await addAchievement(id, data);
    const updated = await getAchievements(id);
    setAchievements(updated.data);
  };

  // Derived stats
  const avgScore = records.length > 0
    ? Math.round(records.reduce((sum, r) => sum + scorePct(r.score, r.max_score), 0) / records.length)
    : null;

  const age = child?.dob ? computeAge(child.dob) : null;

  // Group records by year descending
  const recordsByYear = records.reduce<Record<number, AcademicRecord[]>>((acc, r) => {
    if (!acc[r.year]) acc[r.year] = [];
    acc[r.year].push(r);
    return acc;
  }, {});
  const sortedYears = Object.keys(recordsByYear).map(Number).sort((a, b) => b - a);

  if (loading) return <div className="page-loading">Loading…</div>;

  return (
    <div className="cp-shell">

      {/* ── Nav bar ── */}
      <nav className="cp-nav">
        <Link to="/profiles" className="cp-nav-back">← Profiles</Link>
        <span className="cp-nav-brand">Careered<span>.</span>in</span>
        <button
          className="cp-nav-assess-btn"
          onClick={handleGenerateAssessment}
          disabled={generating}
        >
          {generating ? 'Generating…' : 'AI Assessment →'}
        </button>
      </nav>

      {/* ── Hero ── */}
      {child && (
        <div className="cp-hero">
          <div
            className="cp-avatar"
            style={{ background: avatarGradient(child.name) }}
          >
            {child.name[0].toUpperCase()}
          </div>
          <div className="cp-hero-info">
            <h1 className="cp-hero-name">{child.name}</h1>
            <p className="cp-hero-meta">
              <span>{child.grade}</span>
              {child.school_name && <><span className="cp-dot">·</span><span>{child.school_name}</span></>}
              {age !== null && <><span className="cp-dot">·</span><span>Age {age}</span></>}
              {child.country && <><span className="cp-dot">·</span><span>{child.country}</span></>}
            </p>
            <div className="cp-stats-row">
              <div className="cp-stat">
                <span className="cp-stat-num">{records.length}</span>
                <span className="cp-stat-label">Subjects</span>
              </div>
              <div className="cp-stat">
                <span
                  className="cp-stat-num"
                  style={{ color: avgScore !== null ? scoreColor(avgScore) : undefined }}
                >
                  {avgScore !== null ? `${avgScore}%` : '—'}
                </span>
                <span className="cp-stat-label">Avg Score</span>
              </div>
              <div className="cp-stat">
                <span className="cp-stat-num">{activities.length}</span>
                <span className="cp-stat-label">Activities</span>
              </div>
              <div className="cp-stat">
                <span className="cp-stat-num">{achievements.length}</span>
                <span className="cp-stat-label">Achievements</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Tabs ── */}
      <div className="cp-tabs">
        {(['academics', 'activities', 'achievements'] as Tab[]).map((t) => {
          const count = t === 'academics' ? records.length : t === 'activities' ? activities.length : achievements.length;
          return (
            <button
              key={t}
              className={`cp-tab${activeTab === t ? ' cp-tab-active' : ''}`}
              onClick={() => setActiveTab(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
              {count > 0 && <span className="cp-tab-badge">{count}</span>}
            </button>
          );
        })}
      </div>

      {/* ── Tab content ── */}
      <div className="cp-content">

        {/* ACADEMICS */}
        {activeTab === 'academics' && (
          <div className="cp-section">
            {records.length === 0 && !showRecordForm && (
              <div className="cp-empty">
                <span className="cp-empty-icon">📝</span>
                <p>No academic records yet.</p>
                <p className="cp-empty-sub">Add your first subject score below.</p>
              </div>
            )}

            {sortedYears.map((year) => (
              <div key={year} className="cp-year-group">
                <div className="cp-year-label">{year}</div>
                <div className="cp-records-list">
                  {recordsByYear[year].map((r) => {
                    const pct = scorePct(r.score, r.max_score);
                    const color = scoreColor(pct);
                    return (
                      <div key={r.id} className="cp-record-row">
                        <div className="cp-record-subject">{r.subject}</div>
                        <div className="cp-record-meta">
                          {r.term && <span className="cp-record-term">{r.term}</span>}
                        </div>
                        <div className="cp-record-score-group">
                          <span className="cp-record-fraction">{r.score}/{r.max_score}</span>
                          <span className="cp-record-pct" style={{ color, background: `${color}18` }}>
                            {pct}%
                          </span>
                        </div>
                        <div className="cp-record-bar-track">
                          <div
                            className="cp-record-bar-fill"
                            style={{ width: `${pct}%`, background: color }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            {showRecordForm
              ? <AddRecordForm
                  onSave={handleAddRecord}
                  onClose={() => setShowRecordForm(false)}
                />
              : <button className="cp-add-btn" onClick={() => setShowRecordForm(true)}>
                  + Add Record
                </button>
            }
          </div>
        )}

        {/* ACTIVITIES */}
        {activeTab === 'activities' && (
          <div className="cp-section">
            {activities.length === 0 && !showActivityForm && (
              <div className="cp-empty">
                <span className="cp-empty-icon">🏃</span>
                <p>No activities yet.</p>
                <p className="cp-empty-sub">Add sports, hobbies, clubs, and more.</p>
              </div>
            )}

            {activities.length > 0 && (
              <div className="cp-activities-grid">
                {activities.map((a) => {
                  const meta = CATEGORY_META[a.category] ?? CATEGORY_META.other;
                  return (
                    <div key={a.id} className="cp-activity-card">
                      <div className="cp-activity-top">
                        <span
                          className="cp-activity-cat"
                          style={{ background: meta.bg, color: meta.color }}
                        >
                          {meta.icon} {meta.label}
                        </span>
                        {a.is_current && <span className="cp-activity-current">Active</span>}
                      </div>
                      <div className="cp-activity-name">{a.name}</div>
                      <div className="cp-activity-detail">
                        {a.proficiency_level && (
                          <span className="cp-activity-proficiency">{a.proficiency_level}</span>
                        )}
                        {a.years_active != null && a.years_active > 0 && (
                          <span className="cp-activity-years">{a.years_active}yr</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {showActivityForm
              ? <AddActivityForm
                  onSave={handleAddActivity}
                  onClose={() => setShowActivityForm(false)}
                />
              : <button className="cp-add-btn" onClick={() => setShowActivityForm(true)}>
                  + Add Activity
                </button>
            }
          </div>
        )}

        {/* ACHIEVEMENTS */}
        {activeTab === 'achievements' && (
          <div className="cp-section">
            {achievements.length === 0 && !showAchievForm && (
              <div className="cp-empty">
                <span className="cp-empty-icon">🏆</span>
                <p>No achievements yet.</p>
                <p className="cp-empty-sub">Awards, competitions, certificates — they all count.</p>
              </div>
            )}

            {achievements.length > 0 && (
              <div className="cp-achievements-list">
                {achievements.map((a) => {
                  const meta = ACHIEVEMENT_CATEGORY_META[a.category] ?? ACHIEVEMENT_CATEGORY_META.other;
                  return (
                    <div key={a.id} className="cp-achievement-card">
                      <div className="cp-achievement-left">
                        <span
                          className="cp-achievement-cat"
                          style={{ background: meta.bg, color: meta.color }}
                        >
                          {a.category}
                        </span>
                        {a.year && <span className="cp-achievement-year">{a.year}</span>}
                      </div>
                      <div className="cp-achievement-body">
                        <div className="cp-achievement-title">{a.title}</div>
                        {a.description && (
                          <div className="cp-achievement-desc">{a.description}</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {showAchievForm
              ? <AddAchievementForm
                  onSave={handleAddAchievement}
                  onClose={() => setShowAchievForm(false)}
                />
              : <button className="cp-add-btn" onClick={() => setShowAchievForm(true)}>
                  + Add Achievement
                </button>
            }
          </div>
        )}

        {/* ── Desktop assess CTA ── */}
        <div className="cp-assess-desktop">
          <button
            className="cp-assess-btn"
            onClick={handleGenerateAssessment}
            disabled={generating}
          >
            {generating ? 'Generating assessment…' : '✨ Generate AI Assessment'}
          </button>
          <p className="cp-assess-hint">
            Analyses grades, activities & achievements to build a skill snapshot
          </p>
        </div>
      </div>

      {/* ── Mobile sticky CTA ── */}
      <div className="cp-mobile-cta">
        <button
          className="cp-assess-btn"
          onClick={handleGenerateAssessment}
          disabled={generating}
        >
          {generating ? 'Generating…' : '✨ AI Assessment'}
        </button>
      </div>
    </div>
  );
}
