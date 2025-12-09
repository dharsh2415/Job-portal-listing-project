# Job Portal Backend API

Complete Node.js/Express backend for the Job Portal application with MongoDB database.

## 📁 Project Structure

```
backend/
├── models/
│   ├── User.js           # User model (jobseeker/employer)
│   ├── Job.js            # Job posting model
│   ├── Application.js    # Job application model
│   └── Profile.js        # User profile model
├── routes/
│   ├── auth.js           # Authentication routes (register/login)
│   ├── profile.js        # Profile management routes
│   ├── jobs.js           # Job CRUD operations
│   └── applications.js   # Application management
├── middleware/
│   └── auth.js           # JWT authentication middleware
├── uploads/              # File upload directory
├── .env                  # Environment variables
├── server.js             # Main server file
├── package.json          # Dependencies
└── API_DOCUMENTATION.md  # Complete API docs
```

## 🚀 Features

### Authentication & Authorization
- ✅ User registration with role selection (Job Seeker/Employer)
- ✅ JWT-based authentication
- ✅ Password hashing with bcrypt
- ✅ Protected routes with middleware
- ✅ Role-based access control

### Job Management (Employer)
- ✅ Create job postings
- ✅ View all posted jobs
- ✅ Update job details
- ✅ Delete job postings
- ✅ View applicants for each job

### Job Search & Application (Job Seeker)
- ✅ Browse all active jobs
- ✅ View job details
- ✅ Submit job applications
- ✅ Track application status
- ✅ Withdraw applications

### Application Management
- ✅ Prevent duplicate applications
- ✅ Status tracking (pending/accepted/rejected)
- ✅ Employer can accept/reject applications
- ✅ Job seeker can view all applications

## 📦 Dependencies

```json
{
  "express": "^4.21.2",
  "mongoose": "^8.0.0",
  "bcryptjs": "^2.4.3",
  "jsonwebtoken": "^9.0.2",
  "cors": "^2.8.5",
  "dotenv": "^16.3.1",
  "multer": "^2.0.2"
}
```

## 🔧 Installation

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env` file:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/job-project
   JWT_SECRET=your-super-secret-jwt-key-change-this
   NODE_ENV=development
   ```

4. **Start MongoDB:**
   ```bash
   # Make sure MongoDB is running
   mongod
   ```

5. **Start the server:**
   ```bash
   # Development mode (with auto-reload)
   npm run dev

   # Production mode
   npm start
   ```

## 🌐 API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Jobs (`/api/jobs`)
- `GET /api/jobs` - Get all active jobs
- `GET /api/jobs/:id` - Get job by ID
- `GET /api/jobs/my-jobs` - Get employer's jobs (Employer only)
- `POST /api/jobs` - Create job (Employer only)
- `PUT /api/jobs/:id` - Update job (Employer only)
- `DELETE /api/jobs/:id` - Delete job (Employer only)

### Applications (`/api/applications`)
- `POST /api/applications` - Submit application (Job Seeker only)
- `GET /api/applications/my-applications` - Get user's applications (Job Seeker only)
- `GET /api/applications/job/:jobId` - Get job applicants (Employer only)
- `GET /api/applications/:id` - Get application details
- `PATCH /api/applications/:id` - Update application status (Employer only)
- `DELETE /api/applications/:id` - Withdraw application (Job Seeker only)

### Profile (`/api/profile`)
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update user profile

## 🗄️ Database Models

### User Schema
```javascript
{
  firstName: String (required),
  lastName: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  phone: String (required),
  userType: String (enum: ['jobseeker', 'employer']),
  createdAt: Date
}
```

### Job Schema
```javascript
{
  title: String (required),
  company: String (required),
  location: String (required),
  jobType: String (enum: ['full-time', 'part-time', 'contract', 'internship']),
  salary: String (required),
  description: String (required),
  requirements: String (required),
  employer: ObjectId (ref: User),
  applicants: [ObjectId] (ref: Application),
  status: String (enum: ['active', 'closed']),
  createdAt: Date,
  updatedAt: Date
}
```

### Application Schema
```javascript
{
  job: ObjectId (ref: Job, required),
  applicant: ObjectId (ref: User, required),
  status: String (enum: ['pending', 'accepted', 'rejected']),
  coverLetter: String,
  resume: String,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔐 Authentication Flow

1. User registers with email, password, and role (jobseeker/employer)
2. Password is hashed using bcrypt
3. User logs in with email and password
4. Server validates credentials and returns JWT token
5. Client stores token in localStorage
6. Client includes token in Authorization header for protected routes
7. Server validates token using middleware before processing requests

## 🛡️ Security Features

- ✅ Password hashing with bcrypt (10 salt rounds)
- ✅ JWT token-based authentication
- ✅ Protected routes with authentication middleware
- ✅ Role-based access control
- ✅ Input validation
- ✅ Unique constraints on email and applications
- ✅ CORS enabled for frontend communication

## 🧪 Testing

### Using Thunder Client / Postman

1. **Register a Job Seeker:**
   ```
   POST http://localhost:5000/api/auth/register
   Body: {
     "firstName": "John",
     "lastName": "Doe",
     "email": "john@example.com",
     "password": "password123",
     "phone": "1234567890",
     "userType": "jobseeker"
   }
   ```

2. **Register an Employer:**
   ```
   POST http://localhost:5000/api/auth/register
   Body: {
     "firstName": "Jane",
     "lastName": "Smith",
     "email": "jane@company.com",
     "password": "password123",
     "phone": "0987654321",
     "userType": "employer"
   }
   ```

3. **Login:**
   ```
   POST http://localhost:5000/api/auth/login
   Body: {
     "email": "jane@company.com",
     "password": "password123"
   }
   ```
   Copy the returned token.

4. **Create a Job (as Employer):**
   ```
   POST http://localhost:5000/api/jobs
   Headers: Authorization: Bearer <employer_token>
   Body: {
     "title": "Software Engineer",
     "company": "Tech Corp",
     "location": "New York, NY",
     "jobType": "full-time",
     "salary": "80,000 - 120,000",
     "description": "We are looking for...",
     "requirements": "5+ years experience..."
   }
   ```

5. **Browse Jobs (as Job Seeker):**
   ```
   GET http://localhost:5000/api/jobs
   Headers: Authorization: Bearer <jobseeker_token>
   ```

6. **Apply for Job (as Job Seeker):**
   ```
   POST http://localhost:5000/api/applications
   Headers: Authorization: Bearer <jobseeker_token>
   Body: {
     "jobId": "<job_id_from_step_4>"
   }
   ```

7. **View Applicants (as Employer):**
   ```
   GET http://localhost:5000/api/applications/job/<job_id>
   Headers: Authorization: Bearer <employer_token>
   ```

8. **Accept Application (as Employer):**
   ```
   PATCH http://localhost:5000/api/applications/<application_id>
   Headers: Authorization: Bearer <employer_token>
   Body: {
     "status": "accepted"
   }
   ```

## 📝 Environment Variables

Create a `.env` file in the backend directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/job-project

# JWT Secret (Change this to a random string in production)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
```

## 🚨 Error Handling

All errors are handled consistently:

```json
{
  "success": false,
  "message": "Error description"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (no token or invalid token)
- `403` - Forbidden (wrong user type)
- `404` - Not Found
- `500` - Internal Server Error

## 📚 Additional Documentation

See `API_DOCUMENTATION.md` for complete API reference with request/response examples.

## 🔄 Integration with Frontend

The backend is configured to work with the React frontend running on `http://localhost:5174`:

- CORS is enabled
- API base URL: `http://localhost:5000/api`
- All routes match the frontend expectations
- JWT tokens are validated on protected routes

## 🎯 Next Steps

1. ✅ Backend API is complete and ready
2. ✅ All models created
3. ✅ All routes implemented
4. ✅ Authentication working
5. ✅ Role-based access control implemented

Ready to connect with your React frontend!
