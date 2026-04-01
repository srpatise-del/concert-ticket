const express = require('express');
const Seat = require('../models/Seat');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/seats/:concertId?zone=standard
// Returns seat map with status for the given concert+zone
router.get('/:concertId', async (req, res) => {
  try {
    const { concertId } = req.params;
    const { zone } = req.query;

    const filter = { concert: concertId };
    if (zone) filter.zone = zone;

    // Release expired reservations first
    await Seat.updateMany(
      { concert: concertId, status: 'reserved', reservedUntil: { $lt: new Date() } },
      { status: 'available', reservedBy: null, reservedUntil: null }
    );

    const seats = await Seat.find(filter).select('seatId zone status');
    res.json({ seats });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/seats/reserve  (protected)
// Temporarily reserve seats for 10 minutes
router.post('/reserve', protect, async (req, res) => {
  try {
    const { concertId, seats } = req.body;
    // seats: [{ seatId, zone }]

    const reservedUntil = new Date(Date.now() + 10 * 60 * 1000);

    const results = [];
    for (const s of seats) {
      const seat = await Seat.findOneAndUpdate(
        { concert: concertId, seatId: s.seatId, zone: s.zone, status: 'available' },
        { status: 'reserved', reservedBy: req.user._id, reservedUntil },
        { new: true }
      );
      if (!seat) return res.status(409).json({ message: `Seat ${s.seatId} is no longer available` });
      results.push(seat);
    }

    res.json({ reserved: results, expiresAt: reservedUntil });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/seats/release  (protected)
router.post('/release', protect, async (req, res) => {
  try {
    const { concertId, seats } = req.body;
    await Seat.updateMany(
      {
        concert: concertId,
        seatId: { $in: seats.map((s) => s.seatId) },
        reservedBy: req.user._id,
      },
      { status: 'available', reservedBy: null, reservedUntil: null }
    );
    res.json({ message: 'Seats released' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;