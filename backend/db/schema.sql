DROP DATABASE IF EXISTS campushire;
CREATE DATABASE campushire CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE campushire;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('student', 'company', 'admin') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE branches (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(10) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  roll_no VARCHAR(30) NOT NULL UNIQUE,
  branch_id INT NOT NULL,
  year TINYINT NOT NULL CHECK (year BETWEEN 1 AND 4),
  cgpa DECIMAL(4,2) NOT NULL CHECK (cgpa BETWEEN 0 AND 10),
  phone VARCHAR(15),
  skills VARCHAR(500),
  resume_url VARCHAR(500),
  bio TEXT,
  is_placed BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_students_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_students_branch FOREIGN KEY (branch_id) REFERENCES branches(id),
  INDEX idx_students_branch (branch_id),
  INDEX idx_students_cgpa (cgpa)
) ENGINE=InnoDB;

CREATE TABLE companies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  company_name VARCHAR(150) NOT NULL,
  website VARCHAR(255),
  location VARCHAR(100),
  description TEXT,
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_companies_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE jobs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  company_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  job_type ENUM('full_time', 'internship') NOT NULL DEFAULT 'full_time',
  package_lpa DECIMAL(6,2) NOT NULL,
  location VARCHAR(100),
  min_cgpa DECIMAL(4,2) NOT NULL DEFAULT 0,
  eligible_year TINYINT NOT NULL DEFAULT 4,
  deadline DATE NOT NULL,
  status ENUM('open', 'closed') NOT NULL DEFAULT 'open',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_jobs_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
  INDEX idx_jobs_company (company_id),
  INDEX idx_jobs_status_deadline (status, deadline)
) ENGINE=InnoDB;

CREATE TABLE job_branches (
  job_id INT NOT NULL,
  branch_id INT NOT NULL,
  PRIMARY KEY (job_id, branch_id),
  CONSTRAINT fk_jb_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  CONSTRAINT fk_jb_branch FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE applications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  job_id INT NOT NULL,
  student_id INT NOT NULL,
  status ENUM('applied', 'shortlisted', 'selected', 'rejected') NOT NULL DEFAULT 'applied',
  applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_app_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  CONSTRAINT fk_app_student FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
  CONSTRAINT uq_app_job_student UNIQUE (job_id, student_id),
  INDEX idx_app_student (student_id),
  INDEX idx_app_status (status)
) ENGINE=InnoDB;

CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  message VARCHAR(255) NOT NULL,
  link VARCHAR(255),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_notif_user_read (user_id, is_read)
) ENGINE=InnoDB;

INSERT INTO branches (code, name) VALUES
  ('CSE', 'Computer Science and Engineering'),
  ('IT', 'Information Technology'),
  ('ECE', 'Electronics and Communication Engineering'),
  ('EEE', 'Electrical and Electronics Engineering'),
  ('ME', 'Mechanical Engineering'),
  ('CE', 'Civil Engineering');