import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Navbar from '../components/Navbar';

const LearnerDashboard = ({ user, onLogout, updateUserData, darkMode, toggleDarkMode }) => {
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProgress();
  }, []);

  const fetchProgress = async () => {
    try {
      const response = await api.get('/progress/all');
      setProgress(response.data);
      
      // Update user data in App.js state and localStorage
      updateUserData({
        totalPoints: response.data.totalPoints,
        streakCount: response.data.streakCount
      });
    } catch (error) {
      console.error('Error fetching progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUnenroll = async (courseId, courseName, e) => {
    e.stopPropagation(); // Prevent navigation to course
    
    if (!window.confirm(`Are you sure you want to unenroll from "${courseName}"?\n\nThis will remove all your progress in this course.`)) {
      return;
    }

    try {
      await api.post('/courses/unenroll', { courseId });
      // Refresh progress data
      await fetchProgress();
    } catch (error) {
      console.error('Error unenrolling:', error);
      alert('Failed to unenroll from course');
    }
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

  if (!progress || progress.courses.length === 0) {
    return (
      <div className="min-h-screen">
        <Navbar user={user} onLogout={onLogout} darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <div className="text-6xl mb-6">📚</div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            No Courses Enrolled
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            Start your learning journey by selecting courses
          </p>
          <button
            onClick={() => navigate('/course-selection')}
            className="bg-primary-600 hover:bg-primary-700 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
          >
            Select Courses
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar user={user} onLogout={onLogout} darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm mb-1">Total Points</p>
                <p className="text-3xl font-bold">⭐ {progress.totalPoints}</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm mb-1">Current Streak</p>
                <p className="text-3xl font-bold">🔥 {progress.streakCount} days</p>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm mb-1">Enrolled Courses</p>
                <p className="text-3xl font-bold">📚 {progress.courses.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Courses */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              My Courses
            </h2>
            <button
              onClick={() => navigate('/course-selection')}
              className="text-primary-600 dark:text-primary-400 hover:underline text-sm font-medium"
            >
              + Add More Courses
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {progress.courses.map((course) => (
              <div
                key={course.courseId}
                className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all border border-gray-200 dark:border-gray-700 overflow-hidden relative group"
              >
                {/* Unenroll Button - Shows on hover */}
                <button
                  onClick={(e) => handleUnenroll(course.courseId, course.courseName, e)}
                  className="absolute top-3 right-3 z-10 bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg text-xs font-medium transition-all shadow-md opacity-0 group-hover:opacity-100 transform scale-90 group-hover:scale-100"
                  title="Unenroll from course"
                >
                  ✕
                </button>

                <div 
                  onClick={() => navigate(`/course/${course.courseId}`)}
                  className="cursor-pointer"
                >
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-4xl">{course.icon}</span>
                      <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">
                        {course.points}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                      {course.courseName}
                    </h3>

                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                        <span>Progress</span>
                        <span className="font-semibold">{course.progressPercentage}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-primary-600 h-2 rounded-full transition-all"
                          style={{ width: `${course.progressPercentage}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                      <span>✅ {course.completedModules} completed</span>
                      <span>📝 {course.remainingModules} remaining</span>
                    </div>
                  </div>

                  <div className="bg-gray-50 dark:bg-gray-700 px-6 py-3 flex justify-between items-center">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {course.totalModules} modules
                    </span>
                    <span className="text-primary-600 dark:text-primary-400 font-medium text-sm">
                      Continue →
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearnerDashboard;
