const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM events ORDER BY date DESC, time DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('GET /events error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

router.get('/active', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM events WHERE active = true ORDER BY date DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('GET /events/active error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { name, date, time, location } = req.body;
  if (!name || !date || !time) {
    return res.status(400).json({ error: 'Name, date and time are required' });
  }
  try {
    const result = await db.query(
      'INSERT INTO events (name, date, time, location) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, date, time, location || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('POST /events error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

router.patch('/:id/toggle', async (req, res) => {
  try {
    const result = await db.query(
      'UPDATE events SET active = NOT active WHERE id = $1 RETURNING *',
      [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Event not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error('PATCH /events toggle error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM events WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /events error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;