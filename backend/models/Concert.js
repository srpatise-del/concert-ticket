const mongoose = require('mongoose');

const concertSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    artist: { type: String, required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    venue: { type: String, required: true },
    genre: {
      type: String,
      enum: ['pop', 'rock', 'electronic', 'hiphop', 'other'],
      required: true,
    },
    emoji: { type: String, default: '🎵' },
    price: {
      standard: { type: Number, required: true },
      vip: { type: Number, required: true },
      standing: { type: Number },
    },
    description: { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Concert', concertSchema);