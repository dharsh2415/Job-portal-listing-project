import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import Profile from '../models/Profile.js';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Create uploads directory if it doesn't exist
const uploadsDir = './uploads';
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // For resume
  if (file.fieldname === 'resume') {
    const allowedTypes = /pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC, and DOCX files are allowed for resume'));
    }
  }
  // For company logo
  else if (file.fieldname === 'companyLogo') {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed for company logo'));
    }
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: fileFilter
});

// @route   GET /api/profile
// @desc    Get current user's profile
// @access  Private
router.get('/', authenticate, async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user.id }).populate('user', 'firstName lastName email phone');

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    res.status(200).json({
      success: true,
      profile
    });
  } catch (error) {
    console.error('Get Profile Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching profile'
    });
  }
});

// @route   POST /api/profile
// @desc    Create or update profile
// @access  Private
router.post('/', authenticate, upload.fields([
  { name: 'resume', maxCount: 1 },
  { name: 'companyLogo', maxCount: 1 }
]), async (req, res) => {
  try {
    const profileData = JSON.parse(req.body.profileData || '{}');
    profileData.user = req.user.id;

    // Set userType from the authenticated user
    profileData.userType = req.user.userType;

    // Handle file uploads
    if (req.files) {
      if (req.files.resume) {
        profileData.resume = {
          filename: req.files.resume[0].filename,
          path: req.files.resume[0].path,
          uploadedAt: Date.now()
        };
      }
      if (req.files.companyLogo) {
        profileData.companyLogo = {
          filename: req.files.companyLogo[0].filename,
          path: req.files.companyLogo[0].path,
          uploadedAt: Date.now()
        };
      }
    }

    // Check if profile exists
    let profile = await Profile.findOne({ user: req.user.id });

    if (profile) {
      // Delete old files if new ones are uploaded
      if (req.files?.resume && profile.resume?.path) {
        fs.unlink(profile.resume.path, (err) => {
          if (err) console.error('Error deleting old resume:', err);
        });
      }
      if (req.files?.companyLogo && profile.companyLogo?.path) {
        fs.unlink(profile.companyLogo.path, (err) => {
          if (err) console.error('Error deleting old logo:', err);
        });
      }

      // Update existing profile
      profile = await Profile.findOneAndUpdate(
        { user: req.user.id },
        { $set: profileData },
        { new: true, runValidators: true }
      ).populate('user', 'firstName lastName email phone');
    } else {
      // Create new profile
      profile = await Profile.create(profileData);
      profile = await Profile.findById(profile._id).populate('user', 'firstName lastName email phone');
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      profile
    });
  } catch (error) {
    console.error('Update Profile Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating profile',
      error: error.message
    });
  }
});

// @route   DELETE /api/profile/resume
// @desc    Delete resume
// @access  Private
router.delete('/resume', authenticate, async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.user.id });

    if (!profile || !profile.resume) {
      return res.status(404).json({
        success: false,
        message: 'Resume not found'
      });
    }

    // Delete file from filesystem
    fs.unlink(profile.resume.path, (err) => {
      if (err) console.error('Error deleting resume:', err);
    });

    // Remove resume from profile
    profile.resume = undefined;
    await profile.save();

    res.status(200).json({
      success: true,
      message: 'Resume deleted successfully'
    });
  } catch (error) {
    console.error('Delete Resume Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting resume'
    });
  }
});

// @route   GET /api/profile/:userId
// @desc    Get profile by user ID (public view)
// @access  Public
router.get('/:userId', async (req, res) => {
  try {
    const profile = await Profile.findOne({ user: req.params.userId })
      .populate('user', 'firstName lastName email phone');

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found'
      });
    }

    res.status(200).json({
      success: true,
      profile
    });
  } catch (error) {
    console.error('Get Profile Error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching profile'
    });
  }
});

export default router;