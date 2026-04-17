const express = require('express');
const router = express.Router();
const supabase = require('../db');
const auth = require('../middleware/auth');

// All routes require auth
router.use(auth);

// GET /api/children — get all children for the logged-in parent
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('children')
      .select('*')
      .eq('parent_id', req.user.id)
      .order('created_at', { ascending: true });

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch children' });
  }
});

// POST /api/children — add a child
router.post('/', async (req, res) => {
  const { name, dob, grade, gender, school_name, school_type, country } = req.body;

  if (!name || !dob || !grade)
    return res.status(400).json({ error: 'Name, date of birth and grade are required' });

  try {
    const payload = { parent_id: req.user.id, name, dob, grade, school_name, school_type, country };
    if (gender) payload.gender = gender; // only include if column exists

    const { data, error } = await supabase
      .from('children')
      .insert(payload)
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add child' });
  }
});

// PUT /api/children/:id — update a child
router.put('/:id', async (req, res) => {
  const { name, dob, grade, school_name, school_type, country } = req.body;

  try {
    const { data, error } = await supabase
      .from('children')
      .update({ name, dob, grade, school_name, school_type, country })
      .eq('id', req.params.id)
      .eq('parent_id', req.user.id) // ensure ownership
      .select()
      .single();

    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Child not found' });
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update child' });
  }
});

// GET /api/children/:id — get single child (must come before /:id/records etc.)
router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('children')
      .select('*')
      .eq('id', req.params.id)
      .eq('parent_id', req.user.id)
      .single();

    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Child not found' });
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch child' });
  }
});

// DELETE /api/children/:id
router.delete('/:id', async (req, res) => {
  try {
    const { error } = await supabase
      .from('children')
      .delete()
      .eq('id', req.params.id)
      .eq('parent_id', req.user.id);

    if (error) throw error;
    res.json({ message: 'Child removed' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete child' });
  }
});

// POST /api/children/:id/records — add academic record
router.post('/:id/records', async (req, res) => {
  const { subject, score, max_score, grade_period, term, year, record_type } = req.body;

  if (!subject || score === undefined || !year)
    return res.status(400).json({ error: 'Subject, score and year are required' });

  try {
    const { data, error } = await supabase
      .from('academic_records')
      .insert({
        child_id: req.params.id,
        subject,
        score,
        max_score: max_score || 100,
        grade_period,
        term,
        year,
        record_type: record_type || 'exam',
        source: 'manual',
      })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add record' });
  }
});

// GET /api/children/:id/records
router.get('/:id/records', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('academic_records')
      .select('*')
      .eq('child_id', req.params.id)
      .order('year', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch records' });
  }
});

// POST /api/children/:id/activities — add activity
router.post('/:id/activities', async (req, res) => {
  const { category, name, proficiency_level, years_active, is_current } = req.body;

  if (!category || !name)
    return res.status(400).json({ error: 'Category and name are required' });

  try {
    const { data, error } = await supabase
      .from('activities')
      .insert({ child_id: req.params.id, category, name, proficiency_level, years_active, is_current })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add activity' });
  }
});

// GET /api/children/:id/activities
router.get('/:id/activities', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('activities')
      .select('*')
      .eq('child_id', req.params.id);

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch activities' });
  }
});

// POST /api/children/:id/achievements
router.post('/:id/achievements', async (req, res) => {
  const { title, year, category, description } = req.body;

  if (!title)
    return res.status(400).json({ error: 'Title is required' });

  try {
    const { data, error } = await supabase
      .from('achievements')
      .insert({ child_id: req.params.id, title, year, category: category || 'other', description })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add achievement' });
  }
});

// GET /api/children/:id/achievements
router.get('/:id/achievements', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('achievements')
      .select('*')
      .eq('child_id', req.params.id)
      .order('year', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch achievements' });
  }
});

module.exports = router;
