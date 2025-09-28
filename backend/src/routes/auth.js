const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config');
const router = express.Router();

// Check if any admin exists
router.get('/admin-exists', async (req, res) => {
  try {
    const admin = await User.findOne({ role: 'admin' });
    res.json({ exists: !!admin });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Register
router.post('/register', async (req, res) => {
  try {
    const { username, password, role } = req.body;
    const exists = await User.findOne({ username });
    if (exists) return res.status(400).json({ message: 'User already exists' });

    // Only allow admin creation if there is no admin yet.
    let finalRole = 'user';
    if (role === 'admin') {
      const anyAdmin = await User.findOne({ role: 'admin' });
      if (!anyAdmin) finalRole = 'admin';
      else return res.status(403).json({ message: 'Admin signups are disabled' });
    }

    const u = new User({ username, password, role: finalRole });
    await u.save();
    res.json({ message: 'Registered successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const u = await User.findOne({ username });
    if (!u) return res.status(400).json({ message: 'Invalid credentials' });

    const match = await u.comparePassword(password);
    if (!match) return res.status(400).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ id: u._id, role: u.role }, config.jwtSecret, { expiresIn: '1d' });
    res.json({ token, user: { id: u._id, username: u.username, role: u.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
