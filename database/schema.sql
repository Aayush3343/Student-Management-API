-- Create database and select it
CREATE DATABASE IF NOT EXISTS student_management_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE student_management_db;

-- Students table
CREATE TABLE IF NOT EXISTS students (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name VARCHAR(100) NOT NULL,
  roll_number VARCHAR(20) NOT NULL,
  email VARCHAR(120) NOT NULL,
  phone VARCHAR(15) NOT NULL,
  department VARCHAR(40) NOT NULL,
  academic_year VARCHAR(20) NOT NULL,
  cgpa DECIMAL(4, 2) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_students_roll_number (roll_number),
  UNIQUE KEY uq_students_email (email),
  INDEX idx_students_department (department),
  INDEX idx_students_year (academic_year)
);

-- Optional sample records for quick testing in Postman
INSERT IGNORE INTO students (full_name, roll_number, email, phone, department, academic_year, cgpa)
VALUES
  ('Aarav Mehta', 'CS2025-01', 'aarav.mehta@college.edu', '9876543210', 'CSE', '2nd Year', 9.15),
  ('Priya Verma', 'IT2025-14', 'priya.verma@college.edu', '9812345670', 'IT', '2nd Year', 8.90),
  ('Rohan Nair', 'EC2024-08', 'rohan.nair@college.edu', '9765432109', 'ECE', '3rd Year', 8.45);
