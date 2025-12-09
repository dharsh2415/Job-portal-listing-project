import express from 'express';
import Job from '../models/Job.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/jobs
// @desc    Get all active jobs
// @access  Private
router.get('/', authenticate, async (req, res) => {
  try {
    const jobs = await Job.find({ status: 'active' })
      .populate('employer', 'firstName lastName email company')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      jobs
    });
  } catch (error) {
    console.error('Get Jobs Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch jobs'
    });
  }
});

// @route   GET /api/jobs/my-jobs
// @desc    Get employer's posted jobs
// @access  Private (Employer only)
router.get('/my-jobs', authenticate, async (req, res) => {
  try {
    if (req.user.userType !== 'employer') {
      return res.status(403).json({
        success: false,
        message: 'Only employers can access this route'
      });
    }

    const jobs = await Job.find({ employer: req.user._id })
      .populate('applicants')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      jobs
    });
  } catch (error) {
    console.error('Get My Jobs Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch your jobs'
    });
  }
});

// @route   GET /api/jobs/:id
// @desc    Get single job by ID
// @access  Private
router.get('/:id', authenticate, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('employer', 'firstName lastName email company')
      .populate({
        path: 'applicants',
        populate: {
          path: 'applicant',
          select: 'firstName lastName email phone'
        }
      });

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    res.json({
      success: true,
      job
    });
  } catch (error) {
    console.error('Get Job Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch job details'
    });
  }
});

// @route   POST /api/jobs
// @desc    Create a new job posting
// @access  Private (Employer only)
router.post('/', authenticate, async (req, res) => {
  try {
    if (req.user.userType !== 'employer') {
      return res.status(403).json({
        success: false,
        message: 'Only employers can post jobs'
      });
    }

    const { title, company, location, jobType, salary, description, requirements } = req.body;

    // Validation
    if (!title || !company || !location || !jobType || !salary || !description || !requirements) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields'
      });
    }

    const job = new Job({
      title,
      company,
      location,
      jobType,
      salary,
      description,
      requirements,
      employer: req.user._id
    });

    await job.save();

    // Emit real-time event for new job
    const io = req.app.get('io');
    io.emit('newJob', job);

    res.status(201).json({
      success: true,
      message: 'Job posted successfully',
      job
    });
  } catch (error) {
    console.error('Create Job Error:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to create job posting'
    });
  }
});

// @route   PUT /api/jobs/:id
// @desc    Update a job posting
// @access  Private (Employer only - own jobs)
router.put('/:id', authenticate, async (req, res) => {
  try {
    if (req.user.userType !== 'employer') {
      return res.status(403).json({
        success: false,
        message: 'Only employers can update jobs'
      });
    }

    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if user owns this job
    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own job postings'
      });
    }

    const { title, company, location, jobType, salary, description, requirements, status } = req.body;

    // Update fields
    if (title) job.title = title;
    if (company) job.company = company;
    if (location) job.location = location;
    if (jobType) job.jobType = jobType;
    if (salary) job.salary = salary;
    if (description) job.description = description;
    if (requirements) job.requirements = requirements;
    if (status) job.status = status;

    await job.save();

    // Emit real-time event for job update
    const io = req.app.get('io');
    io.emit('jobUpdated', job);
    io.to(`job_${job._id}`).emit('jobUpdated', job);

    res.json({
      success: true,
      message: 'Job updated successfully',
      job
    });
  } catch (error) {
    console.error('Update Job Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update job'
    });
  }
});

// @route   DELETE /api/jobs/:id
// @desc    Delete a job posting
// @access  Private (Employer only - own jobs)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    if (req.user.userType !== 'employer') {
      return res.status(403).json({
        success: false,
        message: 'Only employers can delete jobs'
      });
    }

    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if user owns this job
    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own job postings'
      });
    }

    await Job.findByIdAndDelete(req.params.id);

    // Emit real-time event for job deletion
    const io = req.app.get('io');
    io.emit('jobDeleted', req.params.id);
    io.to(`job_${req.params.id}`).emit('jobDeleted', req.params.id);

    res.json({
      success: true,
      message: 'Job deleted successfully'
    });
  } catch (error) {
    console.error('Delete Job Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete job'
    });
  }
});

export default router;
