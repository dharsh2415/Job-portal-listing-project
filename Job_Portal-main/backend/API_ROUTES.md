# Job Portal Backend API Documentation

**Base URL:** `http://localhost:5000/api`

**Authentication:** Most routes require a JWT token in the `Authorization` header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 📋 Table of Contents

1. [Authentication Routes](#1-authentication-routes)
2. [Profile Routes](#2-profile-routes)
3. [Jobs Routes](#3-jobs-routes)
4. [Applications Routes](#4-applications-routes)
5. [Notifications Routes](#5-notifications-routes)
6. [Saved Jobs Routes](#6-saved-jobs-routes)
7. [Messages Routes](#7-messages-routes)
8. [Chat (AI Chatbot) Routes](#8-chat-ai-chatbot-routes)

---

## 1. Authentication Routes

**Base:** `/api/auth`

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/register` | Register new user | Public |
| `POST` | `/login` | Login user | Public |
| `GET` | `/me` | Get current user info | Private |

### POST `/api/auth/register`
**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "1234567890",
  "userType": "jobseeker" // or "employer"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "userType": "jobseeker"
  }
}
```

### POST `/api/auth/login`
**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### GET `/api/auth/me`
**Headers:** `Authorization: Bearer <token>`

---

## 2. Profile Routes

**Base:** `/api/profile`

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `GET` | `/` | Get current user's profile | Private |
| `POST` | `/` | Create or update profile | Private |
| `DELETE` | `/resume` | Delete resume | Private |
| `GET` | `/:userId` | Get profile by user ID | Public |

### POST `/api/profile`
**Content-Type:** `multipart/form-data`

**Request Body:**
- `profileData` (JSON string): Profile information
- `resume` (file): Resume file (PDF, DOC, DOCX - max 5MB)
- `companyLogo` (file): Company logo (JPEG, PNG, GIF)

---

## 3. Jobs Routes

**Base:** `/api/jobs`

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `GET` | `/` | Get all active jobs | Private |
| `GET` | `/my-jobs` | Get employer's posted jobs | Private (Employer) |
| `GET` | `/:id` | Get single job by ID | Private |
| `POST` | `/` | Create a new job posting | Private (Employer) |
| `PUT` | `/:id` | Update a job posting | Private (Employer) |
| `DELETE` | `/:id` | Delete a job posting | Private (Employer) |

### POST `/api/jobs`
**Request Body:**
```json
{
  "title": "Software Developer",
  "company": "Tech Corp",
  "location": "Remote",
  "jobType": "full-time",
  "salary": "80000",
  "description": "Job description here...",
  "requirements": "Requirements here..."
}
```

### PUT `/api/jobs/:id`
**Request Body:** (same as POST, all fields optional)
```json
{
  "title": "Updated Title",
  "status": "closed" // or "active"
}
```

---

## 4. Applications Routes

**Base:** `/api/applications`

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/` | Submit job application with resume | Private (Job Seeker) |
| `GET` | `/my-applications` | Get job seeker's applications | Private (Job Seeker) |
| `GET` | `/job/:jobId` | Get all applications for a job | Private (Employer) |
| `GET` | `/:id` | Get single application details | Private |
| `PATCH` | `/:id` | Update application status | Private (Employer) |
| `DELETE` | `/:id` | Withdraw an application | Private (Job Seeker) |

### POST `/api/applications`
**Content-Type:** `multipart/form-data`

**Request Body:**
- `jobId` (string): ID of the job to apply for
- `resume` (file): Resume file (PDF, DOC, DOCX - max 5MB) **REQUIRED**
- `coverLetter` (string, optional): Cover letter text

### PATCH `/api/applications/:id`
**Request Body:**
```json
{
  "status": "accepted" // or "rejected", "pending"
}
```

---

## 5. Notifications Routes

**Base:** `/api/notifications`

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `GET` | `/` | Get user's notifications | Private |
| `PATCH` | `/:id/read` | Mark notification as read | Private |
| `PATCH` | `/read-all` | Mark all notifications as read | Private |
| `DELETE` | `/:id` | Delete notification | Private |
| `DELETE` | `/` | Delete all notifications | Private |

---

## 6. Saved Jobs Routes

**Base:** `/api/saved-jobs`

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `GET` | `/` | Get user's saved jobs | Private (Job Seeker) |
| `POST` | `/` | Save a job | Private (Job Seeker) |
| `DELETE` | `/:jobId` | Unsave a job | Private (Job Seeker) |

### POST `/api/saved-jobs`
**Request Body:**
```json
{
  "jobId": "job_id_here"
}
```

---

## 7. Messages Routes

**Base:** `/api/messages`

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `GET` | `/` | Get user's messages | Private |
| `GET` | `/conversation/:userId` | Get conversation with user | Private |
| `GET` | `/unread-count` | Get unread message count | Private |
| `POST` | `/` | Send a message | Private |
| `PATCH` | `/:id/read` | Mark message as read | Private |

### POST `/api/messages`
**Request Body:**
```json
{
  "receiverId": "user_id",
  "content": "Message content here",
  "jobId": "optional_job_id",
  "applicationId": "optional_application_id"
}
```

---

## 8. Chat (AI Chatbot) Routes

**Base:** `/api/chat`

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| `POST` | `/` | Send message to AI chatbot | Private |
| `GET` | `/quick-responses` | Get common Q&A responses | Private |

### POST `/api/chat`
**Request Body:**
```json
{
  "messages": [
    { "role": "user", "content": "How do I apply for a job?" }
  ],
  "userContext": {
    "currentPage": "/jobs",
    "additionalInfo": "optional context"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "message": "AI response here...",
    "model": "gpt-4o-mini",
    "usage": { "prompt_tokens": 100, "completion_tokens": 50 }
  }
}
```

---

## 🔌 Static Files

| Endpoint | Description |
|----------|-------------|
| `/uploads/*` | Access uploaded files (resumes, logos) |
| `/uploads/resumes/*` | Access application resumes |

---

## 🔄 Real-time Events (Socket.IO)

**Connection:** `http://localhost:5000`

### Client Events (Emit):
| Event | Data | Description |
|-------|------|-------------|
| `join` | `userId` | Join user-specific room |
| `joinEmployer` | `employerId` | Join employer room |
| `joinJob` | `jobId` | Join job-specific room |

### Server Events (Listen):
| Event | Data | Description |
|-------|------|-------------|
| `newJob` | Job object | New job posted |
| `jobUpdated` | Job object | Job was updated |
| `jobDeleted` | Job ID | Job was deleted |
| `newMessage` | Message object | New message received |
| `newNotification` | Notification | New notification |
| `newApplication` | Application | New application (for employers) |
| `applicationStatusChanged` | Status info | Application status updated |

---

## 📝 Standard Response Format

### Success Response:
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { }
}
```

### Error Response:
```json
{
  "success": false,
  "message": "Error message here"
}
```

---

## 🔐 User Types & Permissions

| Feature | Job Seeker | Employer |
|---------|-----------|----------|
| Browse Jobs | ✅ | ✅ |
| Apply for Jobs | ✅ | ❌ |
| Post Jobs | ❌ | ✅ |
| View Applicants | ❌ | ✅ |
| Save Jobs | ✅ | ❌ |
| Send Messages | ✅ | ✅ |
| AI Chatbot | ✅ | ✅ |
