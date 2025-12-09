import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = express.Router();

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId }, 
    process.env.JWT_SECRET || 'your-secret-key-change-in-production', 
    { expiresIn: '7d' }
  );
};

// @route   POST /api/auth/register
// @desc    Register new user
// @access  Public
router.post('/register', async (req, res) => {
	// Basic input normalization & validation before attempting to save
	const { firstName = '', lastName = '', email = '', password = '' } = req.body;
	const errors = {};

	if (!firstName.trim()) errors.firstName = 'First name is required';
	if (!lastName.trim()) errors.lastName = 'Last name is required';
	if (lastName && lastName.trim().length < 1) errors.lastName = 'Last name must be at least 1 character';
	if (!email || !/^\S+@\S+\.\S+$/.test(email)) errors.email = 'Valid email is required';
	if (!password || password.length < 6) errors.password = 'Password must be at least 6 characters';

	if (Object.keys(errors).length) {
		return res.status(400).json({ errors });
	}

	try {
		// Create new user
		const user = await User.create({
			firstName: firstName.trim(),
			lastName: lastName.trim(),
			email: email.toLowerCase().trim(),
			password,
			phone,
			userType
		});

		// Generate token
		const token = generateToken(user._id);

		res.status(201).json({
			success: true,
			message: 'Registration successful',
			token,
			user: {
				id: user._id,
				firstName: user.firstName,
				lastName: user.lastName,
				email: user.email,
				phone: user.phone,
				userType: user.userType
			}
		});
	} catch (err) {
		// Handle mongoose validation errors with field-level messages
		if (err && err.name === 'ValidationError' && err.errors) {
			const fieldErrors = {};
			Object.keys(err.errors).forEach((k) => {
				fieldErrors[k] = err.errors[k].message;
			});
			return res.status(400).json({ errors: fieldErrors });
		}

		// Handle duplicate email (unique index) if thrown by DB
		if (err && err.code === 11000) {
			return res.status(400).json({ errors: { email: 'Email already registered' } });
		}

		// Fallback
		console.error('Register Error:', err);
		return res.status(500).json({ message: 'Server error' });
	}
});

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide email and password' 
      });
    }

    // Find user (include password for comparison)
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid email or password' 
      });
    }

    // Check password
    const isPasswordCorrect = await user.comparePassword(password);
    if (!isPasswordCorrect) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid email or password' 
      });
    }

    // Generate token
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        userType: user.userType
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during login' 
    });
  }
});

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'No token provided' 
      });
    }

    const decoded = jwt.verify(
      token, 
      process.env.JWT_SECRET || 'your-secret-key-change-in-production'
    );
    
    const user = await User.findById(decoded.id);
    
    if (!user) {
      return res.status(404).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        userType: user.userType
      }
    });
  } catch (error) {
    console.error('Auth Error:', error);
    res.status(401).json({ 
      success: false, 
      message: 'Invalid or expired token' 
    });
  }
});

export default router;