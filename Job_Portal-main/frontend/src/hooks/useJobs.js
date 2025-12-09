import { useState, useEffect } from 'react';
import { jobsAPI } from '../utils/api';

export const useJobs = (autoFetch = true) => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (autoFetch) {
      fetchJobs();
    }
  }, [autoFetch]);

  const fetchJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await jobsAPI.getAll();
      setJobs(response.data.jobs || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch jobs');
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await jobsAPI.getMyJobs();
      setJobs(response.data.jobs || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch your jobs');
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  const createJob = async (jobData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await jobsAPI.create(jobData);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create job');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateJob = async (id, jobData) => {
    setLoading(true);
    setError(null);
    try {
      const response = await jobsAPI.update(id, jobData);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update job');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteJob = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const response = await jobsAPI.delete(id);
      setJobs(jobs.filter(job => job._id !== id));
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete job');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    jobs,
    loading,
    error,
    fetchJobs,
    fetchMyJobs,
    createJob,
    updateJob,
    deleteJob,
    setJobs
  };
};
