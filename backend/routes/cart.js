const express = require('express');
const Cart = require('../models/Cart');
const { protect } = require('../middleware/auth');

const router = express.Router();

// GET /api/cart  (protected)
router.get('/', protect, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.concert');
    res.json({ cart: cart || { items: [] } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/cart  — add item to cart (protected)
router.post('/', protect, async (req, res) => {
  try {
    const { concertId, seats } = req.body;

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = new Cart({ user: req.user._id, items: [] });

    // Remove old entry for same concert (replace)
    cart.items = cart.items.filter((i) => i.concert.toString() !== concertId);
    cart.items.push({ concert: concertId, seats });

    await cart.save();
    const populated = await cart.populate('items.concert');
    res.json({ cart: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/cart/:concertId  (protected)
router.delete('/:concertId', protect, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.json({ cart: { items: [] } });

    cart.items = cart.items.filter((i) => i.concert.toString() !== req.params.concertId);
    await cart.save();
    const populated = await cart.populate('items.concert');
    res.json({ cart: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/cart  — clear cart (protected)
router.delete('/', protect, async (req, res) => {
  try {
    await Cart.findOneAndDelete({ user: req.user._id });
    res.json({ message: 'Cart cleared' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;