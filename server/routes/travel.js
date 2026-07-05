/* routes/travel.js */
const express = require('express');
const router  = express.Router();
const TravelBooking = require('../models/TravelBooking');
const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET || 'mysecretkey';

function getUser(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  try { return jwt.verify(auth.split(' ')[1], SECRET); }
  catch { return null; }
}

/* POST /api/travel — create booking */
router.post('/', async (req, res) => {
  try {
    const user = getUser(req);
    const { transportType, from, to, date, tClass, seats, passengers, passengerDetails, operator, price } = req.body;
    if (!transportType || !from || !to) return res.status(400).json({ error: 'transportType, from and to required' });
    const refCode = 'VIQ-' + Math.random().toString(36).substr(2, 8).toUpperCase();
    const booking = await TravelBooking.create({
      user: user ? user.id : null,
      transportType, from, to, date, tClass, seats, passengers,
      passengerDetails, operator, price, refCode
    });
    res.status(201).json({ success: true, booking, refCode });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* GET /api/travel/my */
router.get('/my', async (req, res) => {
  try {
    const user = getUser(req);
    if (!user) return res.status(401).json({ error: 'Not authenticated' });
    const bookings = await TravelBooking.find({ user: user.id }).sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
