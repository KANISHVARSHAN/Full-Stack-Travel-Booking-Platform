/* routes/admin.js — Admin panel API */
const express  = require('express');
const router   = express.Router();
const jwt      = require('jsonwebtoken');
const User     = require('../models/User');
const Booking  = require('../models/Booking');
const TravelBooking = require('../models/TravelBooking');
const Listing  = require('../models/Listing');
const Offer    = require('../models/Offer');

const SECRET = process.env.JWT_SECRET || 'mysecretkey';

/* ── Middleware: admin only ── */
function adminOnly(req, res, next) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return res.status(401).json({ error: 'Not authenticated' });
  try {
    const decoded = jwt.verify(auth.split(' ')[1], SECRET);
    if (decoded.role !== 'admin') return res.status(403).json({ error: 'Admin access required' });
    req.admin = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

/* ── GET /api/admin/stats ── */
router.get('/stats', adminOnly, async (req, res) => {
  try {
    const [totalUsers, totalHotelBookings, totalTravelBookings, totalListings] = await Promise.all([
      User.countDocuments(),
      Booking.countDocuments(),
      TravelBooking.countDocuments(),
      Listing.countDocuments(),
    ]);
    const hotelRevenue = await Booking.aggregate([{ $group: { _id: null, total: { $sum: '$pricing.total' } } }]);
    const travelRevenue = await TravelBooking.aggregate([{ $group: { _id: null, total: { $sum: '$price' } } }]);
    const recentTravel = await TravelBooking.find().sort({ createdAt: -1 }).limit(5);
    const recentHotel  = await Booking.find().populate('listing','name').sort({ createdAt: -1 }).limit(5);
    res.json({
      stats: {
        totalUsers, totalHotelBookings, totalTravelBookings, totalListings,
        hotelRevenue: hotelRevenue[0]?.total || 0,
        travelRevenue: travelRevenue[0]?.total || 0,
      },
      recentTravel, recentHotel,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── GET /api/admin/users ── */
router.get('/users', adminOnly, async (req, res) => {
  try {
    const users = await User.find({}, '-password -resetToken').sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── PATCH /api/admin/users/:id/role ── */
router.patch('/users/:id/role', adminOnly, async (req, res) => {
  try {
    const { role } = req.body;
    if (!['user','admin'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── DELETE /api/admin/users/:id ── */
router.delete('/users/:id', adminOnly, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── GET /api/admin/hotel-bookings ── */
router.get('/hotel-bookings', adminOnly, async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('listing', 'name location')
      .populate('guest', 'name email')
      .sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── GET /api/admin/travel-bookings ── */
router.get('/travel-bookings', adminOnly, async (req, res) => {
  try {
    const bookings = await TravelBooking.find()
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── PATCH /api/admin/travel-bookings/:id/status ── */
router.patch('/travel-bookings/:id/status', adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await TravelBooking.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json({ booking });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── GET /api/admin/offers ── */
router.get('/offers', adminOnly, async (req, res) => {
  try {
    const offers = await Offer.find().sort({ createdAt: -1 });
    res.json({ offers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── POST /api/admin/offers ── */
router.post('/offers', adminOnly, async (req, res) => {
  try {
    const offer = await Offer.create(req.body);
    res.status(201).json({ offer });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ── DELETE /api/admin/offers/:id ── */
router.delete('/offers/:id', adminOnly, async (req, res) => {
  try {
    await Offer.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
