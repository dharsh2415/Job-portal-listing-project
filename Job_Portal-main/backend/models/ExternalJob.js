import mongoose from 'mongoose';

const externalJobSchema = new mongoose.Schema({
    // Unique identifier from source for deduplication
    sourceId: {
        type: String,
        required: true,
        index: true
    },
    // Source platform
    source: {
        type: String,
        enum: ['indeed', 'linkedin', 'internshala', 'google', 'glassdoor'],
        required: true,
        index: true
    },
    // Job details
    title: {
        type: String,
        required: true,
        trim: true
    },
    company: {
        type: String,
        required: true,
        trim: true
    },
    companyLogo: {
        type: String,
        trim: true
    },
    location: {
        type: String,
        required: true,
        trim: true
    },
    jobType: {
        type: String,
        enum: ['full-time', 'part-time', 'contract', 'internship', 'remote', 'unknown'],
        default: 'unknown'
    },
    salary: {
        type: String,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    requirements: {
        type: String,
        trim: true
    },
    // External application URL
    applyUrl: {
        type: String,
        required: true
    },
    // Timestamps
    postedDate: {
        type: Date
    },
    fetchedAt: {
        type: Date,
        default: Date.now
    },
    expiresAt: {
        type: Date
    },
    // Additional metadata
    isActive: {
        type: Boolean,
        default: true
    },
    category: {
        type: String,
        trim: true
    }
}, {
    timestamps: true
});

// Compound unique index to prevent duplicates from same source
externalJobSchema.index({ sourceId: 1, source: 1 }, { unique: true });

// Text index for search
externalJobSchema.index({ title: 'text', company: 'text', description: 'text' });

const ExternalJob = mongoose.model('ExternalJob', externalJobSchema);

export default ExternalJob;
