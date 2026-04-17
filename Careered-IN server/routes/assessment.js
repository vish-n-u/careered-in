const express = require('express');
const router = express.Router();
const supabase = require('../db');
const auth = require('../middleware/auth');
const Anthropic = require('@anthropic-ai/sdk');

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

router.use(auth);

// POST /api/assessment/:childId/generate — run AI assessment
router.post('/:childId/generate', async (req, res) => {
  const { childId } = req.params;

  try {
    // Fetch child profile
    const { data: child, error: childError } = await supabase
      .from('children')
      .select('*')
      .eq('id', childId)
      .eq('parent_id', req.user.id)
      .single();

    if (childError || !child) return res.status(404).json({ error: 'Child not found' });

    // Fetch academic records
    const { data: records } = await supabase
      .from('academic_records')
      .select('*')
      .eq('child_id', childId)
      .order('year', { ascending: false });

    // Fetch activities
    const { data: activities } = await supabase
      .from('activities')
      .select('*')
      .eq('child_id', childId);

    if (!records?.length && !activities?.length) {
      return res.status(400).json({ error: 'Add academic records or activities before generating an assessment' });
    }

    // Calculate age from dob
    const age = Math.floor((Date.now() - new Date(child.dob)) / (365.25 * 24 * 60 * 60 * 1000));

    // Build subject trends
    const subjectMap = {};
    (records || []).forEach((r) => {
      if (!subjectMap[r.subject]) subjectMap[r.subject] = [];
      subjectMap[r.subject].push({ score: r.score, max: r.max_score || 100, year: r.year });
    });

    const academics = Object.entries(subjectMap).map(([subject, entries]) => {
      const pcts = entries.map((e) => (e.score / e.max) * 100);
      const avg = Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length);
      const trend =
        pcts.length < 2
          ? 'stable'
          : pcts[0] > pcts[pcts.length - 1]
          ? 'improving'
          : pcts[0] < pcts[pcts.length - 1]
          ? 'declining'
          : 'stable';
      return { subject, average_score: avg, trend };
    });

    const profile = {
      child: { age, grade: child.grade, school_type: child.school_type || 'unknown' },
      academics,
      activities: (activities || []).map((a) => ({
        type: a.category,
        name: a.name,
        level: a.proficiency_level,
        years: a.years_active,
      })),
    };

    const prompt = `You are an educational psychologist and career counselor analyzing a child's academic and extracurricular profile.

Given the following profile, produce a structured assessment. Respond with valid JSON only, no extra text.

Profile:
${JSON.stringify(profile, null, 2)}

Return this exact JSON structure:
{
  "skill_snapshot": {
    "analytical_thinking": <1-10>,
    "creative_thinking": <1-10>,
    "communication": <1-10>,
    "leadership": <1-10>,
    "technical_aptitude": <1-10>,
    "persistence": <1-10>,
    "social_intelligence": <1-10>,
    "physical_kinesthetic": <1-10>
  },
  "strengths": [
    { "skill": "<skill name>", "evidence": "<specific evidence from the data>" },
    { "skill": "<skill name>", "evidence": "<specific evidence from the data>" },
    { "skill": "<skill name>", "evidence": "<specific evidence from the data>" }
  ],
  "improvement_areas": [
    { "area": "<area>", "observation": "<what the data shows>", "action": "<specific, actionable next step>" },
    { "area": "<area>", "observation": "<what the data shows>", "action": "<specific, actionable next step>" },
    { "area": "<area>", "observation": "<what the data shows>", "action": "<specific, actionable next step>" }
  ],
  "career_aptitude_tags": ["<domain 1>", "<domain 2>", "<domain 3>"],
  "six_month_focus": "<one clear, specific recommendation for the next 6 months>"
}`;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    });

    const raw = response.content[0].text.trim();
    const assessment = JSON.parse(raw);

    // Store assessment
    const { data: saved, error: saveError } = await supabase
      .from('ai_assessments')
      .insert({
        child_id: childId,
        skill_snapshot: assessment.skill_snapshot,
        strengths: assessment.strengths,
        weaknesses: assessment.improvement_areas,
        recommendations: [{ six_month_focus: assessment.six_month_focus }],
        career_aptitude_tags: assessment.career_aptitude_tags,
        model_used: 'claude-sonnet-4-6',
        prompt_version: '1.0',
      })
      .select()
      .single();

    if (saveError) throw saveError;

    res.status(201).json({ assessment: saved, parsed: assessment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Assessment generation failed' });
  }
});

// GET /api/assessment/:childId — get latest assessment
router.get('/:childId', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('ai_assessments')
      .select('*')
      .eq('child_id', req.params.childId)
      .order('generated_at', { ascending: false })
      .limit(1)
      .single();

    if (error) return res.status(404).json({ error: 'No assessment found' });
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch assessment' });
  }
});

// GET /api/assessment/:childId/history — all past assessments
router.get('/:childId/history', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('ai_assessments')
      .select('id, generated_at, career_aptitude_tags, skill_snapshot')
      .eq('child_id', req.params.childId)
      .order('generated_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

module.exports = router;
