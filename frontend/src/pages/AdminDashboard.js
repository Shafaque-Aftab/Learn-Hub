import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import Navbar from '../components/Navbar';

const AdminDashboard = ({ user, onLogout, darkMode, toggleDarkMode }) => {
  const [activeTab, setActiveTab] = useState('courses');
  const [courses, setCourses] = useState([]);
  const [modules, setModules] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form states
  const [courseForm, setCourseForm] = useState({ name: '', description: '', icon: '📚' });
  const [moduleForm, setModuleForm] = useState({ courseId: '', title: '', explanation: '', codeExample: '', order: 1 });
  const [quizForm, setQuizForm] = useState({ moduleId: '', questions: [] });
  const [editingId, setEditingId] = useState(null);
  
  // Quiz-specific states
  const [selectedCourseForQuiz, setSelectedCourseForQuiz] = useState('');
  const [availableModules, setAvailableModules] = useState([]);
  const [editingQuizId, setEditingQuizId] = useState(null);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'courses') {
        const response = await api.get('/courses');
        setCourses(response.data);
      } else if (activeTab === 'modules') {
        const [coursesRes, modulesRes] = await Promise.all([
          api.get('/courses'),
          api.get('/courses')
        ]);
        setCourses(coursesRes.data);
        // Fetch all modules for all courses
        const allModules = [];
        for (const course of coursesRes.data) {
          const moduleRes = await api.get(`/modules/course/${course._id}`);
          allModules.push(...moduleRes.data);
        }
        setModules(allModules);
      } else if (activeTab === 'quizzes') {
        const coursesRes = await api.get('/courses');
        setCourses(coursesRes.data);
      } else if (activeTab === 'users') {
        const response = await api.get('/admin/users');
        setUsers(response.data);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  // ===== COURSE HANDLERS =====
  const handleCreateCourse = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/admin/courses/${editingId}`, courseForm);
      } else {
        await api.post('/admin/courses', courseForm);
      }
      setCourseForm({ name: '', description: '', icon: '📚' });
      setEditingId(null);
      fetchData();
    } catch (error) {
      console.error('Error saving course:', error);
      alert('Failed to save course');
    }
  };

  const handleDeleteCourse = async (id) => {
    if (!window.confirm('Are you sure? This will delete all modules and quizzes in this course.')) return;
    try {
      await api.delete(`/admin/courses/${id}`);
      fetchData();
    } catch (error) {
      console.error('Error deleting course:', error);
    }
  };

  // ===== MODULE HANDLERS =====
  const handleCreateModule = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/admin/modules/${editingId}`, moduleForm);
      } else {
        await api.post('/admin/modules', moduleForm);
      }
      setModuleForm({ courseId: '', title: '', explanation: '', codeExample: '', order: 1 });
      setEditingId(null);
      fetchData();
    } catch (error) {
      console.error('Error saving module:', error);
      alert('Failed to save module');
    }
  };

  const handleEditModule = (module) => {
    setModuleForm({
      courseId: module.courseId,
      title: module.title,
      explanation: module.explanation,
      codeExample: module.codeExample,
      order: module.order
    });
    setEditingId(module._id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteModule = async (id) => {
    if (!window.confirm('Are you sure? This will also delete the quiz for this module.')) return;
    try {
      await api.delete(`/admin/modules/${id}`);
      fetchData();
    } catch (error) {
      console.error('Error deleting module:', error);
    }
  };

  // ===== QUIZ HANDLERS =====
  const fetchModulesForCourse = async (courseId) => {
    try {
      const response = await api.get(`/modules/course/${courseId}`);
      setAvailableModules(response.data);
    } catch (error) {
      console.error('Error fetching modules:', error);
    }
  };

  const addQuestion = () => {
    setQuizForm({
      ...quizForm,
      questions: [
        ...quizForm.questions,
        { question: '', options: ['', '', '', ''], correctAnswer: 0 }
      ]
    });
  };

  const removeQuestion = (index) => {
    const newQuestions = quizForm.questions.filter((_, i) => i !== index);
    setQuizForm({ ...quizForm, questions: newQuestions });
  };

  const updateQuestion = (index, field, value) => {
    const newQuestions = [...quizForm.questions];
    newQuestions[index][field] = value;
    setQuizForm({ ...quizForm, questions: newQuestions });
  };

  const updateOption = (qIndex, oIndex, value) => {
    const newQuestions = [...quizForm.questions];
    newQuestions[qIndex].options[oIndex] = value;
    setQuizForm({ ...quizForm, questions: newQuestions });
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    
    if (quizForm.questions.length < 3) {
      alert('Please add at least 3 questions');
      return;
    }

    try {
      if (editingQuizId) {
        await api.put(`/admin/quizzes/${editingQuizId}`, { questions: quizForm.questions });
        alert('Quiz updated successfully!');
      } else {
        await api.post('/admin/quizzes', quizForm);
        alert('Quiz created successfully!');
      }
      setQuizForm({ moduleId: '', questions: [] });
      setSelectedCourseForQuiz('');
      setAvailableModules([]);
      setEditingQuizId(null);
    } catch (error) {
      console.error('Error creating quiz:', error);
      alert(error.response?.data?.message || 'Failed to create quiz');
    }
  };

  const handleLoadQuizForEdit = async (moduleId) => {
    try {
      const response = await api.get(`/modules/${moduleId}`);
      if (response.data.quiz) {
        setQuizForm({
          moduleId: moduleId,
          questions: response.data.quiz.questions
        });
        setEditingQuizId(response.data.quiz._id);
        
        // Find and set the course for this module
        const module = modules.find(m => m._id === moduleId);
        if (module) {
          setSelectedCourseForQuiz(module.courseId);
          await fetchModulesForCourse(module.courseId);
        }
        
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (error) {
      console.error('Error loading quiz:', error);
    }
  };

  // Group modules by course
  const modulesByCourse = courses.reduce((acc, course) => {
    acc[course._id] = modules.filter(m => m.courseId === course._id);
    return acc;
  }, {});

  return (
    <div className="min-h-screen">
      <Navbar user={user} onLogout={onLogout} darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-8">
          🛠️ Admin Dashboard
        </h1>

        {/* Tabs */}
        <div className="flex space-x-4 mb-8 border-b border-gray-200 dark:border-gray-700">
          {['courses', 'modules', 'quizzes', 'users'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 font-semibold capitalize transition-colors ${
                activeTab === tab
                  ? 'text-primary-600 dark:text-primary-400 border-b-2 border-primary-600'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Courses Tab */}
        {activeTab === 'courses' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                {editingId ? 'Edit Course' : 'Create Course'}
              </h2>
              <form onSubmit={handleCreateCourse} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Course Name
                  </label>
                  <input
                    type="text"
                    value={courseForm.name}
                    onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
                    required
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="e.g., JavaScript"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Description
                  </label>
                  <textarea
                    value={courseForm.description}
                    onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                    required
                    rows="3"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Brief description of the course"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Icon (Emoji)
                  </label>
                  <input
                    type="text"
                    value={courseForm.icon}
                    onChange={(e) => setCourseForm({ ...courseForm, icon: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="📚"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 rounded-lg"
                >
                  {editingId ? 'Update Course' : 'Create Course'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setCourseForm({ name: '', description: '', icon: '📚' });
                    }}
                    className="w-full bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 rounded-lg"
                  >
                    Cancel
                  </button>
                )}
              </form>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Existing Courses ({courses.length})
              </h2>
              <div className="space-y-3">
                {courses.map((course) => (
                  <div key={course._id} className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:shadow-md transition-shadow">
                    <div className="flex items-center space-x-3">
                      <span className="text-3xl">{course.icon}</span>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">{course.name}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{course.totalModules} modules</p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          setCourseForm({ name: course.name, description: course.description, icon: course.icon });
                          setEditingId(course._id);
                        }}
                        className="text-blue-600 hover:text-blue-700 font-medium px-3 py-1 rounded hover:bg-blue-50 dark:hover:bg-blue-900"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDeleteCourse(course._id)}
                        className="text-red-600 hover:text-red-700 font-medium px-3 py-1 rounded hover:bg-red-50 dark:hover:bg-red-900"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Modules Tab */}
        {activeTab === 'modules' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                {editingId ? 'Edit Module' : 'Create Module'}
              </h2>
              <form onSubmit={handleCreateModule} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Course *
                  </label>
                  <select
                    value={moduleForm.courseId}
                    onChange={(e) => setModuleForm({ ...moduleForm, courseId: e.target.value })}
                    required
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="">Select a course</option>
                    {courses.map((course) => (
                      <option key={course._id} value={course._id}>{course.icon} {course.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Module Title *
                  </label>
                  <input
                    type="text"
                    value={moduleForm.title}
                    onChange={(e) => setModuleForm({ ...moduleForm, title: e.target.value })}
                    required
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="e.g., Variables and Data Types"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Explanation (2-5 lines) *
                  </label>
                  <textarea
                    value={moduleForm.explanation}
                    onChange={(e) => setModuleForm({ ...moduleForm, explanation: e.target.value })}
                    required
                    rows="4"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Short, clear explanation of the concept"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Code Example *
                  </label>
                  <textarea
                    value={moduleForm.codeExample}
                    onChange={(e) => setModuleForm({ ...moduleForm, codeExample: e.target.value })}
                    required
                    rows="6"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-mono text-sm"
                    placeholder="// Code example here"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Order *
                  </label>
                  <input
                    type="number"
                    value={moduleForm.order}
                    onChange={(e) => setModuleForm({ ...moduleForm, order: parseInt(e.target.value) })}
                    required
                    min="1"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 rounded-lg"
                >
                  {editingId ? 'Update Module' : 'Create Module'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setModuleForm({ courseId: '', title: '', explanation: '', codeExample: '', order: 1 });
                    }}
                    className="w-full bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 rounded-lg"
                  >
                    Cancel
                  </button>
                )}
              </form>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Existing Modules ({modules.length})
              </h2>
              <div className="space-y-6">
                {courses.map((course) => {
                  const courseModules = modulesByCourse[course._id] || [];
                  if (courseModules.length === 0) return null;
                  
                  return (
                    <div key={course._id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                      <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-3 flex items-center">
                        <span className="text-2xl mr-2">{course.icon}</span>
                        {course.name} ({courseModules.length})
                      </h3>
                      <div className="space-y-2">
                        {courseModules
                          .sort((a, b) => a.order - b.order)
                          .map((module) => (
                            <div key={module._id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                              <div className="flex-1">
                                <p className="font-medium text-gray-900 dark:text-white">
                                  #{module.order} - {module.title}
                                </p>
                                <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-1">
                                  {module.explanation}
                                </p>
                              </div>
                              <div className="flex space-x-2 ml-4">
                                <button
                                  onClick={() => handleEditModule(module)}
                                  className="text-blue-600 hover:text-blue-700 font-medium px-2 py-1 rounded hover:bg-blue-50 dark:hover:bg-blue-900 text-sm"
                                >
                                  ✏️
                                </button>
                                <button
                                  onClick={() => handleDeleteModule(module._id)}
                                  className="text-red-600 hover:text-red-700 font-medium px-2 py-1 rounded hover:bg-red-50 dark:hover:bg-red-900 text-sm"
                                >
                                  🗑️
                                </button>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  );
                })}
                
                {modules.length === 0 && (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    No modules created yet. Create your first module!
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Quizzes Tab */}
        {activeTab === 'quizzes' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                {editingQuizId ? 'Edit Quiz' : 'Create Quiz'}
              </h2>
              <form onSubmit={handleCreateQuiz} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Step 1: Select Course *
                  </label>
                  <select
                    value={selectedCourseForQuiz}
                    onChange={(e) => {
                      setSelectedCourseForQuiz(e.target.value);
                      setQuizForm({ ...quizForm, moduleId: '' });
                      fetchModulesForCourse(e.target.value);
                    }}
                    required
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="">Select a course first</option>
                    {courses.map((course) => (
                      <option key={course._id} value={course._id}>{course.icon} {course.name}</option>
                    ))}
                  </select>
                </div>

                {selectedCourseForQuiz && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Step 2: Select Module *
                    </label>
                    <select
                      value={quizForm.moduleId}
                      onChange={(e) => setQuizForm({ ...quizForm, moduleId: e.target.value })}
                      required
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      <option value="">Select a module</option>
                      {availableModules.map((module) => (
                        <option key={module._id} value={module._id}>
                          #{module.order} - {module.title}
                        </option>
                      ))}
                    </select>
                    {availableModules.length === 0 && (
                      <p className="text-sm text-yellow-600 dark:text-yellow-400 mt-2">
                        ⚠️ No modules found for this course. Create modules first!
                      </p>
                    )}
                  </div>
                )}

                {quizForm.moduleId && (
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Step 3: Add Questions (3-5 recommended)
                      </h3>
                      <button
                        type="button"
                        onClick={addQuestion}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
                      >
                        + Add Question
                      </button>
                    </div>

                    {quizForm.questions.map((question, qIndex) => (
                      <div key={qIndex} className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 mb-4 bg-gray-50 dark:bg-gray-700">
                        <div className="flex justify-between items-center mb-3">
                          <h4 className="font-semibold text-gray-900 dark:text-white">Question {qIndex + 1}</h4>
                          <button
                            type="button"
                            onClick={() => removeQuestion(qIndex)}
                            className="text-red-600 hover:text-red-700 font-medium text-sm"
                          >
                            🗑️ Remove
                          </button>
                        </div>
                        <input
                          type="text"
                          placeholder="Enter question"
                          value={question.question}
                          onChange={(e) => updateQuestion(qIndex, 'question', e.target.value)}
                          required
                          className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white mb-3"
                        />
                        
                        <div className="space-y-2 mb-3">
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Options:</p>
                          {question.options.map((option, oIndex) => (
                            <input
                              key={oIndex}
                              type="text"
                              placeholder={`Option ${oIndex + 1}`}
                              value={option}
                              onChange={(e) => updateOption(qIndex, oIndex, e.target.value)}
                              required
                              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            />
                          ))}
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Correct Answer (0 = Option 1, 1 = Option 2, etc.)
                          </label>
                          <select
                            value={question.correctAnswer}
                            onChange={(e) => updateQuestion(qIndex, 'correctAnswer', parseInt(e.target.value))}
                            required
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          >
                            <option value={0}>Option 1</option>
                            <option value={1}>Option 2</option>
                            <option value={2}>Option 3</option>
                            <option value={3}>Option 4</option>
                          </select>
                        </div>
                      </div>
                    ))}

                    {quizForm.questions.length === 0 && (
                      <div className="text-center py-8 text-gray-500 dark:text-gray-400 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                        Click "Add Question" to start creating quiz questions
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={quizForm.questions.length === 0}
                  className="w-full bg-primary-600 hover:bg-primary-700 text-white font-semibold py-3 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {editingQuizId ? 'Update Quiz' : 'Create Quiz'} ({quizForm.questions.length} questions)
                </button>
                
                {editingQuizId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingQuizId(null);
                      setQuizForm({ moduleId: '', questions: [] });
                      setSelectedCourseForQuiz('');
                      setAvailableModules([]);
                    }}
                    className="w-full bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 rounded-lg"
                  >
                    Cancel
                  </button>
                )}
              </form>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Manage Quizzes
              </h2>
              <div className="space-y-6">
                {courses.map((course) => {
                  const courseModules = modulesByCourse[course._id] || [];
                  if (courseModules.length === 0) return null;
                  
                  return (
                    <div key={course._id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                      <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-3 flex items-center">
                        <span className="text-2xl mr-2">{course.icon}</span>
                        {course.name}
                      </h3>
                      <div className="space-y-2">
                        {courseModules
                          .sort((a, b) => a.order - b.order)
                          .map((module) => (
                            <div key={module._id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                              <div className="flex-1">
                                <p className="font-medium text-gray-900 dark:text-white text-sm">
                                  #{module.order} - {module.title}
                                </p>
                              </div>
                              <button
                                onClick={() => handleLoadQuizForEdit(module._id)}
                                className="text-primary-600 hover:text-primary-700 font-medium px-3 py-1 rounded hover:bg-primary-50 dark:hover:bg-primary-900 text-sm"
                              >
                                ✏️ Edit Quiz
                              </button>
                            </div>
                          ))}
                      </div>
                    </div>
                  );
                })}
                
                {modules.length === 0 && (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    No modules available. Create modules first, then add quizzes!
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
            <div className="p-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                All Users ({users.length})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Username</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Email</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Role</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Points</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Streak</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900 dark:text-white">Courses</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {users.map((u) => (
                    <tr key={u._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-6 py-4 text-gray-900 dark:text-white font-medium">{u.username}</td>
                      <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{u.email}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          u.role === 'admin' 
                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' 
                            : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-900 dark:text-white">⭐ {u.totalPoints}</td>
                      <td className="px-6 py-4 text-gray-900 dark:text-white">🔥 {u.streakCount}</td>
                      <td className="px-6 py-4 text-gray-900 dark:text-white">{u.enrolledCourses?.length || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
