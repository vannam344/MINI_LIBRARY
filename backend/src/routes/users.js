const express = require('express');
const { auth, adminOnly } = require('../middlewares/auth');
const ActivityLog = require('../models/ActivityLog');
const router = express.Router();

// Admin: activity logs
router.get('/logs', auth, adminOnly, async (req, res) => {
  try {
    const logs = await ActivityLog.find().populate('user book').sort({ createdAt: -1 }).limit(500);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;



