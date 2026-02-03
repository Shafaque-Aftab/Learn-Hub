const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { verifyToken } = require('../middleware/auth');

// Get overall leaderboard
router.get('/overall', verifyToken, async (req, res) => {
  try {
    const users = await User.find({ role: 'user' })
      .select('username totalPoints streakCount')
      .sort({ totalPoints: -1, streakCount: -1 })
      .limit(50);

    const leaderboard = users.map((user, index) => ({
      rank: index + 1,
      username: user.username,
      totalPoints: user.totalPoints,
      streakCount: user.streakCount
    }));

    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get course-wise leaderboard
router.get('/course/:courseId', verifyToken, async (req, res) => {
  try {
    const users = await User.find({
      role: 'user',
      'courseProgress.courseId': req.params.courseId
    })
      .select('username totalPoints streakCount courseProgress')
      .sort({ totalPoints: -1, streakCount: -1 });

    const leaderboard = users.map((user, index) => {
      const courseProgress = user.courseProgress.find(
        cp => cp.courseId.toString() === req.params.courseId
      );

      return {
        rank: index + 1,
        username: user.username,
        coursePoints: courseProgress ? courseProgress.points : 0,
        totalPoints: user.totalPoints,
        streakCount: user.streakCount
      };
    })
    .sort((a, b) => b.coursePoints - a.coursePoints || b.streakCount - a.streakCount)
    .map((item, index) => ({ ...item, rank: index + 1 }))
    .slice(0, 50);

    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
