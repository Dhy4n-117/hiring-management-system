require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('./models/Admin');
const Job = require('./models/Job');

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connected to MongoDB');

        // Clear existing data
        await Admin.deleteMany({});
        await Job.deleteMany({});
        console.log('🗑️  Cleared existing admins and jobs');

        // Create default admin
        const admin = await Admin.create({
            name: 'HR Admin',
            email: 'admin@hire.com',
            password: 'admin123',
            role: 'admin',
        });
        console.log(`👤 Admin created: ${admin.email} / admin123`);

        // Create sample jobs
        const jobs = await Job.insertMany([
            {
                title: 'Frontend Developer',
                department: 'Engineering',
                location: 'Bangalore, India',
                description:
                    'We are looking for a skilled Frontend Developer to join our engineering team. You will be responsible for building user interfaces using modern JavaScript frameworks, ensuring responsive design, and collaborating closely with backend engineers and designers.',
                requirements:
                    'Proficiency in React.js or Vue.js, HTML5, CSS3, JavaScript ES6+. Experience with REST APIs and Git. Strong problem-solving skills.',
                employmentType: 'Full-time',
                isActive: true,
            },
            {
                title: 'Backend Engineer',
                department: 'Engineering',
                location: 'Remote',
                description:
                    'Join our backend team to design and build scalable server-side applications. You will work with Node.js and databases to power our platform, develop RESTful APIs, and ensure high performance and reliability.',
                requirements:
                    'Strong experience with Node.js, Express.js, MongoDB or PostgreSQL. Knowledge of authentication, caching, and microservices architecture.',
                employmentType: 'Full-time',
                isActive: true,
            },
            {
                title: 'UI/UX Design Intern',
                department: 'Design',
                location: 'Mumbai, India',
                description:
                    'We are offering a 6-month design internship for creative individuals passionate about user experience. You will work on wireframes, prototypes, and visual designs for our web and mobile products.',
                requirements:
                    'Pursuing or completed a degree in Design, HCI, or related field. Proficiency in Figma or Adobe XD. Portfolio showcasing design projects.',
                employmentType: 'Internship',
                isActive: true,
            },
            {
                title: 'Product Manager',
                department: 'Product',
                location: 'Hyderabad, India',
                description:
                    'We are looking for an experienced Product Manager to lead the development of new features. You will work cross-functionally with engineering, design, and marketing teams to define product strategy and roadmaps.',
                requirements:
                    '3+ years in product management. Experience with Agile methodologies, user research, and data-driven decision-making. Strong communication skills.',
                employmentType: 'Full-time',
                isActive: true,
            },
            {
                title: 'DevOps Engineer',
                department: 'Engineering',
                location: 'Remote',
                description:
                    'Manage and improve our CI/CD pipelines, cloud infrastructure, and deployment processes. Ensure system reliability, scalability, and security across all environments.',
                requirements:
                    'Experience with AWS/GCP/Azure, Docker, Kubernetes, Terraform. Knowledge of Linux, networking, and monitoring tools like Prometheus/Grafana.',
                employmentType: 'Contract',
                isActive: true,
            },
            {
                title: 'Marketing Coordinator',
                department: 'Marketing',
                location: 'Delhi, India',
                description:
                    'Support the marketing team in executing campaigns, managing social media channels, and analyzing marketing metrics. Coordinate with external vendors and creative agencies.',
                requirements:
                    "Bachelor's degree in Marketing or Communications. 1-2 years of experience. Familiarity with Google Analytics, social media platforms, and email marketing tools.",
                employmentType: 'Full-time',
                isActive: true,
            },
        ]);

        console.log(`💼 ${jobs.length} sample jobs created`);
        console.log('\n✅ Seed completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Seed error:', error.message);
        process.exit(1);
    }
};

seedData();
