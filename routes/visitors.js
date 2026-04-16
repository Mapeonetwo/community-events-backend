const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', async (req, res) => {
  const { event_id, year, gender } = req.query;
  let query = `
    SELECT 
      v.id,
      v.event_id,
      v.gender,
      v.age,
      v.postcode,
      v.registered_at,
      e.name AS event_name,
      e.date AS event_date,
      e.time AS event_time
    FROM visitors v
    JOIN events e ON v.event_id = e.id
    WHERE 1=1
  `;
  const params = [];

  if (event_id) {
    params.push(event_id);
    query += ` AND v.event_id = $${params.length}`;
  }
  if (year) {
    params.push(year);
    query += ` AND EXTRACT(YEAR FROM e.date) = $${params.length}`;
  }
  if (gender) {
    params.push(gender);
    query += ` AND v.gender = $${params.length}`;
  }

  query += ' ORDER BY v.registered_at DESC';

  try {
    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('GET /visitors error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { event_id, gender, age, postcode } = req.body;
  if (!event_id || !gender || !age || !postcode) {
    return res.status(400).json({ error: 'All fields are required' });
  }
  try {
    const ev = await db.query(
      'SELECT * FROM events WHERE id = $1 AND active = true',
      [event_id]
    );
    if (!ev.rows.length) {
      return res.status(400).json({ error: 'Event not found or is closed' });
    }
    const result = await db.query(
      'INSERT INTO visitors (event_id, gender, age, postcode) VALUES ($1, $2, $3, $4) RETURNING *',
      [event_id, gender, parseInt(age), postcode.toUpperCase()]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('POST /visitors error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;