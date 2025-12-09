import express from 'express';
import ExternalJob from '../models/ExternalJob.js';
import { authenticate } from '../middleware/auth.js';
import { aggregateAllJobs, getJobStats } from '../services/jobAggregator.js';

const router = express.Router();

// @route   GET /api/external-jobs
// @desc    Get all external jobs with filters
// @access  Private
router.get('/', authenticate, async (req, res) => {
    try {
        const {
            source,
            location,
            jobType,
            search,
            page = 1,
            limit = 20
        } = req.query;

        // Build query
        const query = { isActive: true };

        if (source && source !== 'all') {
            query.source = source;
        }

        if (location) {
            query.location = { $regex: location, $options: 'i' };
        }

        if (jobType && jobType !== 'all') {
            query.jobType = jobType;
        }

        if (search) {
            query.$text = { $search: search };
        }

        // Pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const [jobs, total] = await Promise.all([
            ExternalJob.find(query)
                .sort({ postedDate: -1 })
                .skip(skip)
                .limit(parseInt(limit))
                .lean(),
            ExternalJob.countDocuments(query)
        ]);

        res.json({
            success: true,
            jobs,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit))
            }
        });
    } catch (error) {
        console.error('Get External Jobs Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch external jobs'
        });
    }
});

// @route   GET /api/external-jobs/stats
// @desc    Get statistics about external jobs
// @access  Private
router.get('/stats', authenticate, async (req, res) => {
    try {
        const stats = await getJobStats();
        res.json({
            success: true,
            stats
        });
    } catch (error) {
        console.error('Get Stats Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch stats'
        });
    }
});

// @route   GET /api/external-jobs/:id
// @desc    Get single external job
// @access  Private
router.get('/:id', authenticate, async (req, res) => {
    try {
        const job = await ExternalJob.findById(req.params.id);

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
        console.error('Get External Job Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch job details'
        });
    }
});

// @route   POST /api/external-jobs/refresh
// @desc    Manually trigger job refresh (admin/employer only)
// @access  Private (Employer only)
router.post('/refresh', authenticate, async (req, res) => {
    try {
        // Only employers can trigger refresh
        if (req.user.userType !== 'employer') {
            return res.status(403).json({
                success: false,
                message: 'Only employers can trigger job refresh'
            });
        }

        // Run aggregation in background
        res.json({
            success: true,
            message: 'Job refresh started. This may take a few minutes.'
        });

        // Actually run the aggregation after sending response
        aggregateAllJobs().catch(err => {
            console.error('Background aggregation error:', err);
        });
    } catch (error) {
        console.error('Refresh Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to start job refresh'
        });
    }
});

// @route   GET /api/external-jobs/sources/list
// @desc    Get list of available sources
// @access  Private
router.get('/sources/list', authenticate, async (req, res) => {
    try {
        const sources = await ExternalJob.distinct('source', { isActive: true });
        res.json({
            success: true,
            sources: sources.sort()
        });
    } catch (error) {
        console.error('Get Sources Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch sources'
        });
    }
});

export default router;
