import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Navbar from '../components/Navbar';
import { jsPDF } from 'jspdf';

const CourseView = ({ user, onLogout, darkMode, toggleDarkMode }) => {
  const { courseId } = useParams();
  const [courseData, setCourseData] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCourseData();
    fetchProgress();
  }, [courseId]);

  const fetchCourseData = async () => {
    try {
      const response = await api.get(`/courses/${courseId}`);
      setCourseData(response.data);
    } catch (error) {
      console.error('Error fetching course:', error);
    }
  };

  const fetchProgress = async () => {
    try {
      const response = await api.get(`/progress/course/${courseId}`);
      setProgress(response.data);
    } catch (error) {
      console.error('Error fetching progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = () => {
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(20);
    doc.text('Progress Report', 105, 20, { align: 'center' });
    
    // User Info
    doc.setFontSize(12);
    doc.text(`Student: ${user.username}`, 20, 40);
    doc.text(`Course: ${progress.courseName}`, 20, 50);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 20, 60);
    
    // Progress Stats
    doc.setFontSize(14);
    doc.text('Progress Statistics', 20, 80);
    doc.setFontSize(11);
    doc.text(`Total Modules: ${progress.totalModules}`, 30, 90);
    doc.text(`Completed Modules: ${progress.completedModules}`, 30, 100);
    doc.text(`Remaining Modules: ${progress.remainingModules}`, 30, 110);
    doc.text(`Progress: ${progress.progressPercentage}%`, 30, 120);
    doc.text(`Points Earned: ${progress.points}`, 30, 130);
    doc.text(`Current Streak: ${progress.streakCount} days`, 30, 140);
    
    // Footer
    doc.setFontSize(10);
    doc.text('Keep up the great work!', 105, 280, { align: 'center' });
    
    doc.save(`${progress.courseName}_Progress_Report.pdf`);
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
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Course Header */}
        <div className="bg-gradient-to-r from-primary-600 to-purple-600 rounded-xl p-8 text-white mb-8">
          <button
            onClick={() => navigate('/dashboard')}
            className="text-white hover:text-gray-200 mb-4 flex items-center"
          >
            ← Back to Dashboard
          </button>
          <h1 className="text-4xl font-bold mb-4">{courseData?.course.name}</h1>
          <p className="text-lg mb-6">{courseData?.course.description}</p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white bg-opacity-20 rounded-lg p-4">
              <p className="text-sm opacity-90">Progress</p>
              <p className="text-2xl font-bold">{progress?.progressPercentage}%</p>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-4">
              <p className="text-sm opacity-90">Completed</p>
              <p className="text-2xl font-bold">{progress?.completedModules}</p>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-4">
              <p className="text-sm opacity-90">Remaining</p>
              <p className="text-2xl font-bold">{progress?.remainingModules}</p>
            </div>
            <div className="bg-white bg-opacity-20 rounded-lg p-4">
              <p className="text-sm opacity-90">Points</p>
              <p className="text-2xl font-bold">{progress?.points}</p>
            </div>
          </div>

          <button
            onClick={downloadPDF}
            className="mt-6 bg-white text-primary-600 px-6 py-2 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            📄 Download Progress Report
          </button>
        </div>

        {/* Modules List */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Course Modules
          </h2>

          <div className="space-y-4">
            {courseData?.modules.map((module, index) => {
              const isCompleted = progress?.completedModules >= index + 1;
              
              return (
                <div
                  key={module._id}
                  onClick={() => navigate(`/module/${module._id}`)}
                  className={`bg-white dark:bg-gray-800 rounded-lg p-6 border-2 cursor-pointer transition-all hover:shadow-lg ${
                    isCompleted
                      ? 'border-green-500 dark:border-green-600'
                      : 'border-gray-200 dark:border-gray-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 flex-1">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold ${
                        isCompleted
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                      }`}>
                        {isCompleted ? '✓' : index + 1}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          {module.title}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-1">
                          {module.explanation}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      {isCompleted && (
                        <span className="text-green-600 dark:text-green-400 font-medium text-sm">
                          Completed
                        </span>
                      )}
                      <span className="text-primary-600 dark:text-primary-400 font-medium">
                        →
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseView;
