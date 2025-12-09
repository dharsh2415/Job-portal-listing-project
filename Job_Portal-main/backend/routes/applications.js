import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import Application from '../models/Application.js';
import Job from '../models/Job.js';
import { authenticate } from '../middleware/auth.js';
import { notifyNewApplication, notifyApplicationStatus } from '../utils/notificationHelper.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Configure multer for resume uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../uploads/resumes'));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'resume-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Accept only PDF, DOC, DOCX files
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only PDF, DOC, and DOCX files are allowed.'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: fileFilter
});

// @route   POST /api/applications
// @desc    Submit a job application with resume
// @access  Private (Job Seeker only)
router.post('/', authenticate, upload.single('resume'), async (req, res) => {
  try {
    if (req.user.userType !== 'jobseeker') {
      return res.status(403).json({
        success: false,
        message: 'Only job seekers can apply for jobs'
      });
    }

    const { jobId, coverLetter } = req.body;

    if (!jobId) {
      return res.status(400).json({
        success: false,
        message: 'Job ID is required'
      });
    }

    // Check if resume was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Resume is required. Please upload your resume (PDF, DOC, or DOCX).'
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

    // Check if already applied
    const existingApplication = await Application.findOne({
      job: jobId,
      applicant: req.user._id
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job'
      });
    }

    // Create application with resume path
    const resumePath = `/uploads/resumes/${req.file.filename}`;

    const application = new Application({
      job: jobId,
      applicant: req.user._id,
      coverLetter,
      resume: resumePath
    });

    await application.save();

    // Add application to job's applicants array
    job.applicants.push(application._id);
    await job.save();

    // Populate application for real-time event
    await application.populate('applicant', 'firstName lastName email phone');
    await application.populate('job', 'title company');

    // Emit real-time event and create notification
    const io = req.app.get('io');
    await notifyNewApplication(io, application, job.employer, job.title);

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      application
    });
  } catch (error) {
    console.error('Submit Application Error:', error);

    // Handle multer errors
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 5MB.'
      });
    }

    res.status(500).json({
      success: false,
      message: error.message || 'Failed to submit application'
    });
  }
});

// @route   GET /api/applications/my-applications
// @desc    Get job seeker's applications
// @access  Private (Job Seeker only)
router.get('/my-applications', authenticate, async (req, res) => {
  try {
    if (req.user.userType !== 'jobseeker') {
      return res.status(403).json({
        success: false,
        message: 'Only job seekers can access this route'
      });
    }

    const applications = await Application.find({ applicant: req.user._id })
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
      applications
    });
  } catch (error) {
    console.error('Get My Applications Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch applications'
    });
  }
});

// @route   GET /api/applications/job/:jobId
// @desc    Get all applications for a specific job
// @access  Private (Employer only - own jobs)
router.get('/job/:jobId', authenticate, async (req, res) => {
  try {
    if (req.user.userType !== 'employer') {
      return res.status(403).json({
        success: false,
        message: 'Only employers can access this route'
      });
    }

    // Check if job exists and belongs to the employer
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only view applicants for your own jobs'
      });
    }

    const applications = await Application.find({ job: req.params.jobId })
      .populate('applicant', 'firstName lastName email phone')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      job,
      applications
    });
  } catch (error) {
    console.error('Get Job Applications Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch applications'
    });
  }
});

// @route   GET /api/applications/:id
// @desc    Get single application details
// @access  Private
router.get('/:id', authenticate, async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('job')
      .populate('applicant', 'firstName lastName email phone');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Check authorization
    const isApplicant = application.applicant._id.toString() === req.user._id.toString();
    const isEmployer = req.user.userType === 'employer' &&
      application.job.employer.toString() === req.user._id.toString();

    if (!isApplicant && !isEmployer) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this application'
      });
    }

    res.json({
      success: true,
      application
    });
  } catch (error) {
    console.error('Get Application Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch application'
    });
  }
});

// @route   PATCH /api/applications/:id
// @desc    Update application status (accept/reject)
// @access  Private (Employer only)
router.patch('/:id', authenticate, async (req, res) => {
  try {
    if (req.user.userType !== 'employer') {
      return res.status(403).json({
        success: false,
        message: 'Only employers can update application status'
      });
    }

    const { status } = req.body;

    if (!status || !['pending', 'accepted', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Valid status is required (pending, accepted, rejected)'
      });
    }

    const application = await Application.findById(req.params.id).populate('job');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Check if employer owns the job
    if (application.job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only update applications for your own jobs'
      });
    }

    application.status = status;
    await application.save();

    // Populate for real-time event
    await application.populate('job', 'title company');

    // Emit real-time event and create notification
    const io = req.app.get('io');
    await notifyApplicationStatus(
      io,
      application.applicant,
      status,
      application.job.title,
      application.job.company
    );

    res.json({
      success: true,
      message: `Application ${status} successfully`,
      application
    });
  } catch (error) {
    console.error('Update Application Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update application'
    });
  }
});

// @route   DELETE /api/applications/:id
// @desc    Delete/withdraw an application
// @access  Private (Job Seeker only - own applications)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    if (req.user.userType !== 'jobseeker') {
      return res.status(403).json({
        success: false,
        message: 'Only job seekers can withdraw applications'
      });
    }

    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }

    // Check if user owns this application
    if (application.applicant.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only withdraw your own applications'
      });
    }

    // Remove application from job's applicants array
    await Job.findByIdAndUpdate(application.job, {
      $pull: { applicants: application._id }
    });

    await Application.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Application withdrawn successfully'
    });
  } catch (error) {
    console.error('Delete Application Error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to withdraw application'
    });
  }
});

export default router;
