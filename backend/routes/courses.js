const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const Module = require('../models/Module');
const User = require('../models/User');
const { verifyToken } = require('../middleware/auth');

// Get all courses
router.get('/', verifyToken, async (req, res) => {
  try {
    const courses = await Course.find().sort({ name: 1 });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single course with modules
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const modules = await Module.find({ courseId: req.params.id }).sort({ order: 1 });
    
    res.json({
      course,
      modules
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Enroll in course
router.post('/enroll', verifyToken, async (req, res) => {
  try {
    const { courseIds } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Add courses to enrolled courses
    courseIds.forEach(courseId => {
      if (!user.enrolledCourses.includes(courseId)) {
        user.enrolledCourses.push(courseId);
        user.courseProgress.push({
          courseId,
          completedModules: [],
          points: 0
        });
      }
    });

    await user.save();
    res.json({ message: 'Enrolled successfully', enrolledCourses: user.enrolledCourses });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get enrolled courses
router.get('/user/enrolled', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('enrolledCourses');
    res.json(user.enrolledCourses);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Unenroll from course
router.post('/unenroll', verifyToken, async (req, res) => {
  try {
    const { courseId } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Remove course from enrolled courses
    user.enrolledCourses = user.enrolledCourses.filter(
      id => id.toString() !== courseId
    );

    // Remove course progress
    user.courseProgress = user.courseProgress.filter(
      cp => cp.courseId.toString() !== courseId
    );

    await user.save();
    res.json({ message: 'Unenrolled successfully', enrolledCourses: user.enrolledCourses });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
