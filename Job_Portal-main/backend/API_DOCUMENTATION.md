# Job Portal API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most endpoints require authentication. Include the JWT token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## Authentication Routes (`/api/auth`)

### 1. Register User
**POST** `/api/auth/register`

**Body:**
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
  "message": "User registered successfully",
  "token": "jwt_token_here",
  "user": {
    "_id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "userType": "jobseeker"
  }
}
```

### 2. Login User
**POST** `/api/auth/login`

**Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "jwt_token_here",
  "user": {
    "_id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "userType": "jobseeker"
  }
}
```

---

## Job Routes (`/api/jobs`)

### 1. Get All Jobs
**GET** `/api/jobs`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "jobs": [
    {
      "_id": "job_id",
      "title": "Software Engineer",
      "company": "Tech Corp",
      "location": "New York, NY",
      "jobType": "full-time",
      "salary": "80,000 - 120,000",
      "description": "Job description...",
      "requirements": "Requirements...",
      "employer": {
        "_id": "employer_id",
        "firstName": "Jane",
        "lastName": "Smith"
      },
      "applicants": [],
      "status": "active",
      "createdAt": "2025-01-01T00:00:00.000Z"
    }
  ]
}
```

### 2. Get Job by ID
**GET** `/api/jobs/:id`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "job": {
    "_id": "job_id",
    "title": "Software Engineer",
    "company": "Tech Corp",
    "location": "New York, NY",
    "jobType": "full-time",
    "salary": "80,000 - 120,000",
    "description": "Job description...",
    "requirements": "Requirements...",
    "employer": {
      "_id": "employer_id",
      "firstName": "Jane",
      "lastName": "Smith"
    },
    "applicants": [],
    "createdAt": "2025-01-01T00:00:00.000Z"
  }
}
```

### 3. Get My Posted Jobs (Employer Only)
**GET** `/api/jobs/my-jobs`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "jobs": [...]
}
```

### 4. Create Job (Employer Only)
**POST** `/api/jobs`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "title": "Software Engineer",
  "company": "Tech Corp",
  "location": "New York, NY",
  "jobType": "full-time",
  "salary": "80,000 - 120,000",
  "description": "We are looking for...",
  "requirements": "5+ years experience..."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Job posted successfully",
  "job": {...}
}
```

### 5. Update Job (Employer Only)
**PUT** `/api/jobs/:id`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "title": "Senior Software Engineer",
  "salary": "100,000 - 150,000",
  "status": "active"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Job updated successfully",
  "job": {...}
}
```

### 6. Delete Job (Employer Only)
**DELETE** `/api/jobs/:id`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "message": "Job deleted successfully"
}
```

---

## Application Routes (`/api/applications`)

### 1. Submit Application (Job Seeker Only)
**POST** `/api/applications`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "jobId": "job_id_here",
  "coverLetter": "I am interested in...",
  "resume": "resume_url_or_path"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Application submitted successfully",
  "application": {
    "_id": "application_id",
    "job": "job_id",
    "applicant": "user_id",
    "status": "pending",
    "coverLetter": "...",
    "createdAt": "2025-01-01T00:00:00.000Z"
  }
}
```

### 2. Get My Applications (Job Seeker Only)
**GET** `/api/applications/my-applications`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "applications": [
    {
      "_id": "application_id",
      "job": {
        "_id": "job_id",
        "title": "Software Engineer",
        "company": "Tech Corp",
        "location": "New York, NY",
        "jobType": "full-time",
        "salary": "80,000 - 120,000"
      },
      "status": "pending",
      "createdAt": "2025-01-01T00:00:00.000Z"
    }
  ]
}
```

### 3. Get Job Applicants (Employer Only)
**GET** `/api/applications/job/:jobId`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "job": {...},
  "applications": [
    {
      "_id": "application_id",
      "applicant": {
        "_id": "user_id",
        "firstName": "John",
        "lastName": "Doe",
        "email": "john@example.com",
        "phone": "1234567890"
      },
      "status": "pending",
      "coverLetter": "...",
      "createdAt": "2025-01-01T00:00:00.000Z"
    }
  ]
}
```

### 4. Get Application Details
**GET** `/api/applications/:id`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "application": {...}
}
```

### 5. Update Application Status (Employer Only)
**PATCH** `/api/applications/:id`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "status": "accepted" // or "rejected" or "pending"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Application accepted successfully",
  "application": {...}
}
```

### 6. Withdraw Application (Job Seeker Only)
**DELETE** `/api/applications/:id`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "message": "Application withdrawn successfully"
}
```

---

## Profile Routes (`/api/profile`)

### 1. Get User Profile
**GET** `/api/profile`

**Headers:** `Authorization: Bearer <token>`

### 2. Update User Profile
**PUT** `/api/profile`

**Headers:** `Authorization: Bearer <token>`

---

## Error Responses

All endpoints may return error responses in the following format:

```json
{
  "success": false,
  "message": "Error message here"
}
```

### Common HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

---

## Data Models

### User Model
```javascript
{
  firstName: String,
  lastName: String,
  email: String (unique),
  password: String (hashed),
  phone: String,
  userType: String (enum: ['jobseeker', 'employer']),
  createdAt: Date
}
```

### Job Model
```javascript
{
  title: String,
  company: String,
  location: String,
  jobType: String (enum: ['full-time', 'part-time', 'contract', 'internship']),
  salary: String,
  description: String,
  requirements: String,
  employer: ObjectId (ref: User),
  applicants: [ObjectId] (ref: Application),
  status: String (enum: ['active', 'closed']),
  createdAt: Date,
  updatedAt: Date
}
```

### Application Model
```javascript
{
  job: ObjectId (ref: Job),
  applicant: ObjectId (ref: User),
  status: String (enum: ['pending', 'accepted', 'rejected']),
  coverLetter: String,
  resume: String,
  createdAt: Date,
  updatedAt: Date
}
```

---

## Setup Instructions

1. **Install Dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Configure Environment Variables:**
   Create a `.env` file in the backend directory:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/job-project
   JWT_SECRET=your-secret-key-change-in-production
   NODE_ENV=development
   ```

3. **Start MongoDB:**
   ```bash
   mongod
   ```

4. **Start Server:**
   ```bash
   npm run dev  # Development with nodemon
   # or
   npm start    # Production
   ```

5. **Test API:**
   Server will run on `http://localhost:5000`

---

## Testing with Postman/Thunder Client

1. Register a user (jobseeker and employer)
2. Login to get JWT token
3. Use token in Authorization header for protected routes
4. Test job creation (employer)
5. Test job browsing (jobseeker)
6. Test application submission (jobseeker)
7. Test applicant viewing (employer)
8. Test application status update (employer)
