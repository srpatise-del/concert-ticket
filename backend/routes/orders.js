const express = require('express');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Seat = require('../models/Seat');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/orders  — user's order history (protected)
router.get('/', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate('items.concert')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders/:id  (protected)
router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id }).populate(
      'items.concert'
    );
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/orders/checkout  (protected)
router.post('/checkout', protect, async (req, res) => {
  try {
    const { paymentMethod, contactInfo } = req.body;

    // Load user cart
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.concert');
    if (!cart || cart.items.length === 0)
      return res.status(400).json({ message: 'Cart is empty' });

    // Calculate totals
    const items = cart.items.map((item) => {
      const subtotal = item.seats.reduce((sum, s) => sum + s.price, 0);
      return {
        concert: item.concert._id,
        seats: item.seats,
        subtotal,
      };
    });

    const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0);
    const serviceFee = Math.round(subtotal * 0.05);
    const total = subtotal + serviceFee;

    // Mark seats as taken
    for (const item of cart.items) {
      for (const s of item.seats) {
        await Seat.findOneAndUpdate(
          { concert: item.concert._id, seatId: s.seatId, zone: s.zone },
          { status: 'taken', reservedBy: null, reservedUntil: null }
        );
      }
    }

    // Create order
    const order = await Order.create({
      user: req.user._id,
      items,
      subtotal,
      serviceFee,
      total,
      paymentMethod,
      contactInfo,
      status: 'confirmed',
    });

    // Clear cart
    await Cart.findOneAndDelete({ user: req.user._id });

    const populated = await order.populate('items.concert');
    res.status(201).json({ order: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;