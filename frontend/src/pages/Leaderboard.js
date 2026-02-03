import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import Navbar from '../components/Navbar';

const Leaderboard = ({ user, onLogout, darkMode, toggleDarkMode }) => {
  const [leaderboardType, setLeaderboardType] = useState('overall');
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    fetchLeaderboard();
  }, [leaderboardType, selectedCourse]);

  const fetchCourses = async () => {
    try {
      const response = await api.get('/courses');
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      let response;
      if (leaderboardType === 'overall') {
        response = await api.get('/leaderboard/overall');
      } else {
        if (!selectedCourse) return;
        response = await api.get(`/leaderboard/course/${selectedCourse}`);
      }
      setLeaderboardData(response.data);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRankColor = (rank) => {
    if (rank === 1) return 'text-yellow-500';
    if (rank === 2) return 'text-gray-400';
    if (rank === 3) return 'text-orange-600';
    return 'text-gray-600 dark:text-gray-400';
  };

  const getRankIcon = (rank) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return rank;
  };

  return (
    <div className="min-h-screen">
      <Navbar user={user} onLogout={onLogout} darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            🏆 Leaderboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            See how you rank against other learners
          </p>
        </div>

        {/* Leaderboard Type Selector */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="flex space-x-4">
              <button
                onClick={() => setLeaderboardType('overall')}
                className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
                  leaderboardType === 'overall'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                Overall
              </button>
              <button
                onClick={() => setLeaderboardType('course')}
                className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
                  leaderboardType === 'course'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                By Course
              </button>
            </div>

            {leaderboardType === 'course' && (
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500"
              >
                <option value="">Select a course</option>
                {courses.map((course) => (
                  <option key={course._id} value={course._id}>
                    {course.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Leaderboard Table */}
        {loading ? (
          <div className="text-center py-12">
            <div className="text-xl text-gray-600 dark:text-gray-400">Loading leaderboard...</div>
          </div>
        ) : leaderboardData.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-xl text-gray-600 dark:text-gray-400">No data available</div>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Rank
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Username
                    </th>
                    {leaderboardType === 'course' && (
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                        Course Points
                      </th>
                    )}
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Total Points
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900 dark:text-white">
                      Streak
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {leaderboardData.map((entry) => {
                    const isCurrentUser = entry.username === user.username;
                    return (
                      <tr
                        key={entry.rank}
                        className={`${
                          isCurrentUser
                            ? 'bg-primary-50 dark:bg-primary-900'
                            : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                        } transition-colors`}
                      >
                        <td className="px-6 py-4">
                          <span className={`text-2xl font-bold ${getRankColor(entry.rank)}`}>
                            {getRankIcon(entry.rank)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <span className={`font-semibold ${
                              isCurrentUser
                                ? 'text-primary-700 dark:text-primary-300'
                                : 'text-gray-900 dark:text-white'
                            }`}>
                              {entry.username}
                              {isCurrentUser && ' (You)'}
                            </span>
                          </div>
                        </td>
                        {leaderboardType === 'course' && (
                          <td className="px-6 py-4">
                            <span className="text-gray-900 dark:text-white font-medium">
                              ⭐ {entry.coursePoints}
                            </span>
                          </td>
                        )}
                        <td className="px-6 py-4">
                          <span className="text-gray-900 dark:text-white font-medium">
                            ⭐ {entry.totalPoints}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-orange-600 dark:text-orange-400 font-medium">
                            🔥 {entry.streakCount} days
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
