/* routes/auth.js */
const express = require('express');
const router  = express.Router();
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const crypto  = require('crypto');
const User    = require('../models/User');

const SECRET = process.env.JWT_SECRET || 'mysecretkey';

/* ── POST /api/auth/register ── */
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ error: 'Name, email and password are required' });
    if (password.length < 6)
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing)
      return res.status(400).json({ error: 'An account with this email already exists' });
    const hashed = await bcrypt.hash(password, 10);
    await User.create({ name: name.trim(), email: email.toLowerCase().trim(), password: hashed });
    res.status(201).json({ message: 'Account created successfully' });
  } catch (err) {
    console.error('Register error:', err.message);
    res.status(500).json({ error: 'Registration failed — please try again' });
  }
});

/* ── POST /api/auth/login ── */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: 'Email and password are required' });
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user)
      return res.status(400).json({ error: 'User not found' });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid)
      return res.status(400).json({ error: 'Wrong password' });
    const token = jwt.sign({ id: user._id, email: user.email, role: user.role || 'user' }, SECRET, { expiresIn: '7d' });
    const safeUser = { _id: user._id, name: user.name, email: user.email, role: user.role || 'user' };
    res.json({ token, user: safeUser });
  } catch (err) {
    console.error('Login error:', err.message);
    res.status(500).json({ error: 'Login failed — please try again' });
  }
});

/* ── POST /api/auth/forgot ── */
router.post('/forgot', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email)
      return res.status(400).json({ error: 'Email is required' });

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    // Always respond the same way — don't reveal if email exists
    if (!user)
      return res.json({ message: 'If that email exists, a reset link has been sent.' });

    // Generate a secure random token
    const token = crypto.randomBytes(32).toString('hex');
    const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now

    user.resetToken       = token;
    user.resetTokenExpiry = expiry;
    await user.save();

    // Build the reset URL
    const baseUrl = process.env.CLIENT_URL || 'http://localhost:5000';
    const resetUrl = `${baseUrl}/reset-password.html?token=${token}`;

    // ── If you have nodemailer set up, send the email here ──
    // For now: return the link in the response (development mode)
    console.log(`\n🔑 Password reset link for ${email}:\n   ${resetUrl}\n`);

    res.json({
      message: 'If that email exists, a reset link has been sent.',
      // Remove the line below in production — only for development!
      devResetUrl: resetUrl
    });
  } catch (err) {
    console.error('Forgot error:', err.message);
    res.status(500).json({ error: 'Something went wrong — please try again' });
  }
});

/* ── POST /api/auth/reset ── */
router.post('/reset', async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !password)
      return res.status(400).json({ error: 'Token and new password are required' });
    if (password.length < 6)
      return res.status(400).json({ error: 'Password must be at least 6 characters' });

    // Find user with this token that hasn't expired
    const user = await User.findOne({
      resetToken: token,
      resetTokenExpiry: { $gt: new Date() }
    });

    if (!user)
      return res.status(400).json({ error: 'Reset link is invalid or has expired. Please request a new one.' });

    // Hash and save new password, clear the token
    user.password         = await bcrypt.hash(password, 10);
    user.resetToken       = null;
    user.resetTokenExpiry = null;
    await user.save();

    res.json({ message: 'Password reset successfully! You can now sign in.' });
  } catch (err) {
    console.error('Reset error:', err.message);
    res.status(500).json({ error: 'Reset failed — please try again' });
  }
});

module.exports = router;
