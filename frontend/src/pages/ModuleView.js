import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Navbar from '../components/Navbar';

const ModuleView = ({ user, onLogout, updateUserData, darkMode, toggleDarkMode }) => {
  const { moduleId } = useParams();
  const [moduleData, setModuleData] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchModule();
  }, [moduleId]);

  const fetchModule = async () => {
    try {
      const response = await api.get(`/modules/${moduleId}`);
      setModuleData(response.data);
    } catch (error) {
      console.error('Error fetching module:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSelect = (questionIndex, answerIndex) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [questionIndex]: answerIndex
    });
  };

  const handleSubmitQuiz = async () => {
    const answers = moduleData.quiz.questions.map((_, index) => selectedAnswers[index]);
    
    if (answers.includes(undefined)) {
      alert('Please answer all questions before submitting');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post('/quizzes/submit', {
        moduleId,
        answers
      });
      setQuizResult(response.data);
      
      // Update user data in App.js state and localStorage
      const currentPoints = user.totalPoints || 0;
      const newTotalPoints = currentPoints + response.data.pointsEarned;
      
      updateUserData({
        totalPoints: newTotalPoints,
        streakCount: response.data.streakCount
      });
    } catch (error) {
      console.error('Error submitting quiz:', error);
      alert('Failed to submit quiz');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setSelectedAnswers({});
    setQuizResult(null);
  };

  const handleBackToCourse = () => {
    navigate(`/course/${moduleData.module.courseId._id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen">
        <Navbar user={user} onLogout={onLogout} darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
        <div className="flex items-center justify-center h-96">
          <div className="text-xl text-gray-600 dark:text-gray-400">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar user={user} onLogout={onLogout} darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        <button
          onClick={handleBackToCourse}
          className="text-primary-600 dark:text-primary-400 hover:underline mb-6 flex items-center"
        >
          ← Back to Course
        </button>

        {/* Module Content */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
            {moduleData.module.title}
          </h1>

          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              📖 Explanation
            </h2>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
              {moduleData.module.explanation}
            </p>
          </div>

          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              💻 Code Example
            </h2>
            <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto">
              <code>{moduleData.module.codeExample}</code>
            </pre>
          </div>
        </div>

        {/* Quiz Section */}
        {!quizResult ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
              📝 Quiz Time!
            </h2>

            <div className="space-y-6">
              {moduleData.quiz.questions.map((question, qIndex) => (
                <div key={qIndex} className="border-b border-gray-200 dark:border-gray-700 pb-6 last:border-b-0">
                  <p className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    {qIndex + 1}. {question.question}
                  </p>

                  <div className="space-y-3">
                    {question.options.map((option, oIndex) => (
                      <label
                        key={oIndex}
                        className={`flex items-center p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          selectedAnswers[qIndex] === oIndex
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900'
                            : 'border-gray-300 dark:border-gray-600 hover:border-primary-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`question-${qIndex}`}
                          checked={selectedAnswers[qIndex] === oIndex}
                          onChange={() => handleAnswerSelect(qIndex, oIndex)}
                          className="mr-3"
                        />
                        <span className="text-gray-700 dark:text-gray-300">{option}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={handleSubmitQuiz}
              disabled={submitting}
              className="w-full mt-8 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Submitting...' : 'Submit Quiz'}
            </button>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8">
            <div className="text-center mb-8">
              <div className="text-6xl mb-4">
                {quizResult.score === quizResult.totalQuestions ? '🎉' : quizResult.score >= quizResult.totalQuestions / 2 ? '👍' : '💪'}
              </div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                Quiz Completed!
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400">
                You scored {quizResult.score} out of {quizResult.totalQuestions}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-primary-50 dark:bg-primary-900 rounded-lg p-4 text-center">
                <p className="text-sm text-primary-600 dark:text-primary-400 mb-1">Points Earned</p>
                <p className="text-2xl font-bold text-primary-700 dark:text-primary-300">
                  +{quizResult.pointsEarned}
                </p>
              </div>

              {quizResult.bonusPoints > 0 && (
                <div className="bg-yellow-50 dark:bg-yellow-900 rounded-lg p-4 text-center">
                  <p className="text-sm text-yellow-600 dark:text-yellow-400 mb-1">Daily Bonus</p>
                  <p className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">
                    +{quizResult.bonusPoints}
                  </p>
                </div>
              )}

              {quizResult.streakBonus > 0 && (
                <div className="bg-orange-50 dark:bg-orange-900 rounded-lg p-4 text-center">
                  <p className="text-sm text-orange-600 dark:text-orange-400 mb-1">Streak Bonus</p>
                  <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">
                    +{quizResult.streakBonus}
                  </p>
                </div>
              )}

              <div className="bg-green-50 dark:bg-green-900 rounded-lg p-4 text-center">
                <p className="text-sm text-green-600 dark:text-green-400 mb-1">Current Streak</p>
                <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                  🔥 {quizResult.streakCount} days
                </p>
              </div>
            </div>

            {quizResult.isNewBest && (
              <div className="bg-yellow-100 dark:bg-yellow-900 border-2 border-yellow-400 dark:border-yellow-600 rounded-lg p-4 mb-6 text-center">
                <p className="text-yellow-800 dark:text-yellow-200 font-semibold">
                  🏆 New Best Score!
                </p>
              </div>
            )}

            {/* Detailed Results */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Detailed Results
              </h3>
              <div className="space-y-4">
                {quizResult.detailedAnswers.map((answer, index) => (
                  <div
                    key={index}
                    className={`p-4 rounded-lg ${
                      answer.isCorrect
                        ? 'bg-green-50 dark:bg-green-900 border border-green-300 dark:border-green-700'
                        : 'bg-red-50 dark:bg-red-900 border border-red-300 dark:border-red-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900 dark:text-white">
                        Question {index + 1}
                      </span>
                      <span className={`font-semibold ${
                        answer.isCorrect
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}>
                        {answer.isCorrect ? '✓ Correct' : '✗ Incorrect'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex space-x-4">
              <button
                onClick={handleRetry}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-semibold py-3 rounded-lg transition-colors"
              >
                🔄 Retry Quiz
              </button>
              <button
                onClick={handleBackToCourse}
                className="flex-1 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 rounded-lg transition-colors"
              >
                Continue Learning →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ModuleView;
