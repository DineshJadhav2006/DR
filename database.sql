-- Create database
CREATE DATABASE IF NOT EXISTS attendance_system;
USE attendance_system;

-- Students table
CREATE TABLE IF NOT EXISTS students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255),
    parent_email VARCHAR(255),
    student_id VARCHAR(50) UNIQUE,
    phone VARCHAR(20),
    class VARCHAR(50),
    section VARCHAR(10),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Attendance table
CREATE TABLE IF NOT EXISTS attendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT,
    student_name VARCHAR(255) NOT NULL,
    status ENUM('Present', 'Absent', 'Late', 'Excused', 'On Leave') NOT NULL,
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
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE SET NULL,
    INDEX idx_date (date),
    INDEX idx_student (student_name),
    INDEX idx_status (status),
    INDEX idx_subject (subject)
);

-- Email logs table
CREATE TABLE IF NOT EXISTS email_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_name VARCHAR(255),
    parent_email VARCHAR(255) NOT NULL,
    subject VARCHAR(255),
    message TEXT,
    status ENUM('sent', 'failed', 'pending') DEFAULT 'pending',
    error_message TEXT,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (parent_email),
    INDEX idx_status (status),
    INDEX idx_date (sent_at)
);

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('teacher', 'hod', 'principal', 'admin') NOT NULL,
    email VARCHAR(255),
    full_name VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert sample subjects
INSERT IGNORE INTO subjects (name, code, teacher_name, class) VALUES
('Mathematics', 'MATH101', 'Dr. Smith', '10th'),
('Science', 'SCI101', 'Prof. Johnson', '10th'),
('English', 'ENG101', 'Ms. Davis', '10th'),
('History', 'HIST101', 'Mr. Wilson', '10th'),
('Geography', 'GEO101', 'Mrs. Brown', '10th'),
('Physics', 'PHY101', 'Dr. Taylor', '11th'),
('Chemistry', 'CHEM101', 'Prof. Anderson', '11th'),
('Biology', 'BIO101', 'Dr. Martinez', '11th');

-- Settings table
CREATE TABLE IF NOT EXISTS settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(255) UNIQUE NOT NULL,
    setting_value TEXT,
    description TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert sample students
INSERT IGNORE INTO students (name, email, parent_email, student_id, class, section) VALUES
('John Doe', 'john.doe@school.com', 'rutujaghemud6@gmail.com', 'STU001', '10th', 'A'),
('Jane Smith', 'jane.smith@school.com', 'parent.jane@gmail.com', 'STU002', '10th', 'A'),
('Mike Johnson', 'mike.johnson@school.com', 'mike.parent@gmail.com', 'STU003', '10th', 'B'),
('Sarah Wilson', 'sarah.wilson@school.com', 'sarah.parent@gmail.com', 'STU004', '10th', 'B'),
('David Brown', 'david.brown@school.com', 'david.parent@gmail.com', 'STU005', '9th', 'A'),
('Lisa Davis', 'lisa.davis@school.com', 'lisa.parent@gmail.com', 'STU006', '9th', 'A');

-- Insert default settings
INSERT IGNORE INTO settings (setting_key, setting_value, description) VALUES
('email_notifications', 'true', 'Enable/disable email notifications'),
('school_name', 'Smart School', 'Name of the school'),
('academic_year', '2024-25', 'Current academic year'),
('attendance_threshold', '75', 'Minimum attendance percentage required');

-- Create views for reporting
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
    ROUND((SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END) / COUNT(a.id)) * 100, 2) as attendance_percentage
FROM students s
LEFT JOIN attendance a ON s.name = a.student_name
GROUP BY s.id, s.name, s.student_id, s.class, s.section;

-- Create indexes for better performance
CREATE INDEX idx_attendance_date_status ON attendance(date, status);
CREATE INDEX idx_students_class_section ON students(class, section);
CREATE INDEX idx_email_logs_date_status ON email_logs(sent_at, status);