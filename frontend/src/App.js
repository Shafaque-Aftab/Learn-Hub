import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import CourseSelection from './pages/CourseSelection';
import LearnerDashboard from './pages/LearnerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import CourseView from './pages/CourseView';
import ModuleView from './pages/ModuleView';
import Leaderboard from './pages/Leaderboard';

function App() {
  const [user, setUser] = useState(null);
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setUser(JSON.parse(userData));
    }

    // Apply dark mode
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleLogin = (token, userData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const updateUserData = (updatedData) => {
    const currentUser = JSON.parse(localStorage.getItem('user'));
    const newUserData = { ...currentUser, ...updatedData };
    localStorage.setItem('user', JSON.stringify(newUserData));
    setUser(newUserData);
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
        <Routes>
          <Route 
            path="/login" 
            element={
              user ? 
              <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} /> : 
              <Login onLogin={handleLogin} darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
            } 
          />
          <Route 
            path="/register" 
            element={
              user ? 
              <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} /> : 
              <Register onLogin={handleLogin} darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
            } 
          />
          <Route 
            path="/course-selection" 
            element={
              user && user.role === 'user' ? 
              <CourseSelection user={user} onLogout={handleLogout} darkMode={darkMode} toggleDarkMode={toggleDarkMode} /> : 
              <Navigate to="/login" />
            } 
          />
          <Route 
            path="/dashboard" 
            element={
              user && user.role === 'user' ? 
              <LearnerDashboard user={user} onLogout={handleLogout} updateUserData={updateUserData} darkMode={darkMode} toggleDarkMode={toggleDarkMode} /> : 
              <Navigate to="/login" />
            } 
          />
          <Route 
            path="/course/:courseId" 
            element={
              user && user.role === 'user' ? 
              <CourseView user={user} onLogout={handleLogout} darkMode={darkMode} toggleDarkMode={toggleDarkMode} /> : 
              <Navigate to="/login" />
            } 
          />
          <Route 
            path="/module/:moduleId" 
            element={
              user && user.role === 'user' ? 
              <ModuleView user={user} onLogout={handleLogout} updateUserData={updateUserData} darkMode={darkMode} toggleDarkMode={toggleDarkMode} /> : 
              <Navigate to="/login" />
            } 
          />
          <Route 
            path="/leaderboard" 
            element={
              user && user.role === 'user' ? 
              <Leaderboard user={user} onLogout={handleLogout} darkMode={darkMode} toggleDarkMode={toggleDarkMode} /> : 
              <Navigate to="/login" />
            } 
          />
          <Route 
            path="/admin" 
            element={
              user && user.role === 'admin' ? 
              <AdminDashboard user={user} onLogout={handleLogout} darkMode={darkMode} toggleDarkMode={toggleDarkMode} /> : 
              <Navigate to="/login" />
            } 
          />
          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
