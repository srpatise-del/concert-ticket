const mongoose = require('mongoose');

const seatSchema = new mongoose.Schema(
  {
    concert: { type: mongoose.Schema.Types.ObjectId, ref: 'Concert', required: true },
    zone: { type: String, enum: ['vip', 'standard', 'standing'], required: true },
    seatId: { type: String, required: true }, // e.g. "A1", "B5"
    status: { type: String, enum: ['available', 'taken', 'reserved'], default: 'available' },
    reservedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    reservedUntil: { type: Date, default: null }, // temp hold for 10 min
  },
  { timestamps: true }
);

// Compound index: one seat per concert+zone
seatSchema.index({ concert: 1, zone: 1, seatId: 1 }, { unique: true });

module.exports = mongoose.model('Seat', seatSchema);