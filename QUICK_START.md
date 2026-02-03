# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies
```bash
npm run install-all
```

### Step 2: Configure MongoDB
Edit `backend/.env` with your MongoDB connection:
```env
MONGODB_URI=mongodb+srv://your_username:your_password@cluster.mongodb.net/quizlet_learning
```

**Important:** Make sure to:
1. Whitelist your IP in MongoDB Atlas (Network Access → Allow from Anywhere)
2. Create a database user (Database Access → Add New User)

### Step 3: Seed the Database
```bash
cd backend
node seed.js
```

This creates:
- Admin account (admin@example.com / admin123)
- Test user (test@example.com / test123)
- Sample JavaScript course with 5 modules and quizzes

### Step 4: Start the Application
```bash
# From root directory
npm run dev
```

This starts both backend (port 5000) and frontend (port 3000)

### Step 5: Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

---

## 👤 Login as Admin

1. Go to http://localhost:3000/login
2. Login with:
   - Email: `admin@example.com`
   - Password: `admin123`
3. You'll be redirected to the Admin Dashboard

---

## 🎓 Create Your First Course

### 1. Create a Course
- Go to **Courses** tab
- Fill in:
  - Name: "Python Basics"
  - Description: "Learn Python programming"
  - Icon: 🐍
- Click **Create Course**

### 2. Create Modules
- Go to **Modules** tab
- Select "Python Basics" from dropdown
- Create Module 1:
  - Title: "Variables and Data Types"
  - Explanation: "Python variables store data. Use descriptive names and understand different data types like strings, integers, and floats."
  - Code Example:
    ```python
    name = "John"
    age = 25
    height = 5.9
    print(name, age, height)
    ```
  - Order: 1
- Click **Create Module**
- Repeat for more modules (Functions, Lists, etc.)

### 3. Create Quizzes
- Go to **Quizzes** tab
- Select "Python Basics" from Course dropdown
- Select "Variables and Data Types" from Module dropdown
- Click **+ Add Question**
- Add Question 1:
  - Question: "How do you create a variable in Python?"
  - Option 1: "var x = 5"
  - Option 2: "x = 5" ✓ (Select this as correct)
  - Option 3: "int x = 5"
  - Option 4: "let x = 5"
  - Correct Answer: Option 2 (index 1)
- Add 2-4 more questions
- Click **Create Quiz**

---

## 👨‍🎓 Test as a Student

### 1. Logout and Register
- Logout from admin account
- Go to Register page
- Create a new user account

### 2. Select Courses
- After login, you'll see course selection
- Select one or more courses
- Click **Enroll**

### 3. Start Learning
- You'll see your dashboard with enrolled courses
- Click on a course to see modules
- Click on a module to learn
- Read explanation and code example
- Take the quiz
- Get instant results with points and streak tracking

---

## 🎯 Key Features to Test

### As Admin:
- ✅ Create multiple courses
- ✅ Add modules to courses
- ✅ Create quizzes for each module
- ✅ Edit existing modules and quizzes
- ✅ View all users and their progress
- ✅ Delete courses/modules (with confirmation)

### As User:
- ✅ Enroll in multiple courses
- ✅ Complete modules in sequence
- ✅ Take quizzes and see instant results
- ✅ Retry quizzes (best score saved)
- ✅ Track progress with visual bars
- ✅ Earn points (10 per correct answer)
- ✅ Build daily streaks
- ✅ View leaderboard (overall and per course)
- ✅ Download PDF progress reports

---

## 🔥 Daily Streak System

### How It Works:
1. Complete at least 1 quiz per day
2. Streak continues if you complete a quiz the next day
3. Streak resets to 0 if you miss a day

### Bonus Points:
- **Daily Completion:** +5 points
- **7-Day Streak:** +20 bonus points
- **30-Day Streak:** +50 bonus points

---

## 📊 Leaderboard

### View Rankings:
1. Click **Leaderboard** in navbar
2. Switch between:
   - **Overall:** All users ranked by total points
   - **By Course:** Users ranked by points in specific course
3. See your rank, points, and streak

---

## 📄 PDF Reports

### Download Progress Report:
1. Go to any course page
2. Click **📄 Download Progress Report**
3. PDF includes:
   - Your name and course
   - Completed modules
   - Progress percentage
   - Total points earned
   - Current streak

---

## 🎨 Dark/Light Mode

Toggle between dark and light themes:
- Click the 🌞/🌙 button in navbar
- Theme persists across sessions

---

## 🐛 Common Issues

### MongoDB Connection Failed
**Error:** `connect ECONNREFUSED`
**Solution:** 
1. Check MongoDB is running
2. Verify connection string in `.env`
3. Whitelist IP in MongoDB Atlas

### Can't See Modules in Quiz Creation
**Solution:**
1. Create modules first in Modules tab
2. Then go to Quizzes tab
3. Select course to load modules

### Streak Not Updating
**Solution:**
- Streak updates only when you complete a quiz
- Must be a different day than last quiz
- Check your timezone

---

## 📱 Mobile Support

The application is fully responsive:
- Works on phones, tablets, and desktops
- Touch-friendly interface
- Optimized layouts for all screen sizes

---

## 🔧 Development Tips

### Hot Reload:
- Frontend: Changes auto-reload
- Backend: Nodemon auto-restarts on file changes

### API Testing:
- Backend runs on http://localhost:5000
- Test endpoints with Postman or curl
- Check `backend/routes/` for all endpoints

### Database Management:
- Use MongoDB Compass for GUI
- Connection string from `.env`
- Collections: users, courses, modules, quizzes, quizattempts

---

## 📚 Next Steps

1. **Customize:** Add your own courses and content
2. **Extend:** Add more features (badges, certificates, etc.)
3. **Deploy:** Host on Heroku, Vercel, or AWS
4. **Share:** Invite users to start learning!

---

## 🎉 You're All Set!

The application is now fully functional with:
- ✅ Complete admin dashboard
- ✅ User learning interface
- ✅ Quiz system with scoring
- ✅ Streak tracking
- ✅ Leaderboards
- ✅ PDF reports
- ✅ Dark mode
- ✅ Mobile support

**Happy Learning! 🚀**
