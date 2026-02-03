const express = require('express');
const router = express.Router();
const Module = require('../models/Module');
const Quiz = require('../models/Quiz');
const { verifyToken } = require('../middleware/auth');

// Get module by ID with quiz
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const module = await Module.findById(req.params.id).populate('courseId');
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }

    const quiz = await Quiz.findOne({ moduleId: req.params.id });
    
    res.json({
      module,
      quiz
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get modules by course
router.get('/course/:courseId', verifyToken, async (req, res) => {
  try {
    const modules = await Module.find({ courseId: req.params.courseId }).sort({ order: 1 });
    res.json(modules);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
