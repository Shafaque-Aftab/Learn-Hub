# Quizlet-Style Learning Platform

A full-stack learning web application with course management, quizzes, progress tracking, daily streaks, leaderboards, and PDF reports.

## 🚀 Features

### Authentication
- Single login system with role-based routing (admin/user)
- JWT authentication
- Secure password hashing

### User Features
- Course selection (Java, JavaScript, Python, C, C++, C#)
- Module-based learning with short explanations and code examples
- Interactive quizzes (3-5 MCQs per module)
- Instant quiz results with retry option
- Points system (10 points per correct answer)
- Daily streak tracking with bonus points
- Progress tracking per course
- Overall and course-wise leaderboards
- PDF progress report generation

### Daily Streak System
- +5 points for daily quiz completion
- +20 points for 7-day streak milestone
- +50 points for 30-day streak milestone
- Streak resets if a day is missed

### Admin Features
- Add, edit, delete courses
- Add, edit, delete modules
- Add, edit, delete quiz questions
- View all users and their progress

## 🛠️ Tech Stack

### Frontend
- React 18
- Tailwind CSS
- React Router v6
- Axios
- jsPDF (for PDF generation)

### Backend
- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- Bcrypt for password hashing

## 📦 Installation

### Prerequisites
- Node.js (v14+)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Setup Steps

1. **Clone and navigate to project**
   ```bash
   cd Pj
   ```

2. **Install all dependencies**
   ```bash
   npm run install-all
   ```

3. **Configure environment variables**
   
   Edit `backend/.env`:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/quizlet_learning
   JWT_SECRET=your_super_secret_jwt_key_change_in_production
   NODE_ENV=development
   ```

4. **Start MongoDB**
   ```bash
   # Windows
   net start MongoDB
   
   # Mac/Linux
   sudo systemctl start mongod
   ```

5. **Seed the database with initial data**
   ```bash
   cd backend
   node seed.js
   ```

6. **Run the application**

   **Option 1: Run both servers concurrently**
   ```bash
   npm run dev
   ```

   **Option 2: Run separately**
   
   Terminal 1 (Backend):
   ```bash
   cd backend
   npm run dev
   ```
   
   Terminal 2 (Frontend):
   ```bash
   cd frontend
   npm start
   ```

7. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## 🔐 Default Login Credentials

After running the seed script:

**Admin Account:**
- Email: admin@example.com
- Password: admin123
- Access: Full admin dashboard with course/module/quiz management

**Test User Account:**
- Email: test@example.com
- Password: test123
- Access: Learner dashboard with courses and quizzes

## 📚 Admin Dashboard Features

The admin dashboard now includes:
- ✅ **Courses Tab:** Create, edit, delete courses with visual course cards
- ✅ **Modules Tab:** Create modules + VIEW all existing modules grouped by course
- ✅ **Quizzes Tab:** Create quizzes with proper Course → Module selection flow
- ✅ **Users Tab:** View all users and their progress

See `ADMIN_GUIDE.md` for detailed admin instructions.

## 📁 Project Structure

```
Pj/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Course.js
│   │   ├── Module.js
│   │   ├── Quiz.js
│   │   └── QuizAttempt.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── courses.js
│   │   ├── modules.js
│   │   ├── quizzes.js
│   │   ├── leaderboard.js
│   │   ├── progress.js
│   │   └── admin.js
│   ├── middleware/
│   │   └── auth.js
│   ├── seed.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Navbar.js
│   │   ├── pages/
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── CourseSelection.js
│   │   │   ├── LearnerDashboard.js
│   │   │   ├── CourseView.js
│   │   │   ├── ModuleView.js
│   │   │   ├── Leaderboard.js
│   │   │   └── AdminDashboard.js
│   │   ├── utils/
│   │   │   └── api.js
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
└── package.json
```

## 🎯 User Flow

1. **Login/Register** → User logs in with email and password
2. **Role-based Redirect** → Admin goes to admin dashboard, user goes to course selection
3. **Course Selection** → User selects one or multiple courses
4. **Dashboard** → View enrolled courses and progress
5. **Course View** → See all modules in a course
6. **Module Learning** → Read explanation and code example
7. **Quiz** → Answer 3-5 MCQs immediately after learning
8. **Results** → Get instant feedback with points and streak updates
9. **Retry** → Can retry quiz to improve score (best score saved)
10. **Leaderboard** → Compare performance with other users
11. **PDF Report** → Download progress report per course

## 🏆 Points System

- **Correct Answer:** 10 points each
- **Daily Quiz Completion:** +5 bonus points
- **7-Day Streak:** +20 bonus points
- **30-Day Streak:** +50 bonus points
- **Best Score:** Only the highest score per module is counted

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Courses
- `GET /api/courses` - Get all courses
- `GET /api/courses/:id` - Get course with modules
- `POST /api/courses/enroll` - Enroll in courses
- `GET /api/courses/user/enrolled` - Get user's enrolled courses

### Modules
- `GET /api/modules/:id` - Get module with quiz
- `GET /api/modules/course/:courseId` - Get modules by course

### Quizzes
- `POST /api/quizzes/submit` - Submit quiz answers
- `GET /api/quizzes/attempts/:moduleId` - Get quiz attempts

### Progress
- `GET /api/progress/course/:courseId` - Get course progress
- `GET /api/progress/all` - Get all progress

### Leaderboard
- `GET /api/leaderboard/overall` - Get overall leaderboard
- `GET /api/leaderboard/course/:courseId` - Get course leaderboard

### Admin (requires admin role)
- `POST /api/admin/courses` - Create course
- `PUT /api/admin/courses/:id` - Update course
- `DELETE /api/admin/courses/:id` - Delete course
- `POST /api/admin/modules` - Create module
- `PUT /api/admin/modules/:id` - Update module
- `DELETE /api/admin/modules/:id` - Delete module
- `POST /api/admin/quizzes` - Create quiz
- `PUT /api/admin/quizzes/:id` - Update quiz
- `DELETE /api/admin/quizzes/:id` - Delete quiz
- `GET /api/admin/users` - Get all users
- `GET /api/admin/users/:id` - Get user details

## 🎨 Features Highlights

### Dark/Light Mode
- Toggle between dark and light themes
- Persistent across sessions

### Responsive Design
- Mobile-friendly interface
- Works on all screen sizes

### Real-time Updates
- Instant quiz feedback
- Live streak tracking
- Dynamic progress bars

### PDF Reports
- Download progress reports per course
- Includes all key metrics
- Professional formatting

## 🔧 Development

### Adding New Courses
1. Login as admin
2. Go to Admin Dashboard → Courses tab
3. Fill in course details and submit

### Adding Modules
1. Login as admin
2. Go to Admin Dashboard → Modules tab
3. Select course, add module content
4. Keep explanations short (2-5 lines)

### Adding Quizzes
1. Login as admin
2. Go to Admin Dashboard → Quizzes tab
3. Select module
4. Add 3-5 questions with 4 options each
5. Specify correct answer (0-3)

## 📝 Notes

- Streak is maintained by completing at least one quiz per day
- Only the best score per module is saved
- Bonus points are awarded even on retries
- Admin can view all user progress
- PDF reports can be downloaded per course

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

## 📄 License

ISC

---

Built with ❤️ using React, Node.js, Express, and MongoDB
