const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
    jobId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: [true, 'Job ID is required'],
    },
    name: {
        type: String,
        required: [true, 'Candidate name is required'],
        trim: true,
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        lowercase: true,
        trim: true,
    },
    phone: {
        type: String,
        required: [true, 'Phone number is required'],
        trim: true,
    },
    resumeUrl: {
        type: String,
        required: [true, 'Resume is required'],
    },
    coverLetter: {
        type: String,
        default: '',
    },
    portfolioLinks: {
        linkedin: { type: String, default: '' },
        github: { type: String, default: '' },
    },
    status: {
        type: String,
        default: 'Applied',
        enum: [
            'Applied',
            'Shortlisted',
            'Interview Scheduled',
            'Interviewed',
            'Offer Sent',
            'Hired',
            'Rejected',
        ],
    },
    appliedAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Application', applicationSchema);
