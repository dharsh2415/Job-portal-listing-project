import { useState, useEffect } from 'react';
import { applicationsAPI } from '../utils/api';

export const useApplications = (autoFetch = true) => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (autoFetch) {
      fetchMyApplications();
    }
  }, [autoFetch]);

  const fetchMyApplications = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await applicationsAPI.getMyApplications();
      setApplications(response.data.applications || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch applications');
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchJobApplicants = async (jobId) => {
    setLoading(true);
    setError(null);
    try {
      const response = await applicationsAPI.getJobApplicants(jobId);
      setApplications(response.data.applications || []);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch applicants');
      setApplications([]);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const submitApplication = async (applicationData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await applicationsAPI.submit(applicationData);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit application');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateApplicationStatus = async (id, status) => {
    setLoading(true);
    setError(null);
    try {
      const response = await applicationsAPI.updateStatus(id, status);
      // Update local state
      setApplications(applications.map(app => 
        app._id === id ? { ...app, status } : app
      ));
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const withdrawApplication = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await applicationsAPI.withdraw(id);
      setApplications(applications.filter(app => app._id !== id));
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to withdraw application');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    applications,
    loading,
    error,
    fetchMyApplications,
    fetchJobApplicants,
    submitApplication,
    updateApplicationStatus,
    withdrawApplication,
    setApplications
  };
};
