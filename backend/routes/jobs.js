const express = require('express');
const router = express.Router();
const Job = require('../models/Job');

// GET /jobs - List all active jobs (with optional filters)
router.get('/', async (req, res, next) => {
    try {
        const filter = { isActive: true };

        if (req.query.department) {
            filter.department = { $regex: req.query.department, $options: 'i' };
        }
        if (req.query.location) {
            filter.location = { $regex: req.query.location, $options: 'i' };
        }

        const jobs = await Job.find(filter).sort({ createdAt: -1 });
        res.json({ success: true, count: jobs.length, data: jobs });
    } catch (error) {
        next(error);
    }
});

// GET /jobs/:id - Get single job details
router.get('/:id', async (req, res, next) => {
    try {
        const job = await Job.findById(req.params.id);
        if (!job) {
            return res.status(404).json({ success: false, message: 'Job not found' });
        }
        res.json({ success: true, data: job });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
