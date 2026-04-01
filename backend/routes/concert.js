const express = require('express');
const Concert = require('../models/Concert');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/concerts  — list all (optional ?genre=pop)
router.get('/', async (req, res) => {
  try {
    const filter = { isActive: true };
    if (req.query.genre && req.query.genre !== 'all') filter.genre = req.query.genre;
    const concerts = await Concert.find(filter).sort({ date: 1 });
    res.json({ concerts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/concerts/:id
router.get('/:id', async (req, res) => {
  try {
    const concert = await Concert.findById(req.params.id);
    if (!concert) return res.status(404).json({ message: 'Concert not found' });
    res.json({ concert });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;