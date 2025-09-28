const ActivityLog = require('../models/ActivityLog');
const User = require('../models/User');
const Book = require('../models/Book');

// Get activity logs for current user
exports.getMyActivities = async (req, res) => {
  try {
    const activities = await ActivityLog.find({ user: req.user._id })
      .populate('book', 'title author')
      .sort({ createdAt: -1 });
    
    res.json(activities);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all activity logs for admin (grouped by user)
exports.getAllActivities = async (req, res) => {
  try {
    const activities = await ActivityLog.find()
      .populate('user', 'username role')
      .populate('book', 'title author')
      .sort({ createdAt: -1 });
    
    // Group activities by user
    const groupedActivities = activities.reduce((acc, activity) => {
      const userId = activity.user._id.toString();
      if (!acc[userId]) {
        acc[userId] = {
          user: activity.user,
          activities: []
        };
      }
      acc[userId].activities.push(activity);
      return acc;
    }, {});
    
    res.json(Object.values(groupedActivities));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create activity log
exports.createActivity = async (req, res) => {
  try {
    const activity = await ActivityLog.create(req.body);
    res.json(activity);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};
