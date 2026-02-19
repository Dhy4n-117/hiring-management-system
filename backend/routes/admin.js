const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const authMiddleware = require('../middleware/auth');
const { sendEmail } = require('../config/email');

// ─────────────────── AUTH ───────────────────
// POST /admin/login
router.post('/login', async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Please provide email and password' });
        }

        const admin = await Admin.findOne({ email });
        if (!admin) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const isMatch = await admin.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: admin._id, role: admin.role }, process.env.JWT_SECRET, {
            expiresIn: '24h',
        });

        res.json({
            success: true,
            token,
            admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role },
        });
    } catch (error) {
        next(error);
    }
});

// ─────────────────── JOB MANAGEMENT ───────────────────
// POST /admin/job/create
router.post('/job/create', authMiddleware, async (req, res, next) => {
    try {
        const job = await Job.create(req.body);
        res.status(201).json({ success: true, data: job });
    } catch (error) {
        next(error);
    }
});

// PUT /admin/job/update
router.put('/job/update', authMiddleware, async (req, res, next) => {
    try {
        const { jobId, ...updateData } = req.body;

        if (!jobId) {
            return res.status(400).json({ success: false, message: 'Job ID is required' });
        }

        const job = await Job.findByIdAndUpdate(jobId, updateData, {
            new: true,
            runValidators: true,
        });

        if (!job) {
            return res.status(404).json({ success: false, message: 'Job not found' });
        }

        res.json({ success: true, data: job });
    } catch (error) {
        next(error);
    }
});

// DELETE /admin/job/delete
router.delete('/job/delete', authMiddleware, async (req, res, next) => {
    try {
        const { jobId } = req.body;

        if (!jobId) {
            return res.status(400).json({ success: false, message: 'Job ID is required' });
        }

        const job = await Job.findByIdAndDelete(jobId);
        if (!job) {
            return res.status(404).json({ success: false, message: 'Job not found' });
        }

        res.json({ success: true, message: 'Job deleted successfully' });
    } catch (error) {
        next(error);
    }
});

// ─────────────────── APPLICATION MANAGEMENT ───────────────────
// GET /admin/applications
router.get('/applications', authMiddleware, async (req, res, next) => {
    try {
        const filter = {};

        if (req.query.jobId) {
            filter.jobId = req.query.jobId;
        }
        if (req.query.status) {
            filter.status = req.query.status;
        }

        const applications = await Application.find(filter)
            .populate('jobId', 'title department location')
            .sort({ appliedAt: -1 });

        res.json({ success: true, count: applications.length, data: applications });
    } catch (error) {
        next(error);
    }
});

// PUT /admin/application/status
router.put('/application/status', authMiddleware, async (req, res, next) => {
    try {
        const { applicationId, status } = req.body;

        if (!applicationId || !status) {
            return res.status(400).json({ success: false, message: 'Application ID and status are required' });
        }

        const application = await Application.findByIdAndUpdate(
            applicationId,
            { status },
            { new: true, runValidators: true }
        ).populate('jobId', 'title department');

        if (!application) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }

        res.json({ success: true, data: application });
    } catch (error) {
        next(error);
    }
});

// ─────────────────── INTERVIEW SCHEDULING ───────────────────
// POST /admin/interview/schedule
router.post('/interview/schedule', authMiddleware, async (req, res, next) => {
    try {
        const { applicationId, scheduledDate, meetingLink, notes } = req.body;

        if (!applicationId || !scheduledDate || !meetingLink) {
            return res.status(400).json({
                success: false,
                message: 'Application ID, scheduled date, and meeting link are required',
            });
        }

        // Verify application exists
        const application = await Application.findById(applicationId).populate('jobId', 'title');
        if (!application) {
            return res.status(404).json({ success: false, message: 'Application not found' });
        }

        const interview = await Interview.create({
            applicationId,
            scheduledDate,
            meetingLink,
            notes: notes || '',
        });

        // Update application status to "Interview Scheduled"
        application.status = 'Interview Scheduled';
        await application.save();

        // Send email notification
        const formattedDate = new Date(scheduledDate).toLocaleString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });

        const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #6c63ff;">Interview Scheduled!</h2>
        <p>Dear <strong>${application.name}</strong>,</p>
        <p>Your interview for the <strong>${application.jobId.title}</strong> position has been scheduled.</p>
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>📅 Date:</strong> ${formattedDate}</p>
          <p><strong>🔗 Meeting Link:</strong> <a href="${meetingLink}">${meetingLink}</a></p>
          ${notes ? `<p><strong>📝 Notes:</strong> ${notes}</p>` : ''}
        </div>
        <p>Please join the meeting on time. Good luck!</p>
        <hr style="border: 1px solid #eee;" />
        <p style="color: #888; font-size: 12px;">This is an automated message from the Hiring Management System.</p>
      </div>
    `;
        await sendEmail(application.email, `Interview Scheduled – ${application.jobId.title}`, emailHtml);

        res.status(201).json({ success: true, data: interview });
    } catch (error) {
        next(error);
    }
});

// GET /admin/interviews (bonus – useful for the admin dashboard)
router.get('/interviews', authMiddleware, async (req, res, next) => {
    try {
        const interviews = await Interview.find()
            .populate({
                path: 'applicationId',
                populate: { path: 'jobId', select: 'title department' },
            })
            .sort({ scheduledDate: -1 });

        res.json({ success: true, count: interviews.length, data: interviews });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
