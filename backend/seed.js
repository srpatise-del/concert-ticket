require('dotenv').config();
const mongoose = require('mongoose');
const Concert = require('./models/Concert');
const Seat = require('./models/Seat');

const concerts = [
  {
    name: 'Neon Dreams Tour',
    artist: 'MILLI',
    date: '15 May 2025',
    time: '8:00 PM',
    venue: 'Thunder Dome, Bangkok',
    genre: 'pop',
    emoji: '🎤',
    price: { standard: 1500, vip: 3500, standing: 900 },
  },
  {
    name: 'Concrete Jungle',
    artist: 'Bodyslam',
    date: '22 May 2025',
    time: '7:30 PM',
    venue: 'Impact Arena, Bangkok',
    genre: 'rock',
    emoji: '🎸',
    price: { standard: 1200, vip: 2800, standing: 720 },
  },
  {
    name: 'Bass Odyssey',
    artist: 'Borgore',
    date: '31 May 2025',
    time: '9:00 PM',
    venue: 'Route 66, Bangkok',
    genre: 'electronic',
    emoji: '🎧',
    price: { standard: 800, vip: 2000, standing: 480 },
  },
  {
    name: 'Street Anthems Live',
    artist: 'Lazyloxy',
    date: '7 Jun 2025',
    time: '7:00 PM',
    venue: 'Hall of Fame, Bangkok',
    genre: 'hiphop',
    emoji: '🎵',
    price: { standard: 1000, vip: 2500, standing: 600 },
  },
  {
    name: 'Pop Sensation Night',
    artist: 'Lisa (BLACKPINK)',
    date: '20 Jun 2025',
    time: '7:00 PM',
    venue: 'National Stadium',
    genre: 'pop',
    emoji: '💫',
    price: { standard: 2500, vip: 6500, standing: 1500 },
  },
  {
    name: 'Guitars & Memories',
    artist: 'Carabao',
    date: '28 Jun 2025',
    time: '6:00 PM',
    venue: 'Impact Arena, Bangkok',
    genre: 'rock',
    emoji: '🎶',
    price: { standard: 700, vip: 1800, standing: 420 },
  },
];

// Generate seat documents for a concert
function generateSeats(concertId) {
  const seats = [];
  const zones = [
    { zone: 'vip', rows: 3, cols: 8 },
    { zone: 'standard', rows: 5, cols: 10 },
    { zone: 'standing', rows: 4, cols: 12 },
  ];

  // Pre-seeded "taken" seats by index
  const takenSeeds = {
    vip: [2, 7, 11, 15],
    standard: [3, 5, 9, 14, 18, 22, 25, 29, 33, 37, 41, 45],
    standing: [1, 4, 8, 12, 16, 20, 24, 28],
  };

  for (const { zone, rows, cols } of zones) {
    const taken = takenSeeds[zone] || [];
    for (let r = 0; r < rows; r++) {
      const rowLabel = String.fromCharCode(65 + r);
      for (let c = 1; c <= cols; c++) {
        const idx = r * cols + c;
        seats.push({
          concert: concertId,
          zone,
          seatId: `${rowLabel}${c}`,
          status: taken.includes(idx) ? 'taken' : 'available',
        });
      }
    }
  }
  return seats;
}

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Concert.deleteMany({});
    await Seat.deleteMany({});
    console.log('🗑️  Cleared existing concerts and seats');

    // Insert concerts
    const created = await Concert.insertMany(concerts);
    console.log(`🎵 Inserted ${created.length} concerts`);

    // Generate seats for each concert
    for (const concert of created) {
      const seatDocs = generateSeats(concert._id);
      await Seat.insertMany(seatDocs);
      console.log(`💺 Inserted ${seatDocs.length} seats for "${concert.name}"`);
    }

    console.log('\n✅ Seed complete!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();