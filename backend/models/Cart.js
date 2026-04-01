const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  concert: { type: mongoose.Schema.Types.ObjectId, ref: 'Concert', required: true },
  seats: [
    {
      seatId: String,
      zone: String,
      label: String,
      price: Number,
    },
  ],
});

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    items: [cartItemSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Cart', cartSchema);