# Job Portal - Routing Structure

## Overview
Complete frontend routing structure with role-based access control for Job Seekers and Employers.

## Public Routes
- `/` - Redirects to `/login`
- `/login` - Login page
- `/register` - Registration page (choose Job Seeker or Employer)

## Protected Routes (All Users)
- `/dashboard` - Main dashboard (different views for Job Seekers vs Employers)
- `/profile` - User profile (routes to JobSeekerProfile or EmployerProfile)
- `/jobs/:id` - View job details

## Job Seeker Routes
- `/jobs` - Browse all available jobs with search/filter
- `/my-applications` - View all job applications and their status

## Employer Routes
- `/post-job` - Create a new job posting
- `/my-jobs` - View all posted jobs
- `/jobs/:jobId/applicants` - View applicants for a specific job

## Components Created

### Pages (`src/pages/`)
1. **BrowseJobs.jsx** - Job listing with search and filters
2. **JobDetails.jsx** - Detailed job view with apply button
3. **PostJob.jsx** - Form to create new job postings
4. **MyApplications.jsx** - Job seeker's application tracker
5. **MyJobs.jsx** - Employer's posted jobs manager
6. **Applicants.jsx** - View and manage job applicants

### Components (`src/components/`)
1. **ProtectedRoute.jsx** - Route guard with role-based access
2. **Dashboard.jsx** - Updated with working navigation
3. **ProfileRouter.jsx** - Fixed redirect issue
4. **Login.jsx** - Existing
5. **Register.jsx** - Existing
6. **JobSeekerProfile.jsx** - Existing
7. **EmployerProfile.jsx** - Existing

## Navigation Flow

### Job Seeker Journey
1. Register/Login → Dashboard
2. Dashboard → Browse Jobs → Job Details → Apply
3. Dashboard → My Applications → Track status

### Employer Journey
1. Register/Login → Dashboard
2. Dashboard → Post Job → Create posting
3. Dashboard → My Jobs → View Applicants → Accept/Reject

## Features Implemented

### Authentication & Authorization
- ✅ Protected routes with token validation
- ✅ Role-based access control (Job Seeker vs Employer)
- ✅ Automatic redirect to login if not authenticated
- ✅ Redirect to dashboard if accessing wrong role route

### Job Seeker Features
- ✅ Browse jobs with search and filters (title, location, job type)
- ✅ View detailed job information
- ✅ Apply to jobs
- ✅ Track application status (pending/accepted/rejected)

### Employer Features
- ✅ Post new job listings
- ✅ View all posted jobs
- ✅ View applicants for each job
- ✅ Accept/reject applications
- ✅ Delete job postings

### UI/UX
- ✅ Modern gradient design (black/purple/indigo theme)
- ✅ Responsive layout
- ✅ Loading states
- ✅ Empty states with helpful messages
- ✅ Consistent navigation headers
- ✅ Status badges with color coding

## API Integration Points

All pages are configured to work with backend API at `http://localhost:5000/api`:

- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /jobs` - Fetch all jobs
- `GET /jobs/:id` - Fetch job details
- `POST /jobs` - Create job (employer only)
- `GET /jobs/my-jobs` - Fetch employer's jobs
- `DELETE /jobs/:id` - Delete job
- `POST /applications` - Submit application
- `GET /applications/my-applications` - Fetch user's applications
- `GET /applications/job/:jobId` - Fetch job applicants
- `PATCH /applications/:id` - Update application status

## Next Steps

To complete the full-stack application:

1. **Backend Setup** - Ensure all API endpoints are implemented
2. **Database** - MongoDB with User, Job, and Application models
3. **Testing** - Test all routes and user flows
4. **Deployment** - Deploy frontend and backend

## Usage

```bash
# Start development server
npm run dev

# Access the application
http://localhost:5174
```
