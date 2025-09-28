const express = require('express');
const router = express.Router();
const { auth, adminOnly } = require('../middlewares/auth');
const activityController = require('../controllers/activityController');

// Get my activities (for regular users)
router.get('/my', auth, activityController.getMyActivities);

// Get all activities (for admin)
router.get('/all', auth, adminOnly, activityController.getAllActivities);

// Create activity (internal use)
router.post('/', auth, activityController.createActivity);

module.exports = router;
