const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://cdnjs.cloudflare.com"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://cdnjs.cloudflare.com"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'"],
            fontSrc: ["'self'", "https://cdnjs.cloudflare.com"],
            objectSrc: ["'none'"],
            mediaSrc: ["'self'"]
        }
    }
}));
app.use(cors());
app.use(express.json());
app.use(express.static('faceattndance'));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Database connection
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'attendance_system',
    ssl: process.env.DB_HOST && process.env.DB_HOST.includes('render.com') ? { rejectUnauthorized: false } : false,
    connectionTimeoutMillis: 30000,
    idleTimeoutMillis: 30000,
    max: 10
};

let db = new Pool(dbConfig);

async function initDatabase() {
    try {
        // Test connection with retry
        let retries = 3;
        while (retries > 0) {
            try {
                const client = await db.connect();
                console.log('Connected to PostgreSQL database');
                client.release();
                break;
            } catch (error) {
                retries--;
                if (retries === 0) throw error;
                console.log(`Connection failed, retrying... (${retries} attempts left)`);
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
        }
        
        // Create tables if they don't exist
        await createTables();
    } catch (error) {
        console.error('Database connection failed:', error);
        console.log('Server will continue without database connection');
    }
}

async function createTables() {
    const tables = [
        `CREATE TABLE IF NOT EXISTS students (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            email VARCHAR(255),
            parent_email VARCHAR(255),
            student_id VARCHAR(50) UNIQUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,
        
        `CREATE TABLE IF NOT EXISTS attendance (
            id SERIAL PRIMARY KEY,
            student_id INTEGER,
            student_name VARCHAR(255),
            status VARCHAR(20) NOT NULL CHECK (status IN ('Present', 'Absent', 'Late', 'Excused', 'On Leave')),
            date DATE NOT NULL,
            time TIME NOT NULL,
            location VARCHAR(255),
            mood VARCHAR(50),
            teacher_name VARCHAR(255),
            parent_email VARCHAR(255),
            subject VARCHAR(255),
            leave_type VARCHAR(100),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (student_id) REFERENCES students(id)
        )`,
        
        `CREATE TABLE IF NOT EXISTS email_logs (
            id SERIAL PRIMARY KEY,
            student_name VARCHAR(255),
            parent_email VARCHAR(255),
            subject VARCHAR(255),
            message TEXT,
            status VARCHAR(20) DEFAULT 'sent' CHECK (status IN ('sent', 'failed')),
            sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,
        
        `CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            username VARCHAR(255) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            role VARCHAR(20) NOT NULL CHECK (role IN ('teacher', 'hod', 'principal')),
            email VARCHAR(255),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`,
        
        `CREATE TABLE IF NOT EXISTS leave_applications (
            id SERIAL PRIMARY KEY,
            student_name VARCHAR(255) NOT NULL,
            from_date DATE NOT NULL,
            to_date DATE NOT NULL,
            leave_type VARCHAR(100) NOT NULL,
            reason TEXT NOT NULL,
            parent_email VARCHAR(255),
            status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
            applied_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            approved_date TIMESTAMP,
            rejected_date TIMESTAMP,
            approved_by VARCHAR(255)
        )`
    ];

    for (const table of tables) {
        await db.query(table);
    }
    
    // Insert sample students
    await insertSampleData();
}

async function insertSampleData() {
    const students = [
        ['John Doe', 'john.doe@school.com', 'rutujaghemud6@gmail.com', 'STU001'],
        ['Jane Smith', 'jane.smith@school.com', 'parent.jane@gmail.com', 'STU002'],
        ['Mike Johnson', 'mike.johnson@school.com', 'mike.parent@gmail.com', 'STU003'],
        ['Sarah Wilson', 'sarah.wilson@school.com', 'sarah.parent@gmail.com', 'STU004'],
        ['David Brown', 'david.brown@school.com', 'david.parent@gmail.com', 'STU005'],
        ['Lisa Davis', 'lisa.davis@school.com', 'lisa.parent@gmail.com', 'STU006']
    ];

    for (const student of students) {
        try {
            await db.query(
                'INSERT INTO students (name, email, parent_email, student_id) VALUES ($1, $2, $3, $4) ON CONFLICT (student_id) DO NOTHING',
                student
            );
        } catch (error) {
            // Student already exists, skip
        }
    }
}

// Email configuration
const emailTransporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER || 'your-email@gmail.com',
        pass: process.env.EMAIL_PASS || 'your-app-password'
    }
});

// Routes

// Get all students
app.get('/api/students', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM students ORDER BY name');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add new student
app.post('/api/students', async (req, res) => {
    try {
        const { name, email, parent_email, student_id } = req.body;
        const result = await db.query(
            'INSERT INTO students (name, email, parent_email, student_id) VALUES ($1, $2, $3, $4) RETURNING id',
            [name, email, parent_email, student_id]
        );
        res.json({ id: result.rows[0].id, message: 'Student added successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Mark attendance
app.post('/api/attendance', async (req, res) => {
    try {
        const { student_name, status, parent_email, subject, location, mood, teacher_name, leave_type } = req.body;
        const date = new Date().toISOString().split('T')[0];
        const time = new Date().toTimeString().split(' ')[0];

        // Insert attendance record
        const result = await db.query(
            'INSERT INTO attendance (student_name, status, subject, date, time, location, mood, teacher_name, parent_email, leave_type) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING id',
            [student_name, status, subject || 'General', date, time, location || 'Campus', mood || 'Neutral', teacher_name || 'Teacher', parent_email, leave_type]
        );

        // Send email if absent
        if (status === 'Absent' && parent_email) {
            await sendAbsenceEmail(student_name, parent_email, date);
        }

        res.json({ id: result.rows[0].id, message: 'Attendance marked successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get attendance records
app.get('/api/attendance', async (req, res) => {
    try {
        const { date, student_name } = req.query;
        let query = 'SELECT * FROM attendance WHERE 1=1';
        const params = [];
        let paramCount = 0;

        if (date) {
            paramCount++;
            query += ` AND date = $${paramCount}`;
            params.push(date);
        }
        if (student_name) {
            paramCount++;
            query += ` AND student_name ILIKE $${paramCount}`;
            params.push(`%${student_name}%`);
        }

        query += ' ORDER BY created_at DESC';
        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get attendance statistics
app.get('/api/stats', async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        
        const totalToday = await db.query(
            'SELECT COUNT(*) as count FROM attendance WHERE date = $1',
            [today]
        );
        
        const presentToday = await db.query(
            'SELECT COUNT(*) as count FROM attendance WHERE date = $1 AND status = $2',
            [today, 'Present']
        );
        
        const absentToday = await db.query(
            'SELECT COUNT(*) as count FROM attendance WHERE date = $1 AND status = $2',
            [today, 'Absent']
        );

        const emailsSent = await db.query(
            'SELECT COUNT(*) as count FROM email_logs WHERE DATE(sent_at) = $1',
            [today]
        );

        res.json({
            totalRecords: parseInt(totalToday.rows[0].count),
            presentCount: parseInt(presentToday.rows[0].count),
            absentCount: parseInt(absentToday.rows[0].count),
            emailsSent: parseInt(emailsSent.rows[0].count),
            attendanceRate: totalToday.rows[0].count > 0 ? Math.round((presentToday.rows[0].count / totalToday.rows[0].count) * 100) : 0
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Send test email
app.post('/api/test-email', async (req, res) => {
    try {
        const { email } = req.body;
        await sendTestEmail(email || 'rutujaghemud6@gmail.com');
        res.json({ message: 'Test email sent successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get email logs
app.get('/api/email-logs', async (req, res) => {
    try {
        const result = await db.query(
            'SELECT * FROM email_logs ORDER BY sent_at DESC LIMIT 50'
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Analytics endpoints
app.get('/api/analytics/weekly', async (req, res) => {
    try {
        const result = await db.query(`
            SELECT 
                DATE(date) as date,
                COUNT(*) as total,
                SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) as present,
                SUM(CASE WHEN status = 'Absent' THEN 1 ELSE 0 END) as absent
            FROM attendance 
            WHERE date >= CURRENT_DATE - INTERVAL '7 days'
            GROUP BY DATE(date)
            ORDER BY date
        `);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Subject-wise analytics
app.get('/api/analytics/subjects', async (req, res) => {
    try {
        const result = await db.query(`
            SELECT 
                subject,
                COUNT(*) as total,
                SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) as present,
                ROUND((SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END)::numeric / COUNT(*)) * 100, 2) as attendance_rate
            FROM attendance 
            WHERE date >= CURRENT_DATE - INTERVAL '30 days'
            GROUP BY subject
            ORDER BY attendance_rate DESC
        `);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Leave Management APIs
app.post('/api/leaves', async (req, res) => {
    try {
        const { student_name, from_date, to_date, leave_type, reason, parent_email } = req.body;
        
        const result = await db.query(
            'INSERT INTO leave_applications (student_name, from_date, to_date, leave_type, reason, parent_email) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id',
            [student_name, from_date, to_date, leave_type, reason, parent_email]
        );
        
        res.json({ id: result.rows[0].id, message: 'Leave application submitted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/leaves', async (req, res) => {
    try {
        const { status } = req.query;
        let query = 'SELECT * FROM leave_applications WHERE 1=1';
        const params = [];
        
        if (status) {
            query += ' AND status = $1';
            params.push(status);
        }
        
        query += ' ORDER BY applied_date DESC';
        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/leaves/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { status, approved_by } = req.body;
        
        const dateField = status === 'approved' ? 'approved_date' : 'rejected_date';
        
        await db.query(
            `UPDATE leave_applications SET status = $1, ${dateField} = NOW(), approved_by = $2 WHERE id = $3`,
            [status, approved_by || 'System', id]
        );
        
        // If approved, mark attendance as "On Leave"
        if (status === 'approved') {
            const leave = await db.query('SELECT * FROM leave_applications WHERE id = $1', [id]);
            if (leave.rows.length > 0) {
                await markLeaveAttendanceInDB(leave.rows[0]);
            }
        }
        
        res.json({ message: `Leave ${status} successfully` });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

async function markLeaveAttendanceInDB(leave) {
    const fromDate = new Date(leave.from_date);
    const toDate = new Date(leave.to_date);
    
    for (let d = new Date(fromDate); d <= toDate; d.setDate(d.getDate() + 1)) {
        const date = d.toISOString().split('T')[0];
        const time = '09:00:00';
        
        await db.query(
            'INSERT INTO attendance (student_name, status, date, time, leave_type, parent_email) VALUES ($1, $2, $3, $4, $5, $6)',
            [leave.student_name, 'On Leave', date, time, leave.leave_type, leave.parent_email]
        );
    }
}

// Email functions
async function sendAbsenceEmail(studentName, parentEmail, date) {
    try {
        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: parentEmail,
            subject: `Absence Notification - ${studentName}`,
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #667eea;">Attendance Notification</h2>
                    <p>Dear Parent,</p>
                    <p>This is to inform you that your child <strong>${studentName}</strong> was marked absent from class today (${date}).</p>
                    <p>If this is unexpected, please contact the school administration.</p>
                    <div style="background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0;">
                        <p><strong>Student:</strong> ${studentName}</p>
                        <p><strong>Date:</strong> ${date}</p>
                        <p><strong>Status:</strong> Absent</p>
                    </div>
                    <p>Best regards,<br>School Administration</p>
                </div>
            `
        };

        await emailTransporter.sendMail(mailOptions);
        
        // Log email
        await db.query(
            'INSERT INTO email_logs (student_name, parent_email, subject, message, status) VALUES ($1, $2, $3, $4, $5)',
            [studentName, parentEmail, mailOptions.subject, 'Absence notification sent', 'sent']
        );
        
        console.log(`Absence email sent to ${parentEmail} for ${studentName}`);
    } catch (error) {
        console.error('Email sending failed:', error);
        
        // Log failed email
        await db.query(
            'INSERT INTO email_logs (student_name, parent_email, subject, message, status) VALUES ($1, $2, $3, $4, $5)',
            [studentName, parentEmail, 'Absence Notification', error.message, 'failed']
        );
    }
}

async function sendTestEmail(email) {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Test Email - Attendance System',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #667eea;">Test Email</h2>
                <p>This is a test email from the Smart Attendance System.</p>
                <p>Email system is working correctly!</p>
                <p>Sent at: ${new Date().toLocaleString()}</p>
            </div>
        `
    };

    await emailTransporter.sendMail(mailOptions);
    
    // Log test email
    await db.query(
        'INSERT INTO email_logs (student_name, parent_email, subject, message, status) VALUES ($1, $2, $3, $4, $5)',
        ['Test User', email, mailOptions.subject, 'Test email sent', 'sent']
    );
}

// Serve frontend
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/faceattndance/index.html');
});

// Start server
initDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
});

module.exports = app;