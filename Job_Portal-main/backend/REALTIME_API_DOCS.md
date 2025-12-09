# Real-Time Job Portal API Documentation

## 🚀 Overview

Complete real-time backend with Socket.IO for live updates, notifications, and messaging.

---

## 📡 Socket.IO Events

### Client → Server Events

#### Join User Room
```javascript
socket.emit('join', userId);
```
Join user-specific room for receiving personal notifications.

#### Join Employer Room
```javascript
socket.emit('joinEmployer', employerId);
```
Join employer-specific room for job and application updates.

#### Join Job Room
```javascript
socket.emit('joinJob', jobId);
```
Join job-specific room for updates about a particular job.

---

### Server → Client Events

#### New Job Posted
```javascript
socket.on('newJob', (job) => {
  // Handle new job notification
  console.log('New job posted:', job);
});
```

**Payload:**
```json
{
  "_id": "job_id",
  "title": "Software Engineer",
  "company": "Tech Corp",
  "location": "New York, NY",
  "jobType": "full-time",
  "salary": "80,000 - 120,000",
  "description": "...",
  "requirements": "...",
  "employer": "employer_id",
  "createdAt": "2025-01-20T..."
}
```

#### Job Updated
```javascript
socket.on('jobUpdated', (job) => {
  // Handle job update
  console.log('Job updated:', job);
});
```

#### Job Deleted
```javascript
socket.on('jobDeleted', (jobId) => {
  // Handle job deletion
  console.log('Job deleted:', jobId);
});
```

#### New Application
```javascript
socket.on('newApplication', (data) => {
  // Handle new application (Employer only)
  console.log('New application:', data);
});
```

**Payload:**
```json
{
  "application": {
    "_id": "app_id",
    "applicant": {
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "phone": "1234567890"
    },
    "job": {
      "title": "Software Engineer",
      "company": "Tech Corp"
    },
    "status": "pending",
    "createdAt": "2025-01-20T..."
  },
  "jobTitle": "Software Engineer"
}
```

#### Application Status Updated
```javascript
socket.on('applicationStatusUpdated', (data) => {
  // Handle application status update (Job Seeker only)
  console.log('Application status updated:', data);
});
```

**Payload:**
```json
{
  "applicationId": "app_id",
  "status": "accepted",
  "jobTitle": "Software Engineer",
  "company": "Tech Corp"
}
```

#### New Message
```javascript
socket.on('newMessage', (message) => {
  // Handle new message
  console.log('New message:', message);
});
```

---

## 🔔 Notification API

### Get Notifications
**GET** `/api/notifications`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "notifications": [
    {
      "_id": "notif_id",
      "user": "user_id",
      "type": "newApplication",
      "title": "New Job Application",
      "message": "You have a new application for Software Engineer",
      "data": {
        "applicationId": "app_id",
        "jobId": "job_id"
      },
      "read": false,
      "createdAt": "2025-01-20T..."
    }
  ],
  "unreadCount": 5
}
```

### Mark Notification as Read
**PATCH** `/api/notifications/:id/read`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "notification": {...}
}
```

### Mark All as Read
**PATCH** `/api/notifications/read-all`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "message": "All notifications marked as read"
}
```

### Delete Notification
**DELETE** `/api/notifications/:id`

**Headers:** `Authorization: Bearer <token>`

### Delete All Notifications
**DELETE** `/api/notifications`

**Headers:** `Authorization: Bearer <token>`

---

## 💾 Saved Jobs API

### Get Saved Jobs
**GET** `/api/saved-jobs`

**Headers:** `Authorization: Bearer <token>`

**Access:** Job Seeker only

**Response:**
```json
{
  "success": true,
  "savedJobs": [
    {
      "_id": "saved_id",
      "user": "user_id",
      "job": {
        "_id": "job_id",
        "title": "Software Engineer",
        "company": "Tech Corp",
        "location": "New York, NY",
        "jobType": "full-time",
        "salary": "80,000 - 120,000",
        "employer": {
          "firstName": "Jane",
          "lastName": "Smith"
        }
      },
      "createdAt": "2025-01-20T..."
    }
  ]
}
```

### Save a Job
**POST** `/api/saved-jobs`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "jobId": "job_id_here"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Job saved successfully",
  "savedJob": {...}
}
```

### Unsave a Job
**DELETE** `/api/saved-jobs/:jobId`

**Headers:** `Authorization: Bearer <token>`

---

## 💬 Messages API

### Get All Messages
**GET** `/api/messages`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "messages": [
    {
      "_id": "msg_id",
      "sender": {
        "firstName": "John",
        "lastName": "Doe",
        "email": "john@example.com",
        "userType": "jobseeker"
      },
      "receiver": {
        "firstName": "Jane",
        "lastName": "Smith",
        "email": "jane@company.com",
        "userType": "employer"
      },
      "content": "I'm interested in this position...",
      "job": {
        "title": "Software Engineer",
        "company": "Tech Corp"
      },
      "read": false,
      "createdAt": "2025-01-20T..."
    }
  ]
}
```

### Get Conversation with User
**GET** `/api/messages/conversation/:userId`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "messages": [...]
}
```

### Send Message
**POST** `/api/messages`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "receiverId": "user_id",
  "content": "Message content here",
  "jobId": "job_id_optional",
  "applicationId": "app_id_optional"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Message sent successfully",
  "data": {...}
}
```

### Mark Message as Read
**PATCH** `/api/messages/:id/read`

**Headers:** `Authorization: Bearer <token>`

### Get Unread Count
**GET** `/api/messages/unread-count`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "count": 3
}
```

---

## 📊 Database Models

### Notification Model
```javascript
{
  user: ObjectId (ref: User),
  type: String (enum: ['newJob', 'newApplication', 'applicationStatusUpdate', 'jobUpdate', 'jobDeleted', 'message']),
  title: String,
  message: String,
  data: Mixed,
  read: Boolean,
  createdAt: Date
}
```

### SavedJob Model
```javascript
{
  user: ObjectId (ref: User),
  job: ObjectId (ref: Job),
  createdAt: Date
}
```

### Message Model
```javascript
{
  sender: ObjectId (ref: User),
  receiver: ObjectId (ref: User),
  job: ObjectId (ref: Job),
  application: ObjectId (ref: Application),
  content: String,
  read: Boolean,
  createdAt: Date
}
```

---

## 🔧 Frontend Integration

### Socket.IO Client Setup

```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:5000', {
  auth: {
    token: localStorage.getItem('token')
  }
});

// Join user room
const user = JSON.parse(localStorage.getItem('user'));
socket.emit('join', user._id);

if (user.userType === 'employer') {
  socket.emit('joinEmployer', user._id);
}

// Listen for events
socket.on('newJob', (job) => {
  // Update job list
  setJobs(prev => [job, ...prev]);
  // Show notification
  showNotification('New job posted!', job.title);
});

socket.on('newApplication', (data) => {
  // Update applications count
  showNotification('New Application', `New application for ${data.jobTitle}`);
});

socket.on('applicationStatusUpdated', (data) => {
  // Update application status
  showNotification('Application Update', `Your application status: ${data.status}`);
});

socket.on('newMessage', (message) => {
  // Update messages
  showNotification('New Message', message.content);
});
```

---

## 🚀 Real-Time Features

### ✅ Implemented Features

1. **Live Job Updates**
   - New jobs appear instantly for all users
   - Job updates reflect in real-time
   - Deleted jobs removed immediately

2. **Application Notifications**
   - Employers get instant notification of new applications
   - Job seekers get real-time status updates (accepted/rejected)

3. **Notification System**
   - Database-persisted notifications
   - Real-time push notifications
   - Unread count tracking
   - Mark as read functionality

4. **Saved Jobs**
   - Save jobs for later
   - Quick access to saved jobs
   - Unsave functionality

5. **Messaging System**
   - Direct messaging between users
   - Real-time message delivery
   - Read receipts
   - Conversation threading

---

## 📈 Performance Features

- **Indexed Queries**: All models have proper indexes for fast queries
- **Room-Based Broadcasting**: Targeted event emission to specific users
- **Efficient Pagination**: Limit queries to prevent overload
- **Populate Optimization**: Only populate necessary fields

---

## 🔐 Security

- **JWT Authentication**: All routes protected with JWT
- **Role-Based Access**: Employer/Job Seeker specific routes
- **Socket Authentication**: Socket.IO connections can be authenticated
- **Data Validation**: Input validation on all endpoints

---

## 📝 Installation

```bash
# Install dependencies
cd backend
npm install

# The new dependencies added:
# - socket.io: ^4.6.1
```

---

## 🎯 Usage Example

### Complete Real-Time Flow

1. **Employer posts a job**
   - POST `/api/jobs`
   - Server emits `newJob` event
   - All connected job seekers see new job instantly

2. **Job Seeker applies**
   - POST `/api/applications`
   - Server emits `newApplication` to employer
   - Employer gets notification instantly
   - Database notification created

3. **Employer reviews and accepts**
   - PATCH `/api/applications/:id`
   - Server emits `applicationStatusUpdated` to job seeker
   - Job seeker gets notification instantly
   - Database notification created

4. **Users can message each other**
   - POST `/api/messages`
   - Server emits `newMessage` to receiver
   - Real-time chat experience

---

## ✨ Summary

**Complete real-time backend with:**
- ✅ Socket.IO integration
- ✅ Live job updates
- ✅ Real-time notifications
- ✅ Messaging system
- ✅ Saved jobs feature
- ✅ Database-persisted notifications
- ✅ Efficient room-based broadcasting
- ✅ Full CRUD operations
- ✅ Role-based access control

**Total New Routes: 15+**
**Total New Models: 3**
**Total Socket Events: 6**
