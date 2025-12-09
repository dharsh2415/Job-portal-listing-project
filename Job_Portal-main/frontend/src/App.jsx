import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Register from './components/Register';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import ProfileRouter from './components/ProfileRouter';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import BrowseJobs from './pages/BrowseJobs';
import PostJob from './pages/PostJob';
import MyApplications from './pages/MyApplications';
import MyJobs from './pages/MyJobs';
import JobDetails from './pages/JobDetails';
import Applicants from './pages/Applicants';
import SavedJobs from './pages/SavedJobs';
import ExternalJobs from './pages/ExternalJobs';
import NotFound from './pages/NotFound';
import Chatbot from './components/Chatbot';

function App() {
  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Routes - All Users */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfileRouter />
            </ProtectedRoute>
          }
        />
        <Route
          path="/jobs/:id"
          element={
            <ProtectedRoute>
              <JobDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/external-jobs"
          element={
            <ProtectedRoute>
              <ExternalJobs />
            </ProtectedRoute>
          }
        />

        {/* Job Seeker Routes */}
        <Route
          path="/jobs"
          element={
            <ProtectedRoute requiredUserType="jobseeker">
              <BrowseJobs />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-applications"
          element={
            <ProtectedRoute requiredUserType="jobseeker">
              <MyApplications />
            </ProtectedRoute>
          }
        />
        <Route
          path="/saved-jobs"
          element={
            <ProtectedRoute requiredUserType="jobseeker">
              <SavedJobs />
            </ProtectedRoute>
          }
        />


        {/* Employer Routes */}
        <Route
          path="/post-job"
          element={
            <ProtectedRoute requiredUserType="employer">
              <PostJob />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-jobs"
          element={
            <ProtectedRoute requiredUserType="employer">
              <MyJobs />
            </ProtectedRoute>
          }
        />
        <Route
          path="/jobs/:jobId/applicants"
          element={
            <ProtectedRoute requiredUserType="employer">
              <Applicants />
            </ProtectedRoute>
          }
        />

        {/* Catch-all Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>

      {/* AI Chatbot - Available on all pages */}
      <Chatbot />
    </Router>
  );
}

export default App;