require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function seed() {
  const db = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: true,
    ssl:
      process.env.DB_SSL === 'true'
        ? {
            rejectUnauthorized: true,
          }
        : undefined,
  });

  const hash = await bcrypt.hash('Password@123', 10);

  await db.query(`
    SET FOREIGN_KEY_CHECKS = 0;
    TRUNCATE TABLE notifications;
    TRUNCATE TABLE applications;
    TRUNCATE TABLE job_branches;
    TRUNCATE TABLE jobs;
    TRUNCATE TABLE companies;
    TRUNCATE TABLE students;
    TRUNCATE TABLE users;
    SET FOREIGN_KEY_CHECKS = 1;
  `);

  const addUser = async (name, email, role) => {
    const [result] = await db.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, hash, role]
    );

    return result.insertId;
  };

  await addUser('Placement Admin', 'admin@campushire.com', 'admin');

  const [branches] = await db.query('SELECT id, code FROM branches');
  const B = Object.fromEntries(branches.map((branch) => [branch.code, branch.id]));

  const students = [
    ['Aarav Sharma', 'aarav@college.edu', '21CSE001', 'CSE', 4, 8.7, 'React, Node.js, MySQL'],
    ['Priya Verma', 'priya@college.edu', '21CSE014', 'CSE', 4, 9.1, 'Java, Spring Boot, SQL'],
    ['Rohan Mehta', 'rohan@college.edu', '21IT007', 'IT', 4, 7.4, 'Python, Django, PostgreSQL'],
    ['Sneha Iyer', 'sneha@college.edu', '21ECE022', 'ECE', 4, 8.2, 'Embedded C, VHDL, MATLAB'],
    ['Karan Patel', 'karan@college.edu', '22CSE045', 'CSE', 3, 8.9, 'JavaScript, Express, MongoDB'],
    ['Divya Nair', 'divya@college.edu', '21ME010', 'ME', 4, 7.9, 'AutoCAD, SolidWorks, ANSYS'],
  ];

  const studentIds = {};

  for (const [name, email, roll, branch, year, cgpa, skills] of students) {
    const userId = await addUser(name, email, 'student');

    const [result] = await db.query(
      `INSERT INTO students (user_id, roll_no, branch_id, year, cgpa, phone, skills, resume_url, bio)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        roll,
        B[branch],
        year,
        cgpa,
        '9876500000',
        skills,
        `https://example.com/resume/${roll}.pdf`,
        `Final-year ${branch} student.`,
      ]
    );

    studentIds[roll] = result.insertId;
  }

  const companies = [
    ['TechNova Solutions', 'hr@technova.com', 'https://technova.com', 'Bengaluru', 'Product company building SaaS tools for logistics.', true],
    ['InfraBuild Ltd', 'careers@infrabuild.in', 'https://infrabuild.in', 'Pune', 'Core engineering firm in infrastructure projects.', true],
    ['DataLeaf Analytics', 'jobs@dataleaf.ai', 'https://dataleaf.ai', 'Hyderabad', 'Analytics startup, pending admin approval.', false],
  ];

  const companyIds = {};

  for (const [companyName, email, website, location, description, isApproved] of companies) {
    const userId = await addUser(`${companyName} HR`, email, 'company');

    const [result] = await db.query(
      `INSERT INTO companies (user_id, company_name, website, location, description, is_approved)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, companyName, website, location, description, isApproved]
    );

    companyIds[companyName] = result.insertId;
  }

  const jobs = [
    ['TechNova Solutions', 'Software Engineer', 'Build and maintain full-stack features in React and Node.js.', 'full_time', 8.5, 'Bengaluru', 7.5, 4, '2027-01-31', ['CSE', 'IT']],
    ['TechNova Solutions', 'SDE Intern', 'Six-month paid internship with the platform team.', 'internship', 0.4, 'Remote', 7.0, 3, '2027-01-15', ['CSE', 'IT', 'ECE']],
    ['InfraBuild Ltd', 'Graduate Engineer Trainee', 'Site engineering role across ongoing metro projects.', 'full_time', 5.0, 'Pune', 7.0, 4, '2027-02-10', ['ME', 'CE']],
    ['InfraBuild Ltd', 'Embedded Systems Engineer', 'Firmware for IoT sensors used on construction sites.', 'full_time', 6.5, 'Pune', 7.5, 4, '2026-12-01', ['ECE', 'EEE']],
  ];

  const jobIds = [];

  for (const [companyName, title, description, type, packageLpa, location, minCgpa, year, deadline, eligibleBranches] of jobs) {
    const [result] = await db.query(
      `INSERT INTO jobs (company_id, title, description, job_type, package_lpa, location, min_cgpa, eligible_year, deadline)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        companyIds[companyName],
        title,
        description,
        type,
        packageLpa,
        location,
        minCgpa,
        year,
        deadline,
      ]
    );

    jobIds.push(result.insertId);

    for (const code of eligibleBranches) {
      await db.query(
        'INSERT INTO job_branches (job_id, branch_id) VALUES (?, ?)',
        [result.insertId, B[code]]
      );
    }
  }

  const apps = [
    [jobIds[0], studentIds['21CSE001'], 'shortlisted'],
    [jobIds[0], studentIds['21CSE014'], 'selected'],
    [jobIds[1], studentIds['22CSE045'], 'applied'],
    [jobIds[2], studentIds['21ME010'], 'applied'],
    [jobIds[3], studentIds['21ECE022'], 'rejected'],
  ];

  for (const [jobId, studentId, status] of apps) {
    await db.query(
      'INSERT INTO applications (job_id, student_id, status) VALUES (?, ?, ?)',
      [jobId, studentId, status]
    );

    if (status === 'selected') {
      await db.query('UPDATE students SET is_placed = TRUE WHERE id = ?', [studentId]);
    }
  }

  const [[priya]] = await db.query(
    'SELECT user_id FROM students WHERE roll_no = ?',
    ['21CSE014']
  );

  const [[aarav]] = await db.query(
    'SELECT user_id FROM students WHERE roll_no = ?',
    ['21CSE001']
  );

  await db.query(
    'INSERT INTO notifications (user_id, message, link) VALUES (?, ?, ?), (?, ?, ?)',
    [
      priya.user_id,
      'Congratulations! You have been selected by TechNova Solutions.',
      '/student/applications',
      aarav.user_id,
      'You have been shortlisted for Software Engineer at TechNova Solutions.',
      '/student/applications',
    ]
  );

  console.log('Seed complete.');
  console.log('Login with any of these (password: Password@123):');
  console.log('  admin@campushire.com');
  console.log('  hr@technova.com');
  console.log('  jobs@dataleaf.ai');
  console.log('  aarav@college.edu');
  console.log('  karan@college.edu');

  await db.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});