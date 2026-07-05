/* server/index.js — VoyageIQ API server */
const express   = require('express');
const mongoose  = require('mongoose');
const cors      = require('cors');
const helmet    = require('helmet');
const path      = require('path');
require('dotenv').config();

const app = express();

/* ── Security & Middleware ── */
app.use(helmet({ contentSecurityPolicy: false }));  // CSP off so CDN fonts/scripts load in dev
app.use(cors({ origin: process.env.CLIENT_URL || '*' }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* ── Serve static client files ── */
app.use(express.static(path.join(__dirname, '..', 'client')));


/* ── MongoDB connection ── */
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/voyageiq';

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB Connected');
  })
  .catch((err) => {
    console.log('❌ MongoDB Error:', err.message);
  });
/* ── API Routes ── */
app.use('/api/search',   require('./routes/search'));
app.use('/api/listings', require('./routes/listings'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/travel',  require('./routes/travel'));
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/admin',    require('./routes/admin'));
app.use('/api/bus',      require('./routes/bus'));

/* ── Health check ── */
app.get('/api/health', function (req, res) {
  res.json({
    status: 'ok',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    version: require('../package.json').version,
    uptime: Math.round(process.uptime()) + 's'
  });
});

/* ── SPA fallback — serve index.html for all non-API routes ── */
app.get('*', function (req, res) {
  // Only serve index.html for non-asset requests
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API route not found' });
  }
  res.sendFile(path.join(__dirname, '..', 'client', 'index.html'));
});

/* ── Global error handler ── */
app.use(function (err, req, res, next) {
  console.error('Server error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

/* ── Start ── */
const PORT = process.env.PORT || 5000;
app.listen(PORT, function () {
  console.log('');
  console.log('🌍 VoyageIQ server running on http://localhost:' + PORT);
  console.log('   Home:    http://localhost:' + PORT + '/');
  console.log('   Search:  http://localhost:' + PORT + '/api/search');
  console.log('   Health:  http://localhost:' + PORT + '/api/health');
  console.log('');
  console.log('   Tip: run "npm run seed" to load sample listings into MongoDB');
  console.log('');
});
