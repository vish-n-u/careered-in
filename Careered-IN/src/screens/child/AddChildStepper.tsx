import { useState, KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { addChild, addAcademicRecord, addActivity, addAchievement } from '../../services/api';
import './AddChildStepper.css';

/* ── Types ─────────────────────────────────── */

interface RecordRow  { subject: string; score: string; max_score: string; year: string; term: string; }
interface AchievRow  { title: string; year: string; category: string; }

const emptyRecord  = (): RecordRow  => ({ subject: '', score: '', max_score: '100', year: String(new Date().getFullYear()), term: '' });
const emptyAchiev  = (): AchievRow  => ({ title: '', year: String(new Date().getFullYear()), category: 'academic' });

const GRADES = [
  'Pre-school', 'Kindergarten',
  'Grade 1','Grade 2','Grade 3','Grade 4','Grade 5','Grade 6',
  'Grade 7','Grade 8','Grade 9','Grade 10','Grade 11','Grade 12',
  'Year 7','Year 8','Year 9','Year 10','Year 11','Year 12','Year 13',
];

const ACHIEV_CATS = [
  { value: 'academic',  label: 'Academic'  },
  { value: 'sport',     label: 'Sport'     },
  { value: 'creative',  label: 'Creative'  },
  { value: 'leadership',label: 'Leadership'},
  { value: 'other',     label: 'Other'     },
];

/* ── Step indicator ────────────────────────── */

function StepBar({ step }: { step: 1 | 2 }) {
  return (
    <div className="acs-stepbar">
      {[1, 2].map((n) => (
        <div key={n} className={`acs-step-item ${step === n ? 'active' : step > n ? 'done' : ''}`}>
          <div className="acs-step-circle">
            {step > n ? <span>✓</span> : <span>{n}</span>}
          </div>
          <span className="acs-step-label">
            {n === 1 ? 'The basics' : 'Academics & achievements'}
          </span>
          {n < 2 && <div className="acs-step-line" />}
        </div>
      ))}
    </div>
  );
}

/* ── Tag input (hobbies) ───────────────────── */

function TagInput({ tags, onChange }: { tags: string[]; onChange: (t: string[]) => void }) {
  const [input, setInput] = useState('');

  const add = (raw: string) => {
    const val = raw.trim().toLowerCase();
    if (!val || tags.includes(val)) { setInput(''); return; }
    onChange([...tags, val]);
    setInput('');
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(input); }
    if (e.key === 'Backspace' && !input && tags.length) onChange(tags.slice(0, -1));
  };

  return (
    <div className="acs-tag-wrap">
      {tags.map((t) => (
        <span key={t} className="acs-tag">
          {t}
          <button type="button" onClick={() => onChange(tags.filter((x) => x !== t))}>×</button>
        </span>
      ))}
      <input
        className="acs-tag-input"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={onKey}
        onBlur={() => add(input)}
        placeholder={tags.length === 0 ? 'Type a hobby and press Enter…' : 'Add more…'}
      />
    </div>
  );
}

/* ── Dynamic rows (records / achievements) ─── */

function RecordRows({ rows, onChange }: { rows: RecordRow[]; onChange: (r: RecordRow[]) => void }) {
  const set = (i: number, field: keyof RecordRow, val: string) => {
    const next = [...rows];
    next[i] = { ...next[i], [field]: val };
    onChange(next);
  };
  const remove = (i: number) => onChange(rows.filter((_, idx) => idx !== i));

  return (
    <div className="acs-rows">
      {rows.map((r, i) => (
        <div key={i} className="acs-row">
          <div className="acs-row-fields">
            <div className="acs-field acs-field-wide">
              <label>Subject</label>
              <input placeholder="e.g. Mathematics" value={r.subject}
                onChange={(e) => set(i, 'subject', e.target.value)} />
            </div>
            <div className="acs-field">
              <label>Score</label>
              <input type="number" placeholder="85" value={r.score}
                onChange={(e) => set(i, 'score', e.target.value)} />
            </div>
            <div className="acs-field">
              <label>Out of</label>
              <input type="number" placeholder="100" value={r.max_score}
                onChange={(e) => set(i, 'max_score', e.target.value)} />
            </div>
            <div className="acs-field">
              <label>Year</label>
              <input type="number" placeholder="2024" value={r.year}
                onChange={(e) => set(i, 'year', e.target.value)} />
            </div>
            <div className="acs-field">
              <label>Term <span className="acs-opt">(optional)</span></label>
              <input placeholder="e.g. Term 1" value={r.term}
                onChange={(e) => set(i, 'term', e.target.value)} />
            </div>
          </div>
          {rows.length > 1 && (
            <button type="button" className="acs-remove" onClick={() => remove(i)} aria-label="Remove">×</button>
          )}
        </div>
      ))}
      <button type="button" className="acs-add-row" onClick={() => onChange([...rows, emptyRecord()])}>
        + Add another subject
      </button>
    </div>
  );
}

function AchievRows({ rows, onChange }: { rows: AchievRow[]; onChange: (r: AchievRow[]) => void }) {
  const set = (i: number, field: keyof AchievRow, val: string) => {
    const next = [...rows];
    next[i] = { ...next[i], [field]: val };
    onChange(next);
  };
  const remove = (i: number) => onChange(rows.filter((_, idx) => idx !== i));

  return (
    <div className="acs-rows">
      {rows.map((r, i) => (
        <div key={i} className="acs-row">
          <div className="acs-row-fields">
            <div className="acs-field acs-field-wide">
              <label>Achievement</label>
              <input placeholder="e.g. District chess champion" value={r.title}
                onChange={(e) => set(i, 'title', e.target.value)} />
            </div>
            <div className="acs-field">
              <label>Category</label>
              <select value={r.category} onChange={(e) => set(i, 'category', e.target.value)}>
                {ACHIEV_CATS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div className="acs-field">
              <label>Year</label>
              <input type="number" placeholder="2024" value={r.year}
                onChange={(e) => set(i, 'year', e.target.value)} />
            </div>
          </div>
          <button type="button" className="acs-remove" onClick={() => remove(i)} aria-label="Remove">×</button>
        </div>
      ))}
      <button type="button" className="acs-add-row" onClick={() => onChange([...rows, emptyAchiev()])}>
        + Add achievement
      </button>
    </div>
  );
}

/* ── Main component ────────────────────────── */

export default function AddChildStepper() {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [childId, setChildId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  /* Step 1 state */
  const [basics, setBasics] = useState({
    name: '', dob: '', grade: '', gender: '',
    school_name: '', school_type: 'public', country: '',
  });
  const [hobbies, setHobbies] = useState<string[]>([]);

  /* Step 2 state */
  const [records, setRecords]   = useState<RecordRow[]>([emptyRecord()]);
  const [achievs, setAchievs]   = useState<AchievRow[]>([]);

  /* Derived age display */
  const age = basics.dob
    ? Math.floor((Date.now() - new Date(basics.dob).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
    : null;

  /* ── Step 1 submit — save child ─────────── */
  const submitStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await addChild({ ...basics });
      const id = res.data.id;
      setChildId(id);

      // Save hobbies as activities in parallel
      if (hobbies.length) {
        await Promise.all(
          hobbies.map((h) => addActivity(id, { category: 'hobby', name: h, is_current: true }))
        );
      }

      setStep(2);
      window.scrollTo(0, 0);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save. Check your connection.');
    } finally {
      setLoading(false);
    }
  };

  /* ── Step 2 submit — save records + achievements ── */
  const submitStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!childId) return;
    setError('');
    setLoading(true);
    try {
      const validRecords = records.filter((r) => r.subject.trim() && r.score !== '');
      const validAchievs = achievs.filter((a) => a.title.trim());

      await Promise.all([
        ...validRecords.map((r) =>
          addAcademicRecord(childId, {
            subject: r.subject,
            score: Number(r.score),
            max_score: Number(r.max_score) || 100,
            term: r.term || undefined,
            year: Number(r.year),
          })
        ),
        ...validAchievs.map((a) =>
          addAchievement(childId, {
            title: a.title,
            year: Number(a.year) || undefined,
            category: a.category,
          })
        ),
      ]);

      navigate('/profiles');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save some records. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const skipStep2 = () => navigate('/profiles');

  /* ── Render ─────────────────────────────── */
  return (
    <div className="acs-screen">

      {/* Header */}
      <header className="acs-header">
        <span className="acs-brand">Careered<span>.</span>in</span>
      </header>

      <div className="acs-body">
        <StepBar step={step} />

        {/* ── STEP 1 ── */}
        {step === 1 && (
          <form className="acs-form" onSubmit={submitStep1}>
            <div className="acs-form-head">
              <h2>Tell us about your child</h2>
              <p>We'll use this to personalise their skill profile.</p>
            </div>

            <div className="acs-section">
              <div className="acs-grid-2">
                <div className="acs-field acs-field-span">
                  <label>Full name <span className="acs-req">*</span></label>
                  <input
                    placeholder="e.g. Arjun Sharma"
                    value={basics.name}
                    onChange={(e) => setBasics({ ...basics, name: e.target.value })}
                    required
                  />
                </div>

                <div className="acs-field">
                  <label>
                    Date of birth <span className="acs-req">*</span>
                    {age !== null && age >= 0 && age <= 25 && (
                      <span className="acs-age-badge">{age} years old</span>
                    )}
                  </label>
                  <input
                    type="date"
                    value={basics.dob}
                    onChange={(e) => setBasics({ ...basics, dob: e.target.value })}
                    required
                  />
                </div>

                <div className="acs-field">
                  <label>Gender <span className="acs-opt">(optional)</span></label>
                  <div className="acs-radio-group">
                    {['Boy', 'Girl', 'Prefer not to say'].map((g) => (
                      <label key={g} className={`acs-radio ${basics.gender === g ? 'selected' : ''}`}>
                        <input
                          type="radio"
                          name="gender"
                          value={g}
                          checked={basics.gender === g}
                          onChange={() => setBasics({ ...basics, gender: g })}
                        />
                        {g}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="acs-field">
                  <label>Current grade / year <span className="acs-req">*</span></label>
                  <select
                    value={basics.grade}
                    onChange={(e) => setBasics({ ...basics, grade: e.target.value })}
                    required
                  >
                    <option value="">Select grade…</option>
                    {GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>

                <div className="acs-field">
                  <label>School name <span className="acs-opt">(optional)</span></label>
                  <input
                    placeholder="e.g. St. Joseph's High School"
                    value={basics.school_name}
                    onChange={(e) => setBasics({ ...basics, school_name: e.target.value })}
                  />
                </div>

                <div className="acs-field">
                  <label>School type</label>
                  <select
                    value={basics.school_type}
                    onChange={(e) => setBasics({ ...basics, school_type: e.target.value })}
                  >
                    <option value="public">Public / Government</option>
                    <option value="private">Private</option>
                    <option value="international">International</option>
                    <option value="homeschool">Homeschool</option>
                  </select>
                </div>

                <div className="acs-field">
                  <label>Country <span className="acs-opt">(optional)</span></label>
                  <input
                    placeholder="e.g. India"
                    value={basics.country}
                    onChange={(e) => setBasics({ ...basics, country: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="acs-section">
              <div className="acs-section-title">Hobbies & interests</div>
              <p className="acs-section-sub">
                What does your child love doing outside of school? Type and press Enter.
              </p>
              <TagInput tags={hobbies} onChange={setHobbies} />
            </div>

            {error && <p className="acs-error">{error}</p>}

            <div className="acs-footer">
              <button type="button" className="acs-btn-ghost" onClick={() => navigate('/profiles')}>
                Cancel
              </button>
              <button type="submit" className="acs-btn-primary" disabled={loading}>
                {loading ? 'Saving…' : 'Save & continue →'}
              </button>
            </div>
          </form>
        )}

        {/* ── STEP 2 ── */}
        {step === 2 && (
          <form className="acs-form" onSubmit={submitStep2}>
            <div className="acs-form-head">
              <h2>Academics & achievements</h2>
              <p>
                Add what you have — even one term's grades is enough to get started.
                You can always add more later.
              </p>
            </div>

            <div className="acs-section">
              <div className="acs-section-title">Academic records</div>
              <p className="acs-section-sub">Add subject scores. Leave blank rows empty and we'll ignore them.</p>
              <RecordRows rows={records} onChange={setRecords} />
            </div>

            <div className="acs-section">
              <div className="acs-section-title">
                Achievements
                <span className="acs-opt" style={{ marginLeft: 8, fontWeight: 400 }}>(optional)</span>
              </div>
              <p className="acs-section-sub">
                Awards, competitions, certificates, sports podiums — anything worth noting.
              </p>
              {achievs.length === 0 ? (
                <button
                  type="button"
                  className="acs-add-row"
                  onClick={() => setAchievs([emptyAchiev()])}
                >
                  + Add an achievement
                </button>
              ) : (
                <AchievRows rows={achievs} onChange={setAchievs} />
              )}
            </div>

            {error && <p className="acs-error">{error}</p>}

            <div className="acs-footer">
              <button type="button" className="acs-btn-ghost" onClick={skipStep2}>
                Skip for now
              </button>
              <button type="submit" className="acs-btn-primary" disabled={loading}>
                {loading ? 'Saving…' : 'Save & go to profiles →'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
