# Job Portal - Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (running locally or MongoDB Atlas)
- Git

---

## Step 1: Clone & Install

```bash
# Navigate to project
cd Job_Portal

# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

---

## Step 2: Configure Backend

Create `backend/.env` file:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/job-project
JWT_SECRET=your-super-secret-jwt-key-change-this
NODE_ENV=development
```

---

## Step 3: Start MongoDB

```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas (update MONGODB_URI in .env)
```

---

## Step 4: Start Backend Server

```bash
cd backend
npm run dev
```

You should see:
```
✅ MongoDB Connected
🚀 Server running on port 5000
```

---

## Step 5: Start Frontend

Open a new terminal:

```bash
# From project root
npm run dev
```

You should see:
```
VITE v7.x.x  ready in xxx ms

➜  Local:   http://localhost:5174/
```

---

## Step 6: Access Application

Open your browser and go to:
```
http://localhost:5174
```

---

## 🎯 Test the Application

### Register as Job Seeker
1. Click "Register" or "Get Started"
2. Fill in details:
   - First Name: John
   - Last Name: Doe
   - Email: john@example.com
   - Phone: 1234567890
   - Password: password123
   - **Select: Job Seeker**
3. Click "Register"

### Register as Employer
1. Click "Register"
2. Fill in details:
   - First Name: Jane
   - Last Name: Smith
   - Email: jane@company.com
   - Phone: 0987654321
   - Password: password123
   - **Select: Employer**
3. Click "Register"

### Test Job Seeker Flow
1. Login as john@example.com
2. Go to Dashboard
3. Click "Browse Jobs"
4. (No jobs yet - employer needs to post)

### Test Employer Flow
1. Login as jane@company.com
2. Go to Dashboard
3. Click "Post a Job"
4. Fill in job details:
   - Title: Software Engineer
   - Company: Tech Corp
   - Location: New York, NY
   - Job Type: Full Time
   - Salary: 80,000 - 120,000
   - Description: We are looking for...
   - Requirements: 5+ years experience...
5. Click "Post Job"

### Test Application Flow
1. Logout and login as Job Seeker (john@example.com)
2. Click "Browse Jobs"
3. Click on the job you just posted
4. Click "Apply for this Job"
5. Go to "My Applications" to see status

### Test Applicant Management
1. Logout and login as Employer (jane@company.com)
2. Go to "My Jobs"
3. Click "View Applicants"
4. See John's application
5. Click "Accept" or "Reject"

---

## 📱 Available Routes

### Public
- `/login` - Login page
- `/register` - Registration page

### Job Seeker
- `/dashboard` - Dashboard
- `/jobs` - Browse jobs
- `/jobs/:id` - Job details
- `/my-applications` - Track applications
- `/profile` - Manage profile

### Employer
- `/dashboard` - Dashboard
- `/post-job` - Create job posting
- `/my-jobs` - View posted jobs
- `/jobs/:jobId/applicants` - View applicants
- `/profile` - Manage profile

---

## 🔧 Troubleshooting

### Backend won't start
```bash
# Check if MongoDB is running
mongod --version

# Check if port 5000 is available
netstat -ano | findstr :5000  # Windows
lsof -i :5000                  # Mac/Linux
```

### Frontend won't start
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Can't connect to backend
- Check backend is running on port 5000
- Check `src/utils/constants.js` has correct API_BASE_URL
- Check CORS is enabled in backend

### MongoDB connection error
- Ensure MongoDB is running
- Check MONGODB_URI in .env
- Try: `mongodb://127.0.0.1:27017/job-project` instead of localhost

---

## 🎨 Default Credentials for Testing

### Job Seeker
```
Email: jobseeker@test.com
Password: password123
```

### Employer
```
Email: employer@test.com
Password: password123
```

*(Create these accounts first)*

---

## 📚 Next Steps

1. ✅ Test all features
2. ✅ Customize the UI colors in Tailwind
3. ✅ Add your own company logo
4. ✅ Configure MongoDB Atlas for production
5. ✅ Deploy to Vercel (frontend) and Render (backend)

---

## 🆘 Need Help?

Check these files:
- `API_DOCUMENTATION.md` - Complete API reference
- `FRONTEND_COMPLETE.md` - Frontend guide
- `backend/README.md` - Backend guide
- `PROJECT_SUMMARY.md` - Full project overview

---

## ✨ You're All Set!

Your Job Portal is now running locally. Start exploring and customizing! 🚀
