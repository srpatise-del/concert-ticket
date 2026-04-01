const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  concert: { type: mongoose.Schema.Types.ObjectId, ref: 'Concert', required: true },
  seats: [
    {
      seatId: String,
      zone: String,
      label: String,
      price: Number,
    },
  ],
  subtotal: Number,
});

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [orderItemSchema],
    subtotal: { type: Number, required: true },
    serviceFee: { type: Number, required: true },
    total: { type: Number, required: true },
    paymentMethod: {
      type: String,
      enum: ['promptpay', 'card', 'truemoney'],
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled'],
      default: 'confirmed',
    },
    contactInfo: {
      name: String,
      email: String,
      phone: String,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Order', orderSchema);