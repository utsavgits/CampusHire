CampusHire – College Placement Management System

A full-stack placement portal where students apply only to jobs they are eligible for, recruiters move candidates through a hiring funnel, and the placement cell tracks outcomes with live analytics.

Stack: React 18 (Vite) · Tailwind CSS · Recharts · Node.js · Express · MySQL 8 · JWT · bcrypt

Features

Student
• Sign up with roll number, branch, year and CGPA
• See only jobs that match branch, minimum CGPA and year (eligibility enforced on the server)
• One-click apply with duplicate and eligibility checks
• Track applications through Applied → Shortlisted → Selected / Rejected
• Profile strength meter (phone, skills, resume link, bio)
• In-app notifications when a matching job is posted or a status changes

Recruiter (Company)
• Sign up and wait for placement cell approval before posting
• Post jobs with package, location, eligible branches, minimum CGPA, year and deadline
• Eligible students are notified automatically on posting
• Applicant pipeline per job with funnel counts and candidate profile modal
• Controlled status transitions (no skipping stages, terminal states locked)

Admin (Placement Cell)
• Approve or revoke recruiter accounts
• Dashboard: placement rate, highest and average package, branch-wise placement chart, application funnel, top recruiters, recent activity
• Close any job

Architecture

React (Vite) ──axios──▶ Express REST API ──mysql2 pool──▶ MySQL 8
   │                        │
   │ JWT in localStorage    │ protect + authorize(role) middleware
   │ role-based routing     │ express-validator on every write