# Backend Installation & Setup Guide

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB (running locally or MongoDB Atlas)
- npm or yarn

---

## 🚀 Quick Start

### Step 1: Install Dependencies

```bash
cd backend
npm install
```

This will install all required packages including the new Socket.IO dependency.

---

### Step 2: Configure Environment

Create a `.env` file in the `backend` directory:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/job-project
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
NODE_ENV=development
```

**Important:** Change the `JWT_SECRET` to a random, secure string in production!

---

### Step 3: Start MongoDB

#### Option A: Local MongoDB
```bash
mongod
```

#### Option B: MongoDB Atlas
Update `MONGODB_URI` in `.env` with your Atlas connection string:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/job-project
```

---

### Step 4: Start the Server

#### Development Mode (with auto-reload)
```bash
npm run dev
```

#### Production Mode
```bash
npm start
```

---

### Step 5: Verify Installation

You should see:
```
✅ MongoDB Connected
🚀 Server running on port 5000
📡 Socket.IO server ready for real-time connections
```

Test the API:
```bash
curl http://localhost:5000
```

Expected response:
```json
{
  "message": "Job Project API is running"
}
```

---

## 📦 Dependencies Installed

### Core Dependencies
- `express` - Web framework
- `mongoose` - MongoDB ODM
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT authentication
- `cors` - Cross-origin requests
- `dotenv` - Environment variables
- `multer` - File uploads
- `socket.io` - Real-time communication ✨ NEW

### Dev Dependencies
- `nodemon` - Auto-reload during development

---

## 🗄️ Database Collections

The following collections will be created automatically:

1. `users` - User accounts
2. `profiles` - User profiles
3. `jobs` - Job postings
4. `applications` - Job applications
5. `notifications` - User notifications ✨ NEW
6. `savedjobs` - Saved jobs ✨ NEW
7. `messages` - Direct messages ✨ NEW

---

## 🔧 Configuration Options

### Port Configuration
Default: `5000`

To change:
```env
PORT=3000
```

### MongoDB Configuration
Local:
```env
MONGODB_URI=mongodb://localhost:27017/job-project
```

Atlas:
```env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/dbname
```

### JWT Secret
**CRITICAL:** Change this in production!
```env
JWT_SECRET=your-random-secret-key-here
```

Generate a secure secret:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## 🧪 Testing the API

### Test Authentication
```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "password123",
    "phone": "1234567890",
    "userType": "jobseeker"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Test Jobs (requires token)
```bash
# Get all jobs
curl http://localhost:5000/api/jobs \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 🔌 Socket.IO Testing

### Test with Browser Console
```javascript
// Open browser console at http://localhost:5174
const socket = io('http://localhost:5000');

socket.on('connect', () => {
  console.log('Connected:', socket.id);
  socket.emit('join', 'user_id_here');
});

socket.on('newJob', (job) => {
  console.log('New job:', job);
});
```

---

## 🐛 Troubleshooting

### MongoDB Connection Error
```
❌ MongoDB Connection Error: connect ECONNREFUSED
```

**Solution:**
- Ensure MongoDB is running: `mongod`
- Check MongoDB URI in `.env`
- For Atlas, check network access settings

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```

**Solution:**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :5000
kill -9 <PID>
```

Or change port in `.env`:
```env
PORT=5001
```

### JWT Secret Not Set
```
Error: JWT secret not configured
```

**Solution:**
Ensure `.env` file exists with `JWT_SECRET` set.

### Socket.IO CORS Error
```
Access to XMLHttpRequest blocked by CORS policy
```

**Solution:**
Update CORS origin in `server.js`:
```javascript
const io = new Server(httpServer, {
  cors: {
    origin: 'http://localhost:5174', // Your frontend URL
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
  }
});
```

---

## 📊 Monitoring

### Check Server Status
```bash
# View logs
npm run dev

# Check MongoDB connection
mongo
> show dbs
> use job-project
> show collections
```

### Monitor Real-Time Connections
Server logs will show:
```
✅ Client connected: socket_id
User user_id joined their room
Employer employer_id joined their room
❌ Client disconnected: socket_id
```

---

## 🔄 Updating

### Pull Latest Changes
```bash
git pull origin main
```

### Install New Dependencies
```bash
npm install
```

### Restart Server
```bash
npm run dev
```

---

## 📚 API Documentation

- **Complete API Docs:** `API_DOCUMENTATION.md`
- **Real-Time API Docs:** `REALTIME_API_DOCS.md`
- **Backend Summary:** `COMPLETE_BACKEND_SUMMARY.md`

---

## ✅ Installation Checklist

- [ ] Node.js installed
- [ ] MongoDB running
- [ ] Dependencies installed (`npm install`)
- [ ] `.env` file created
- [ ] MongoDB URI configured
- [ ] JWT secret set
- [ ] Server starts successfully
- [ ] MongoDB connected
- [ ] Socket.IO ready
- [ ] API endpoints accessible
- [ ] Real-time events working

---

## 🎉 You're Ready!

Your real-time backend is now running and ready to handle:
- ✅ User authentication
- ✅ Job postings
- ✅ Applications
- ✅ Real-time notifications
- ✅ Messaging
- ✅ Saved jobs

**Next Steps:**
1. Connect your frontend
2. Test all features
3. Deploy to production

Happy coding! 🚀
