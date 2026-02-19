const express = require('express');
const router = express.Router();
const Application = require('../models/Application');
const Job = require('../models/Job');
const upload = require('../middleware/upload');
const { sendEmail } = require('../config/email');

// POST /applications/apply - Submit a new application
router.post('/apply', upload.single('resume'), async (req, res, next) => {
    try {
        const { jobId, name, email, phone, coverLetter, linkedin, github } = req.body;

        // Validate job exists
        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({ success: false, message: 'Job not found' });
        }

        if (!job.isActive) {
            return res.status(400).json({ success: false, message: 'This job is no longer accepting applications' });
        }

        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Resume file is required' });
        }

        const application = await Application.create({
            jobId,
            name,
            email,
            phone,
            resumeUrl: `/uploads/${req.file.filename}`,
            coverLetter: coverLetter || '',
            portfolioLinks: {
                linkedin: linkedin || '',
                github: github || '',
            },
            status: 'Applied',
        });

        // Send confirmation email
        const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #6c63ff;">Application Received!</h2>
        <p>Dear <strong>${name}</strong>,</p>
        <p>Thank you for applying for the <strong>${job.title}</strong> position in our <strong>${job.department}</strong> department.</p>
        <p>We have received your application and will review it shortly. You will be notified of any updates regarding your application status.</p>
        <hr style="border: 1px solid #eee;" />
        <p style="color: #888; font-size: 12px;">This is an automated message from the Hiring Management System.</p>
      </div>
    `;
        await sendEmail(email, `Application Received – ${job.title}`, emailHtml);

        res.status(201).json({
            success: true,
            message: 'Application submitted successfully',
            data: application,
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
