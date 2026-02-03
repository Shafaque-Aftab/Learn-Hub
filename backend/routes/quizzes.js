const express = require('express');
const router = express.Router();
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const User = require('../models/User');
const Module = require('../models/Module');
const { verifyToken } = require('../middleware/auth');

// Submit quiz
router.post('/submit', verifyToken, async (req, res) => {
  try {
    const { moduleId, answers } = req.body;
    
    const module = await Module.findById(moduleId);
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }

    const quiz = await Quiz.findOne({ moduleId });
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found' });
    }

    // Calculate score
    let correctAnswers = 0;
    const detailedAnswers = [];

    answers.forEach((answer, index) => {
      const isCorrect = quiz.questions[index].correctAnswer === answer;
      if (isCorrect) correctAnswers++;
      
      detailedAnswers.push({
        questionIndex: index,
        selectedAnswer: answer,
        isCorrect
      });
    });

    const pointsEarned = correctAnswers * 10;

    // Get user and update streak
    const user = await User.findById(req.user.id);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let bonusPoints = 0;
    let streakBonus = 0;

    // Check streak
    if (user.lastActiveDate) {
      const lastActive = new Date(user.lastActiveDate);
      lastActive.setHours(0, 0, 0, 0);
      
      const daysDiff = Math.floor((today - lastActive) / (1000 * 60 * 60 * 24));
      
      if (daysDiff === 1) {
        // Continue streak
        user.streakCount += 1;
        bonusPoints = 5; // Daily bonus
        
        // Check milestone bonuses
        if (user.streakCount === 7) {
          streakBonus = 20;
        } else if (user.streakCount === 30) {
          streakBonus = 50;
        }
      } else if (daysDiff > 1) {
        // Reset streak
        user.streakCount = 1;
        bonusPoints = 5;
      }
    } else {
      // First quiz
      user.streakCount = 1;
      bonusPoints = 5;
    }

    user.lastActiveDate = new Date();

    // Check if this is the best score for this module
    const previousAttempts = await QuizAttempt.find({
      userId: req.user.id,
      moduleId
    }).sort({ score: -1 });

    const isNewBest = previousAttempts.length === 0 || correctAnswers > previousAttempts[0].score;

    // Save quiz attempt
    const quizAttempt = new QuizAttempt({
      userId: req.user.id,
      moduleId,
      courseId: module.courseId,
      score: correctAnswers,
      totalQuestions: quiz.questions.length,
      pointsEarned: pointsEarned + bonusPoints + streakBonus,
      answers: detailedAnswers
    });

    await quizAttempt.save();

    // Update user progress only if it's a new best or first attempt
    if (isNewBest) {
      // Update course progress
      const courseProgress = user.courseProgress.find(
        cp => cp.courseId.toString() === module.courseId.toString()
      );

      if (courseProgress) {
        if (!courseProgress.completedModules.includes(moduleId)) {
          courseProgress.completedModules.push(moduleId);
        }
        
        // Add points difference if retaking
        if (previousAttempts.length > 0) {
          const pointsDiff = (pointsEarned + bonusPoints + streakBonus) - previousAttempts[0].pointsEarned;
          courseProgress.points += pointsDiff;
          user.totalPoints += pointsDiff;
        } else {
          courseProgress.points += pointsEarned + bonusPoints + streakBonus;
          user.totalPoints += pointsEarned + bonusPoints + streakBonus;
        }
      }
    } else {
      // Still give streak bonus even if not best score
      user.totalPoints += bonusPoints + streakBonus;
    }

    await user.save();

    res.json({
      score: correctAnswers,
      totalQuestions: quiz.questions.length,
      pointsEarned: pointsEarned + bonusPoints + streakBonus,
      bonusPoints,
      streakBonus,
      streakCount: user.streakCount,
      isNewBest,
      detailedAnswers
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get quiz attempts for a module
router.get('/attempts/:moduleId', verifyToken, async (req, res) => {
  try {
    const attempts = await QuizAttempt.find({
      userId: req.user.id,
      moduleId: req.params.moduleId
    }).sort({ attemptedAt: -1 });

    res.json(attempts);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
