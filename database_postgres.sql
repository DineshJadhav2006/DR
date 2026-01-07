-- Create database (run this separately in PostgreSQL)
-- CREATE DATABASE dj_fi1l;

-- Connect to the database
\c dj_fi1l;

-- Students table
CREATE TABLE IF NOT EXISTS students (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    parent_email VARCHAR(255),
    student_id VARCHAR(50) UNIQUE,
    phone VARCHAR(20),
    class VARCHAR(50),
    section VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Attendance table
CREATE TABLE IF NOT EXISTS attendance (
    id SERIAL PRIMARY KEY,
    student_id INTEGER,
    student_name VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('Present', 'Absent', 'Late', 'Excused', 'On Leave')),
    subject VARCHAR(255),
    date DATE NOT NULL,
    time TIME NOT NULL,
    location VARCHAR(255) DEFAULT 'Campus',
    mood VARCHAR(50) DEFAULT 'Neutral',
    teacher_name VARCHAR(255),
    parent_email VARCHAR(255),
    leave_type VARCHAR(100),
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE SET NULL
);

-- Email logs table
CREATE TABLE IF NOT EXISTS email_logs (
    id SERIAL PRIMARY KEY,
    student_name VARCHAR(255),
    parent_email VARCHAR(255) NOT NULL,
    subject VARCHAR(255),
    message TEXT,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('sent', 'failed', 'pending')),
    error_message TEXT,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('teacher', 'hod', 'principal', 'admin')),
    email VARCHAR(255),
    full_name VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Leave applications table
CREATE TABLE IF NOT EXISTS leave_applications (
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
);

-- Settings table
CREATE TABLE IF NOT EXISTS settings (
    id SERIAL PRIMARY KEY,
    setting_key VARCHAR(255) UNIQUE NOT NULL,
    setting_value TEXT,
    description TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample students
INSERT INTO students (name, email, parent_email, student_id, class, section) VALUES
('John Doe', 'john.doe@school.com', 'rutujaghemud6@gmail.com', 'STU001', '10th', 'A'),
('Jane Smith', 'jane.smith@school.com', 'parent.jane@gmail.com', 'STU002', '10th', 'A'),
('Mike Johnson', 'mike.johnson@school.com', 'mike.parent@gmail.com', 'STU003', '10th', 'B'),
('Sarah Wilson', 'sarah.wilson@school.com', 'sarah.parent@gmail.com', 'STU004', '10th', 'B'),
('David Brown', 'david.brown@school.com', 'david.parent@gmail.com', 'STU005', '9th', 'A'),
('Lisa Davis', 'lisa.davis@school.com', 'lisa.parent@gmail.com', 'STU006', '9th', 'A')
ON CONFLICT (student_id) DO NOTHING;

-- Insert default settings
INSERT INTO settings (setting_key, setting_value, description) VALUES
('email_notifications', 'true', 'Enable/disable email notifications'),
('school_name', 'Smart School', 'Name of the school'),
('academic_year', '2024-25', 'Current academic year'),
('attendance_threshold', '75', 'Minimum attendance percentage required')
ON CONFLICT (setting_key) DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_attendance_date_status ON attendance(date, status);
CREATE INDEX IF NOT EXISTS idx_students_class_section ON students(class, section);
CREATE INDEX IF NOT EXISTS idx_email_logs_date_status ON email_logs(sent_at, status);
CREATE INDEX IF NOT EXISTS idx_attendance_student_name ON attendance(student_name);
CREATE INDEX IF NOT EXISTS idx_attendance_subject ON attendance(subject);

-- Create view for attendance summary
CREATE OR REPLACE VIEW attendance_summary AS
SELECT 
    s.name as student_name,
    s.student_id,
    s.class,
    s.section,
    COUNT(a.id) as total_days,
    SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END) as present_days,
    SUM(CASE WHEN a.status = 'Absent' THEN 1 ELSE 0 END) as absent_days,
    SUM(CASE WHEN a.status = 'Late' THEN 1 ELSE 0 END) as late_days,
    ROUND((SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END)::numeric / NULLIF(COUNT(a.id), 0)) * 100, 2) as attendance_percentage
FROM students s
LEFT JOIN attendance a ON s.name = a.student_name
GROUP BY s.id, s.name, s.student_id, s.class, s.section;