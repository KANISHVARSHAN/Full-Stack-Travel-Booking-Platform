/* routes/bus.js — Bus Booking System specific features */
const express = require('express');
const router  = express.Router();
const TravelBooking = require('../models/TravelBooking');
const Review  = require('../models/Review');
const jwt     = require('jsonwebtoken');
const SECRET  = process.env.JWT_SECRET || 'mysecretkey';

function getUser(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  try { return jwt.verify(auth.split(' ')[1], SECRET); }
  catch { return null; }
}

/* ── GET /api/bus/track/:refCode — Live Bus Tracking (simulated) ── */
router.get('/track/:refCode', async (req, res) => {
  try {
    const booking = await TravelBooking.findOne({ refCode: req.params.refCode });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    // Simulated live tracking data
    const stops = ['Depot', booking.from, 'Midway Junction', 'Rest Stop', booking.to];
    const progressPct = Math.random();
    const stopIdx = Math.min(Math.floor(progressPct * stops.length), stops.length - 1);
    const delayMin = Math.random() > 0.7 ? Math.floor(Math.random() * 20) : 0;

    res.json({
      refCode: booking.refCode,
      route: booking.from + ' → ' + booking.to,
      date: booking.date,
      operator: booking.operator || 'VoyageBus',
      busNumber: 'VB-' + Math.floor(1000 + Math.random() * 9000),
      currentStop: stops[stopIdx],
      nextStop: stops[Math.min(stopIdx + 1, stops.length - 1)],
      eta: delayMin > 0 ? `Delayed by ${delayMin} mins` : 'On time',
      status: stopIdx >= stops.length - 1 ? 'arrived' : (delayMin > 0 ? 'delayed' : 'on_time'),
      delayMinutes: delayMin,
      progressPct: Math.round(progressPct * 100),
      stops: stops,
      currentStopIdx: stopIdx,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── POST /api/bus/review — Submit a trip review ── */
router.post('/review', async (req, res) => {
  try {
    const user = getUser(req);
    const { refCode, rating, comment, route, transportType, operator } = req.body;
    if (!rating || !refCode) return res.status(400).json({ error: 'Rating and refCode are required' });
    const review = await Review.create({
      user: user ? user.id : null,
      userName: req.body.userName || 'Anonymous',
      refCode, rating, comment, route, transportType, operator,
    });
    res.status(201).json({ success: true, review });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── GET /api/bus/reviews — Get reviews (optionally by operator) ── */
router.get('/reviews', async (req, res) => {
  try {
    const filter = {};
    if (req.query.operator) filter.operator = req.query.operator;
    if (req.query.type) filter.transportType = req.query.type;
    const reviews = await Review.find(filter).sort({ createdAt: -1 }).limit(20);
    res.json({ reviews });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── GET /api/bus/cancel-policy — Cancellation policy info ── */
router.get('/cancel-policy', (req, res) => {
  res.json({
    policies: [
      { timeframe: 'More than 24 hours before departure', refund: '100%', charge: '$0' },
      { timeframe: '12–24 hours before departure',        refund: '75%',  charge: '25% of fare' },
      { timeframe: '6–12 hours before departure',         refund: '50%',  charge: '50% of fare' },
      { timeframe: 'Less than 6 hours before departure',  refund: '0%',   charge: 'No refund' },
    ],
    note: 'Refunds are processed within 5-7 business days to the original payment method.',
  });
});

/* ── POST /api/bus/cancel/:refCode — Cancel a booking ── */
router.post('/cancel/:refCode', async (req, res) => {
  try {
    const user = getUser(req);
    const booking = await TravelBooking.findOne({ refCode: req.params.refCode });
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.status === 'cancelled') return res.status(400).json({ error: 'Already cancelled' });

    // Calculate refund
    const departDate = new Date(booking.date);
    const hoursLeft  = (departDate - new Date()) / 3600000;
    let refundPct = 0;
    if (hoursLeft > 24)      refundPct = 100;
    else if (hoursLeft > 12) refundPct = 75;
    else if (hoursLeft > 6)  refundPct = 50;

    booking.status = 'cancelled';
    await booking.save();

    res.json({
      success: true,
      refCode: booking.refCode,
      refundPercent: refundPct,
      refundAmount: Math.round((booking.price * refundPct) / 100),
      message: refundPct > 0
        ? `Booking cancelled. ${refundPct}% refund ($${Math.round((booking.price * refundPct) / 100)}) will be processed in 5-7 days.`
        : 'Booking cancelled. No refund applicable (less than 6 hours before departure).',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
