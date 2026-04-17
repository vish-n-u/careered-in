import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './Welcome.css';

const user = JSON.parse(localStorage.getItem('user') || '{}');
const firstName = (user.name || 'there').split(' ')[0];

/* ── Step visuals ─────────────────────────────────── */

function VisualWelcome() {
  return (
    <div className="wc-vis wc-vis-welcome">
      <div className="wc-orb wc-orb-1" />
      <div className="wc-orb wc-orb-2" />
      <div className="wc-orb wc-orb-3" />
      <div className="wc-orb wc-orb-4" />
      <div className="wc-hero-icon">🌱</div>
      <div className="wc-name-tag">
        <span className="wc-name-tag-label">Parent</span>
        <span className="wc-name-tag-name">{firstName}</span>
      </div>
    </div>
  );
}

function VisualProblem() {
  return (
    <div className="wc-vis wc-vis-problem">
      <div className="wc-stat-card">
        <span className="wc-stat-num">78%</span>
        <span className="wc-stat-text">of students feel completely lost choosing a career path</span>
      </div>
      <div className="wc-stat-divider">
        <div className="wc-stat-divider-line" />
        <span className="wc-stat-divider-label">but</span>
        <div className="wc-stat-divider-line" />
      </div>
      <div className="wc-stat-card wc-stat-card-b">
        <span className="wc-stat-num">1 in 3</span>
        <span className="wc-stat-text">graduates end up in a field unrelated to their degree</span>
      </div>
    </div>
  );
}

function VisualHow() {
  const steps = [
    { icon: '📝', num: '01', title: 'Add records', desc: 'Grades, subjects, activities — anything you know.' },
    { icon: '🤖', num: '02', title: 'AI analyses', desc: 'We map 8 skill dimensions from your child\'s data.' },
    { icon: '🗺️', num: '03', title: 'Get the roadmap', desc: 'Strengths, gaps, aptitudes, and a 6-month focus.' },
  ];
  return (
    <div className="wc-vis wc-vis-how">
      {steps.map((s, i) => (
        <div key={s.num} className="wc-how-row">
          <div className="wc-how-icon-wrap">
            <span className="wc-how-icon">{s.icon}</span>
            {i < steps.length - 1 && <div className="wc-how-connector" />}
          </div>
          <div className="wc-how-text">
            <span className="wc-how-num">{s.num}</span>
            <strong>{s.title}</strong>
            <p>{s.desc}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function VisualReady() {
  return (
    <div className="wc-vis wc-vis-ready">
      <div className="wc-confetti">
        {[...Array(12)].map((_, i) => (
          <div key={i} className={`wc-conf wc-conf-${i}`} />
        ))}
      </div>
      <div className="wc-ready-ring">
        <div className="wc-ready-inner">✓</div>
      </div>
      <p className="wc-ready-sub">Your journey starts here.</p>
    </div>
  );
}

/* ── Step definitions ─────────────────────────────── */

const STEPS = [
  {
    id: 'welcome',
    eyebrow: 'Welcome to Careered.in',
    heading: `Hi ${firstName}, you've taken\nthe first step.`,
    body: 'Most parents wait until their child is 16 or 17 to think about career direction — by then, years of opportunity have already passed. You don\'t need all the answers. You just need a clearer picture of who your child already is.',
    visual: <VisualWelcome />,
  },
  {
    id: 'problem',
    eyebrow: 'The problem we solve',
    heading: 'Grades alone don\'t tell\nthe whole story.',
    body: 'A child with a B in science might be a brilliant analytical thinker who\'s simply bored. A kid who loves basketball might have leadership instincts no classroom will ever surface. We bring all of it together — academics, activities, interests — to build a portrait that\'s actually true to your child.',
    visual: <VisualProblem />,
  },
  {
    id: 'how',
    eyebrow: 'How it works',
    heading: 'Three steps.\nTotal clarity.',
    body: 'You don\'t need any special knowledge. Just tell us about your child\'s school life and interests — our AI takes it from there and returns something genuinely useful.',
    visual: <VisualHow />,
  },
  {
    id: 'ready',
    eyebrow: "You're all set",
    heading: "Let's build your\nchild's profile.",
    body: 'Start with basic details, then add grades and activities. Even rough information gives the AI enough to work with. The more you add over time, the sharper and more personal the roadmap becomes.',
    visual: <VisualReady />,
  },
];

/* ── Component ────────────────────────────────────── */

export default function Welcome() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState<'forward' | 'back'>('forward');
  const [animKey, setAnimKey] = useState(0);
  const touchStartX = useRef<number>(0);

  const current = STEPS[step];
  const isLast = step === STEPS.length - 1;

  const go = (next: number) => {
    setDir(next > step ? 'forward' : 'back');
    setAnimKey((k) => k + 1);
    setStep(next);
  };

  const goNext = () => {
    if (isLast) { navigate('/child/add'); return; }
    go(step + 1);
  };

  const goBack = () => { if (step > 0) go(step - 1); };

  /* Swipe */
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const dx = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(dx) < 50) return;
    if (dx > 0 && !isLast) go(step + 1);
    if (dx < 0 && step > 0) go(step - 1);
  };

  const pct = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="wc-screen" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>

      {/* ── Header ── */}
      <header className="wc-header">
        <span className="wc-brand">Careered<span>.</span>in</span>
        <button className="wc-skip" onClick={() => navigate('/profiles')}>
          Skip
        </button>
      </header>

      {/* ── Progress bar ── */}
      <div className="wc-progress-track">
        <div className="wc-progress-fill" style={{ width: `${pct}%` }} />
      </div>

      {/* ── Two-panel layout ── */}
      <div className="wc-layout">

        {/* Left — visual panel */}
        <div className="wc-panel-left">
          <div
            className={`wc-panel-visual wc-anim-${dir}`}
            key={`vis-${animKey}`}
          >
            {current.visual}
          </div>
        </div>

        {/* Right — content panel */}
        <div className="wc-panel-right">
          <div
            className={`wc-content wc-anim-${dir}`}
            key={`txt-${animKey}`}
          >
            <span className="wc-eyebrow">{current.eyebrow}</span>
            <h2 className="wc-heading">
              {current.heading.split('\n').map((line, i) => (
                <span key={i}>{line}<br /></span>
              ))}
            </h2>
            <p className="wc-body">{current.body}</p>
          </div>

          {/* Nav */}
          <div className="wc-nav">
            <div className="wc-dots">
              {STEPS.map((_, i) => (
                <button
                  key={i}
                  className={`wc-dot ${i === step ? 'active' : i < step ? 'passed' : ''}`}
                  onClick={() => go(i)}
                  aria-label={`Step ${i + 1}`}
                />
              ))}
            </div>
            <div className="wc-nav-btns">
              {step > 0 && (
                <button className="wc-btn-back" onClick={goBack}>← Back</button>
              )}
              <button className="wc-btn-next" onClick={goNext}>
                {isLast ? 'Add my child →' : 'Continue →'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
