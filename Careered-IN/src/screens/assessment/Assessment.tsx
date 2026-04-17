import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getLatestAssessment } from '../../services/api';

interface SkillSnapshot {
  analytical_thinking: number;
  creative_thinking: number;
  communication: number;
  leadership: number;
  technical_aptitude: number;
  persistence: number;
  social_intelligence: number;
  physical_kinesthetic: number;
}

interface Strength {
  skill: string;
  evidence: string;
}

interface ImprovementArea {
  area: string;
  observation: string;
  action: string;
}

interface AssessmentData {
  id: string;
  generated_at: string;
  skill_snapshot: SkillSnapshot;
  strengths: Strength[];
  weaknesses: ImprovementArea[];
  recommendations: { six_month_focus: string }[];
  career_aptitude_tags: string[];
}

const SKILL_LABELS: Record<keyof SkillSnapshot, string> = {
  analytical_thinking: 'Analytical Thinking',
  creative_thinking: 'Creative Thinking',
  communication: 'Communication',
  leadership: 'Leadership',
  technical_aptitude: 'Technical Aptitude',
  persistence: 'Persistence',
  social_intelligence: 'Social Intelligence',
  physical_kinesthetic: 'Physical / Kinesthetic',
};

export default function Assessment() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<AssessmentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    getLatestAssessment(id)
      .then((res) => setData(res.data))
      .catch(() => setError('No assessment found. Go to the child profile and generate one.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="page-loading">Loading…</p>;

  if (error || !data) {
    return (
      <div className="page-error">
        <Link to="/dashboard" className="back-link">← Dashboard</Link>
        <p style={{ color: 'var(--text)' }}>{error}</p>
        <Link to={`/child/${id}`}>Go to child profile →</Link>
      </div>
    );
  }

  const skills = data.skill_snapshot;
  const focus = data.recommendations?.[0]?.six_month_focus;

  return (
    <div className="assessment-page">
      <Link to="/dashboard" className="back-link">← Dashboard</Link>

      <div className="assessment-header">
        <h2>Skill Assessment</h2>
        <span className="date">
          {new Date(data.generated_at).toLocaleDateString()}
        </span>
      </div>

      {/* Career aptitude tags */}
      <div className="tags">
        {data.career_aptitude_tags.map((tag) => (
          <span key={tag} className="tag">{tag}</span>
        ))}
      </div>

      {/* Skill Snapshot */}
      <section>
        <h3>Skill Snapshot</h3>
        <div className="skill-bars">
          {(Object.keys(skills) as (keyof SkillSnapshot)[]).map((key) => (
            <div key={key} className="skill-row">
              <span className="skill-label">{SKILL_LABELS[key]}</span>
              <div className="skill-bar-track">
                <div
                  className="skill-bar-fill"
                  style={{ width: `${skills[key] * 10}%` }}
                />
              </div>
              <span className="skill-score">{skills[key]}/10</span>
            </div>
          ))}
        </div>
      </section>

      {/* Strengths */}
      <section>
        <h3>Strengths</h3>
        <div className="cards">
          {data.strengths.map((s, i) => (
            <div key={i} className="card strength">
              <strong>{s.skill}</strong>
              <p>{s.evidence}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Areas to Improve */}
      <section>
        <h3>Areas to Improve</h3>
        <div className="cards">
          {data.weaknesses.map((w, i) => (
            <div key={i} className="card improvement">
              <strong>{w.area}</strong>
              <p>{w.observation}</p>
              <p className="action">Action: {w.action}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6-Month Focus */}
      {focus && (
        <section>
          <h3>6-Month Focus</h3>
          <div className="cards">
            <div className="card focus">
              <p>{focus}</p>
            </div>
          </div>
        </section>
      )}

      <div className="reassess-btn">
        <Link to={`/child/${id}`}>
          <button>Update records & re-assess</button>
        </Link>
      </div>
    </div>
  );
}
