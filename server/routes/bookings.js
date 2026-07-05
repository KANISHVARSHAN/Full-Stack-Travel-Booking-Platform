/* routes/bookings.js */
const express  = require('express');
const router   = express.Router();
const Booking  = require('../models/Booking');
const Listing  = require('../models/Listing');
const mongoose = require('mongoose');
const jwt      = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'mysecretkey';

function getUser(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  try { return jwt.verify(auth.split(' ')[1], SECRET); }
  catch { return null; }
}

/* ── POST /api/bookings ── */
router.post('/', async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: 'Please log in to book' });

    const { listingId, checkin, checkout, guests, guestName, email } = req.body;
    if (!listingId || !checkin || !checkout) {
      return res.status(400).json({ error: 'listingId, checkin and checkout are required' });
    }

    const cin  = new Date(checkin);
    const cout = new Date(checkout);
    if (isNaN(cin) || isNaN(cout) || cout <= cin) {
      return res.status(400).json({ error: 'Invalid dates — checkout must be after checkin' });
    }

    // Find listing (ObjectId or slug)
    let listingDoc = null;
    if (mongoose.Types.ObjectId.isValid(listingId)) {
      listingDoc = await Listing.findById(listingId);
    }
    if (!listingDoc) listingDoc = await Listing.findOne({ id: listingId });

    // If listing not in DB (fallback data), create a stub booking anyway
    const listingRef = listingDoc ? listingDoc._id : null;

    // Prevent duplicate booking
    if (listingRef) {
      const dup = await Booking.findOne({ listing: listingRef, guest: user.id, checkin: cin, checkout: cout });
      if (dup) return res.status(400).json({ error: 'You already have a booking for these exact dates' });
    }

    const nights = Math.round((cout - cin) / 86400000);
    const perNight = listingDoc ? (typeof listingDoc.price === 'number' ? listingDoc.price : (listingDoc.price?.per_night || 0)) : 0;
    const base = perNight * nights;
    const tax  = Math.round(base * 0.12);
    const fee  = Math.round(base * 0.08);

    const booking = await Booking.create({
      listing:  listingRef || new mongoose.Types.ObjectId(),
      guest:    user.id,
      guestName: guestName || '',
      email:    email || '',
      checkin:  cin,
      checkout: cout,
      guests:   parseInt(guests) || 2,
      pricing:  { base, tax, serviceFee: fee, total: base + tax + fee },
      status:   'confirmed'
    });

    res.status(201).json({ success: true, booking });
  } catch (err) {
    console.error('Booking error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/* ── GET /api/bookings/my ── */
router.get('/my', async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: 'Not authenticated' });

    const bookings = await Booking.find({ guest: user.id })
      .populate('listing')
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── GET /api/bookings/:id ── */
router.get('/:id', async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('listing');
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    res.json(booking);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
