const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const Module = require('../models/Module');
const Quiz = require('../models/Quiz');
const User = require('../models/User');
const { verifyToken, isAdmin } = require('../middleware/auth');

// All routes require admin access
router.use(verifyToken, isAdmin);

// ===== COURSES =====

// Create course
router.post('/courses', async (req, res) => {
  try {
    const { name, description, icon } = req.body;
    
    const course = new Course({
      name,
      description,
      icon: icon || '📚'
    });

    await course.save();
    res.json(course);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update course
router.put('/courses/:id', async (req, res) => {
  try {
    const { name, description, icon } = req.body;
    
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { name, description, icon },
      { new: true }
    );

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    res.json(course);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete course
router.delete('/courses/:id', async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Delete associated modules and quizzes
    const modules = await Module.find({ courseId: req.params.id });
    const moduleIds = modules.map(m => m._id);
    
    await Module.deleteMany({ courseId: req.params.id });
    await Quiz.deleteMany({ moduleId: { $in: moduleIds } });

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ===== MODULES =====

// Create module
router.post('/modules', async (req, res) => {
  try {
    const { courseId, title, explanation, codeExample, order } = req.body;
    
    const module = new Module({
      courseId,
      title,
      explanation,
      codeExample,
      order
    });

    await module.save();

    // Update course total modules
    await Course.findByIdAndUpdate(courseId, {
      $inc: { totalModules: 1 }
    });

    res.json(module);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update module
router.put('/modules/:id', async (req, res) => {
  try {
    const { title, explanation, codeExample, order } = req.body;
    
    const module = await Module.findByIdAndUpdate(
      req.params.id,
      { title, explanation, codeExample, order },
      { new: true }
    );

    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }

    res.json(module);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete module
router.delete('/modules/:id', async (req, res) => {
  try {
    const module = await Module.findByIdAndDelete(req.params.id);
    
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }

    // Delete associated quiz
    await Quiz.deleteOne({ moduleId: req.params.id });

    // Update course total modules
    await Course.findByIdAndUpdate(module.courseId, {
      $inc: { totalModules: -1 }
    });

    res.json({ message: 'Module deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ===== QUIZZES =====

// Create quiz
router.post('/quizzes', async (req, res) => {
  try {
    const { moduleId, questions } = req.body;
    
    // Check if quiz already exists
    let quiz = await Quiz.findOne({ moduleId });
    
    if (quiz) {
      // Update existing quiz
      quiz.questions = questions;
      await quiz.save();
    } else {
      // Create new quiz
      quiz = new Quiz({
        moduleId,
        questions
      });
      await quiz.save();
    }

    res.json(quiz);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update quiz
router.put('/quizzes/:id', async (req, res) => {
  try {
    const { questions } = req.body;
    
    const quiz = await Quiz.findByIdAndUpdate(
      req.params.id,
      { questions },
      { new: true }
    );

    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    res.json(quiz);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete quiz
router.delete('/quizzes/:id', async (req, res) => {
  try {
    const quiz = await Quiz.findByIdAndDelete(req.params.id);
    
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    res.json({ message: 'Quiz deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// ===== USERS =====

// Get all users
router.get('/users', async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .populate('enrolledCourses')
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get user details with progress
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('enrolledCourses');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const progressDetails = await Promise.all(
      user.courseProgress.map(async (cp) => {
        const course = await Course.findById(cp.courseId);
        const totalModules = await Module.countDocuments({ courseId: cp.courseId });
        
        return {
          courseName: course?.name || 'Unknown',
          completedModules: cp.completedModules.length,
          totalModules,
          points: cp.points,
          progressPercentage: totalModules > 0 ? Math.round((cp.completedModules.length / totalModules) * 100) : 0
        };
      })
    );

    res.json({
      user,
      progressDetails
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
