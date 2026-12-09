const db = require('../config/db');

// Reusable SELECT for job lists: company name, eligible branch codes and applicant count
const JOB_SELECT = `
  SELECT
    j.id,
    j.company_id,
    j.title,
    j.description,
    j.job_type,
    j.package_lpa,
    j.location,
    j.min_cgpa,
    j.eligible_year,
    j.deadline,
    j.status,
    j.created_at,
    c.company_name,
    c.website,
    c.location AS company_location,
    (
      SELECT GROUP_CONCAT(b.code ORDER BY b.code SEPARATOR ', ')
      FROM job_branches jb
      JOIN branches b ON b.id = jb.branch_id
      WHERE jb.job_id = j.id
    ) AS branches,
    (
      SELECT COUNT(*)
      FROM applications a
      WHERE a.job_id = j.id
    ) AS applicant_count
  FROM jobs j
  JOIN companies c ON c.id = j.company_id
`;

async function getCompanyByUserId(userId, conn = db) {
  const [[company]] = await conn.query(
    'SELECT id, company_name, is_approved FROM companies WHERE user_id = ?',
    [userId]
  );

  return company || null;
}

async function getJobWithDetails(jobId, conn = db) {
  const [[job]] = await conn.query(`${JOB_SELECT} WHERE j.id = ?`, [jobId]);

  if (!job) return null;

  const [branchRows] = await conn.query(
    `SELECT b.id, b.code, b.name
     FROM job_branches jb
     JOIN branches b ON b.id = jb.branch_id
     WHERE jb.job_id = ?
     ORDER BY b.code`,
    [jobId]
  );

  job.branch_ids = branchRows.map((branch) => branch.id);
  job.branch_list = branchRows;

  return job;
}

async function validateBranchIds(branchIds, conn = db) {
  const uniqueIds = [...new Set(branchIds.map(Number))];

  const [rows] = await conn.query(
    'SELECT id FROM branches WHERE id IN (?)',
    [uniqueIds]
  );

  return rows.length === uniqueIds.length ? uniqueIds : null;
}

// GET /api/jobs  (admin: all jobs, optional ?status=open|closed)
exports.getAllJobs = async (req, res, next) => {
  try {
    const { status } = req.query;
    const values = [];
    let whereClause = '';

    if (status === 'open' || status === 'closed') {
      whereClause = 'WHERE j.status = ?';
      values.push(status);
    }

    const [jobs] = await db.query(
      `${JOB_SELECT} ${whereClause} ORDER BY j.created_at DESC`,
      values
    );

    res.json(jobs);
  } catch (error) {
    next(error);
  }
};

// GET /api/jobs/eligible  (student: jobs matching branch, CGPA, year and deadline)
exports.getEligibleJobs = async (req, res, next) => {
  try {
    const [jobs] = await db.query(
      `SELECT
         j.id,
         j.title,
         j.description,
         j.job_type,
         j.package_lpa,
         j.location,
         j.min_cgpa,
         j.eligible_year,
         j.deadline,
         j.status,
         c.company_name,
         c.website,
         (
           SELECT GROUP_CONCAT(b.code ORDER BY b.code SEPARATOR ', ')
           FROM job_branches jb2
           JOIN branches b ON b.id = jb2.branch_id
           WHERE jb2.job_id = j.id
         ) AS branches,
         EXISTS (
           SELECT 1
           FROM applications a
           WHERE a.job_id = j.id AND a.student_id = s.id
         ) AS has_applied
       FROM students s
       JOIN job_branches jb ON jb.branch_id = s.branch_id
       JOIN jobs j ON j.id = jb.job_id
       JOIN companies c ON c.id = j.company_id
       WHERE s.user_id = ?
         AND j.status = 'open'
         AND j.deadline >= CURDATE()
         AND s.cgpa >= j.min_cgpa
         AND s.year >= j.eligible_year
         AND c.is_approved = TRUE
       ORDER BY j.deadline ASC`,
      [req.user.id]
    );

    res.json(jobs);
  } catch (error) {
    next(error);
  }
};

// GET /api/jobs/mine  (company: own job postings)
exports.getMyJobs = async (req, res, next) => {
  try {
    const company = await getCompanyByUserId(req.user.id);

    if (!company) {
      return res.status(404).json({ message: 'Company profile not found' });
    }

    const [jobs] = await db.query(
      `${JOB_SELECT} WHERE j.company_id = ? ORDER BY j.created_at DESC`,
      [company.id]
    );

    res.json(jobs);
  } catch (error) {
    next(error);
  }
};

// GET /api/jobs/:id
exports.getJobById = async (req, res, next) => {
  try {
    const job = await getJobWithDetails(Number(req.params.id));

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (req.user.role === 'company') {
      const company = await getCompanyByUserId(req.user.id);

      if (!company || company.id !== job.company_id) {
        return res.status(403).json({ message: 'This job belongs to another company' });
      }
    }

    res.json(job);
  } catch (error) {
    next(error);
  }
};

// POST /api/jobs  (approved company only)
exports.createJob = async (req, res, next) => {
  const conn = await db.getConnection();

  try {
    const {
      title,
      description,
      job_type,
      package_lpa,
      location,
      min_cgpa,
      eligible_year,
      deadline,
      branch_ids,
    } = req.body;

    const company = await getCompanyByUserId(req.user.id, conn);

    if (!company) {
      return res.status(404).json({ message: 'Company profile not found' });
    }

    if (!company.is_approved) {
      return res.status(403).json({
        message: 'Your company must be approved by the placement cell before posting jobs',
      });
    }

    const validBranchIds = await validateBranchIds(branch_ids, conn);

    if (!validBranchIds) {
      return res.status(400).json({ message: 'One or more branches do not exist' });
    }

    await conn.beginTransaction();

    const [jobResult] = await conn.query(
      `INSERT INTO jobs
         (company_id, title, description, job_type, package_lpa, location, min_cgpa, eligible_year, deadline)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        company.id,
        title,
        description,
        job_type || 'full_time',
        package_lpa,
        location || null,
        min_cgpa ?? 0,
        eligible_year ?? 4,
        deadline,
      ]
    );

    const jobId = jobResult.insertId;

    await conn.query(
      'INSERT INTO job_branches (job_id, branch_id) VALUES ?',
      [validBranchIds.map((branchId) => [jobId, branchId])]
    );

    // Notify every student who is eligible for this new job
    const [eligibleStudents] = await conn.query(
      `SELECT user_id
       FROM students
       WHERE branch_id IN (?)
         AND cgpa >= ?
         AND year >= ?`,
      [validBranchIds, min_cgpa ?? 0, eligible_year ?? 4]
    );

    if (eligibleStudents.length > 0) {
      const message = `New job: ${title} at ${company.company_name}. Apply before ${deadline}.`;

      await conn.query(
        'INSERT INTO notifications (user_id, message, link) VALUES ?',
        [
          eligibleStudents.map((student) => [
            student.user_id,
            message.slice(0, 255),
            `/student/jobs/${jobId}`,
          ]),
        ]
      );
    }

    await conn.commit();

    const job = await getJobWithDetails(jobId);

    res.status(201).json({
      message: 'Job posted successfully',
      notified_students: eligibleStudents.length,
      job,
    });
  } catch (error) {
    await conn.rollback();
    next(error);
  } finally {
    conn.release();
  }
};

// PUT /api/jobs/:id  (company: update own job)
exports.updateJob = async (req, res, next) => {
  const conn = await db.getConnection();

  try {
    const jobId = Number(req.params.id);
    const {
      title,
      description,
      job_type,
      package_lpa,
      location,
      min_cgpa,
      eligible_year,
      deadline,
      branch_ids,
    } = req.body;

    const company = await getCompanyByUserId(req.user.id, conn);

    if (!company) {
      return res.status(404).json({ message: 'Company profile not found' });
    }

    const [[existingJob]] = await conn.query(
      'SELECT id, company_id FROM jobs WHERE id = ?',
      [jobId]
    );

    if (!existingJob) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (existingJob.company_id !== company.id) {
      return res.status(403).json({ message: 'You can only edit your own jobs' });
    }

    let validBranchIds = null;

    if (Array.isArray(branch_ids)) {
      validBranchIds = await validateBranchIds(branch_ids, conn);

      if (!validBranchIds) {
        return res.status(400).json({ message: 'One or more branches do not exist' });
      }
    }

    await conn.beginTransaction();

    await conn.query(
      `UPDATE jobs
       SET title = ?,
           description = ?,
           job_type = ?,
           package_lpa = ?,
           location = ?,
           min_cgpa = ?,
           eligible_year = ?,
           deadline = ?
       WHERE id = ?`,
      [
        title,
        description,
        job_type || 'full_time',
        package_lpa,
        location || null,
        min_cgpa ?? 0,
        eligible_year ?? 4,
        deadline,
        jobId,
      ]
    );

    if (validBranchIds) {
      await conn.query('DELETE FROM job_branches WHERE job_id = ?', [jobId]);

      await conn.query(
        'INSERT INTO job_branches (job_id, branch_id) VALUES ?',
        [validBranchIds.map((branchId) => [jobId, branchId])]
      );
    }

    await conn.commit();

    const job = await getJobWithDetails(jobId);

    res.json({
      message: 'Job updated successfully',
      job,
    });
  } catch (error) {
    await conn.rollback();
    next(error);
  } finally {
    conn.release();
  }
};

// PATCH /api/jobs/:id/close  (company: own job, admin: any job)
exports.closeJob = async (req, res, next) => {
  try {
    const jobId = Number(req.params.id);

    const [[job]] = await db.query(
      'SELECT id, company_id, status FROM jobs WHERE id = ?',
      [jobId]
    );

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (req.user.role === 'company') {
      const company = await getCompanyByUserId(req.user.id);

      if (!company || company.id !== job.company_id) {
        return res.status(403).json({ message: 'You can only close your own jobs' });
      }
    }

    if (job.status === 'closed') {
      return res.status(400).json({ message: 'Job is already closed' });
    }

    await db.query("UPDATE jobs SET status = 'closed' WHERE id = ?", [jobId]);

    res.json({
      message: 'Job closed successfully',
      job: { id: jobId, status: 'closed' },
    });
  } catch (error) {
    next(error);
  }
};