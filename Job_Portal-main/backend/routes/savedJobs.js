import express from 'express';
import SavedJob from '../models/SavedJob.js';
import Job from '../models/Job.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/saved-jobs
// @desc    Get user's saved jobs
// @access  Private (Job Seeker only)
router.get('/', authenticate, async (req, res) => {
  try {
    if (req.user.userType !== 'jobseeker') {
      return res.status(403).json({
        success: false,
        message: 'Only job seekers can save jobs'
      });
    }

    const savedJobs = await SavedJob.find({ user: req.user._id })
      .populate({
        path: 'job',
        populate: {
          path: 'employer',
          select: 'firstName lastName email company'
        }
      })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      savedJobs
    });
  } catch (error) {
    console.error('Get Saved Jobs Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch saved jobs'
    });
  }
});

// @route   POST /api/saved-jobs
// @desc    Save a job
// @access  Private (Job Seeker only)
router.post('/', authenticate, async (req, res) => {
  try {
    if (req.user.userType !== 'jobseeker') {
      return res.status(403).json({
        success: false,
        message: 'Only job seekers can save jobs'
      });
    }

    const { jobId } = req.body;

    if (!jobId) {
      return res.status(400).json({
        success: false,
        message: 'Job ID is required'
      });
    }

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if already saved
    const existingSave = await SavedJob.findOne({
      user: req.user._id,
      job: jobId
    });

    if (existingSave) {
      return res.status(400).json({
        success: false,
        message: 'Job already saved'
      });
    }

    const savedJob = new SavedJob({
      user: req.user._id,
      job: jobId
    });

    await savedJob.save();

    res.status(201).json({
      success: true,
      message: 'Job saved successfully',
      savedJob
    });
  } catch (error) {
    console.error('Save Job Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save job'
    });
  }
});

// @route   DELETE /api/saved-jobs/:jobId
// @desc    Unsave a job
// @access  Private (Job Seeker only)
router.delete('/:jobId', authenticate, async (req, res) => {
  try {
    if (req.user.userType !== 'jobseeker') {
      return res.status(403).json({
        success: false,
        message: 'Only job seekers can unsave jobs'
      });
    }

    const savedJob = await SavedJob.findOneAndDelete({
      user: req.user._id,
      job: req.params.jobId
    });

    if (!savedJob) {
      return res.status(404).json({
        success: false,
        message: 'Saved job not found'
      });
    }

    res.json({
      success: true,
      message: 'Job unsaved successfully'
    });
  } catch (error) {
    console.error('Unsave Job Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to unsave job'
    });
  }
});

export default router;
