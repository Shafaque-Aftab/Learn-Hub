const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Course = require('../models/Course');
const Module = require('../models/Module');
const { verifyToken } = require('../middleware/auth');

// Get user progress for a course
router.get('/course/:courseId', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const course = await Course.findById(req.params.courseId);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const totalModules = await Module.countDocuments({ courseId: req.params.courseId });
    
    const courseProgress = user.courseProgress.find(
      cp => cp.courseId.toString() === req.params.courseId
    );

    const completedModules = courseProgress ? courseProgress.completedModules.length : 0;
    const points = courseProgress ? courseProgress.points : 0;
    const progressPercentage = totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0;

    res.json({
      courseName: course.name,
      totalModules,
      completedModules,
      remainingModules: totalModules - completedModules,
      progressPercentage,
      points,
      streakCount: user.streakCount
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all user progress
router.get('/all', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('enrolledCourses');
    
    const progressData = await Promise.all(
      user.enrolledCourses.map(async (course) => {
        const totalModules = await Module.countDocuments({ courseId: course._id });
        const courseProgress = user.courseProgress.find(
          cp => cp.courseId.toString() === course._id.toString()
        );

        const completedModules = courseProgress ? courseProgress.completedModules.length : 0;
        const points = courseProgress ? courseProgress.points : 0;
        const progressPercentage = totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0;

        return {
          courseId: course._id,
          courseName: course.name,
          icon: course.icon,
          totalModules,
          completedModules,
          remainingModules: totalModules - completedModules,
          progressPercentage,
          points
        };
      })
    );

    res.json({
      courses: progressData,
      totalPoints: user.totalPoints,
      streakCount: user.streakCount
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
