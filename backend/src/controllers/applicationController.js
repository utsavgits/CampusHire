const db = require('../config/db');
const notify = require('../utils/notify');

async function getCompanyByUserId(userId, conn = db) {
  const [[company]] = await conn.query(
    'SELECT id, company_name FROM companies WHERE user_id = ?',
    [userId]
  );

  return company || null;
}

// POST /api/applications
// Student applies to an eligible job.
exports.applyToJob = async (req, res, next) => {
  const conn = await db.getConnection();

  try {
    const jobId = Number(req.body.job_id);

    await conn.beginTransaction();

    const [[student]] = await conn.query(
      `SELECT
         s.id,
         s.user_id,
         s.branch_id,
         s.year,
         s.cgpa,
         s.is_placed
       FROM students s
       WHERE s.user_id = ?
       FOR UPDATE`,
      [req.user.id]
    );

    if (!student) {
      await conn.rollback();

      return res.status(404).json({
        message: 'Student profile not found',
      });
    }

    const [[job]] = await conn.query(
      `SELECT
         j.id,
         j.company_id,
         j.title,
         j.min_cgpa,
         j.eligible_year,
         j.deadline,
         j.status,
         c.company_name,
         c.user_id AS company_user_id,
         c.is_approved,
         EXISTS (
           SELECT 1
           FROM job_branches jb
           WHERE jb.job_id = j.id
             AND jb.branch_id = ?
         ) AS branch_is_eligible
       FROM jobs j
       JOIN companies c ON c.id = j.company_id
       WHERE j.id = ?
       FOR UPDATE`,
      [student.branch_id, jobId]
    );

    if (!job) {
      await conn.rollback();

      return res.status(404).json({
        message: 'Job not found',
      });
    }

    if (!job.is_approved) {
      await conn.rollback();

      return res.status(400).json({
        message: 'This company is not approved',
      });
    }

    if (job.status !== 'open') {
      await conn.rollback();

      return res.status(400).json({
        message: 'This job is closed',
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const deadline = new Date(`${job.deadline}T00:00:00`);

    if (deadline < today) {
      await conn.rollback();

      return res.status(400).json({
        message: 'The application deadline has passed',
      });
    }

    if (!job.branch_is_eligible) {
      await conn.rollback();

      return res.status(400).json({
        message: 'Your branch is not eligible for this job',
      });
    }

    if (Number(student.cgpa) < Number(job.min_cgpa)) {
      await conn.rollback();

      return res.status(400).json({
        message: `Minimum required CGPA is ${job.min_cgpa}`,
      });
    }

    if (Number(student.year) < Number(job.eligible_year)) {
      await conn.rollback();

      return res.status(400).json({
        message: `Only students in year ${job.eligible_year} or above can apply`,
      });
    }

    const [[existingApplication]] = await conn.query(
      `SELECT id
       FROM applications
       WHERE job_id = ? AND student_id = ?`,
      [jobId, student.id]
    );

    if (existingApplication) {
      await conn.rollback();

      return res.status(409).json({
        message: 'You have already applied to this job',
      });
    }

    const [result] = await conn.query(
      `INSERT INTO applications (job_id, student_id, status)
       VALUES (?, ?, 'applied')`,
      [jobId, student.id]
    );

    await notify(
      job.company_user_id,
      `${req.user.name} applied for ${job.title}.`,
      `/company/jobs/${jobId}/applicants`,
      conn
    );

    await conn.commit();

    res.status(201).json({
      message: 'Application submitted successfully',
      application: {
        id: result.insertId,
        job_id: jobId,
        student_id: student.id,
        status: 'applied',
        job_title: job.title,
        company_name: job.company_name,
      },
    });
  } catch (error) {
    await conn.rollback();

    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        message: 'You have already applied to this job',
      });
    }

    next(error);
  } finally {
    conn.release();
  }
};

// GET /api/applications/mine
// Student views all personal applications.
exports.getMyApplications = async (req, res, next) => {
  try {
    const [applications] = await db.query(
      `SELECT
         a.id,
         a.job_id,
         a.status,
         a.applied_at,
         a.updated_at,
         j.title,
         j.job_type,
         j.package_lpa,
         j.location,
         j.deadline,
         j.status AS job_status,
         c.company_name,
         c.website
       FROM applications a
       JOIN students s ON s.id = a.student_id
       JOIN jobs j ON j.id = a.job_id
       JOIN companies c ON c.id = j.company_id
       WHERE s.user_id = ?
       ORDER BY a.applied_at DESC`,
      [req.user.id]
    );

    res.json(applications);
  } catch (error) {
    next(error);
  }
};

// GET /api/applications/job/:jobId
// Company views applicants for its own job; admin can view any job.
exports.getJobApplicants = async (req, res, next) => {
  try {
    const jobId = Number(req.params.jobId);

    const [[job]] = await db.query(
      `SELECT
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
         c.company_name
       FROM jobs j
       JOIN companies c ON c.id = j.company_id
       WHERE j.id = ?`,
      [jobId]
    );

    if (!job) {
      return res.status(404).json({
        message: 'Job not found',
      });
    }

    if (req.user.role === 'company') {
      const company = await getCompanyByUserId(req.user.id);

      if (!company || company.id !== job.company_id) {
        return res.status(403).json({
          message: 'You can only view applicants for your own jobs',
        });
      }
    }

    const [applicants] = await db.query(
      `SELECT
         a.id,
         a.job_id,
         a.student_id,
         a.status,
         a.applied_at,
         a.updated_at,
         u.name,
         u.email,
         s.roll_no,
         s.year,
         s.cgpa,
         s.phone,
         s.skills,
         s.resume_url,
         s.bio,
         s.is_placed,
         b.code AS branch_code,
         b.name AS branch_name
       FROM applications a
       JOIN students s ON s.id = a.student_id
       JOIN users u ON u.id = s.user_id
       JOIN branches b ON b.id = s.branch_id
       WHERE a.job_id = ?
       ORDER BY
         FIELD(a.status, 'selected', 'shortlisted', 'applied', 'rejected'),
         s.cgpa DESC,
         a.applied_at ASC`,
      [jobId]
    );

    const [funnel] = await db.query(
      `SELECT status, COUNT(*) AS count
       FROM applications
       WHERE job_id = ?
       GROUP BY status
       ORDER BY FIELD(status, 'applied', 'shortlisted', 'selected', 'rejected')`,
      [jobId]
    );

    res.json({
      job,
      applicants,
      funnel,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/applications/:id/status
// Company updates applications for its own job; admin can update any application.
exports.updateApplicationStatus = async (req, res, next) => {
  const conn = await db.getConnection();

  try {
    const applicationId = Number(req.params.id);
    const { status } = req.body;

    const validTransitions = {
      applied: ['shortlisted', 'rejected'],
      shortlisted: ['selected', 'rejected'],
      selected: [],
      rejected: [],
    };

    await conn.beginTransaction();

    const [[application]] = await conn.query(
      `SELECT
         a.id,
         a.status,
         a.student_id,
         j.id AS job_id,
         j.title,
         j.company_id,
         c.company_name,
         s.user_id AS student_user_id,
         u.name AS student_name
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       JOIN companies c ON c.id = j.company_id
       JOIN students s ON s.id = a.student_id
       JOIN users u ON u.id = s.user_id
       WHERE a.id = ?
       FOR UPDATE`,
      [applicationId]
    );

    if (!application) {
      await conn.rollback();

      return res.status(404).json({
        message: 'Application not found',
      });
    }

    if (req.user.role === 'company') {
      const company = await getCompanyByUserId(req.user.id, conn);

      if (!company || company.id !== application.company_id) {
        await conn.rollback();

        return res.status(403).json({
          message: 'You can only update applications for your own jobs',
        });
      }
    }

    if (!validTransitions[application.status].includes(status)) {
      await conn.rollback();

      return res.status(400).json({
        message: `Cannot change application from ${application.status} to ${status}`,
        allowed_statuses: validTransitions[application.status],
      });
    }

    await conn.query(
      `UPDATE applications
       SET status = ?
       WHERE id = ?`,
      [status, applicationId]
    );

    if (status === 'selected') {
      await conn.query(
        'UPDATE students SET is_placed = TRUE WHERE id = ?',
        [application.student_id]
      );
    }

    const notificationMessages = {
      shortlisted: `You have been shortlisted for ${application.title} at ${application.company_name}.`,
      selected: `Congratulations! You have been selected for ${application.title} at ${application.company_name}.`,
      rejected: `Your application for ${application.title} at ${application.company_name} was not selected.`,
    };

    await notify(
      application.student_user_id,
      notificationMessages[status],
      '/student/applications',
      conn
    );

    await conn.commit();

    res.json({
      message: `Application marked as ${status}`,
      application: {
        id: application.id,
        job_id: application.job_id,
        student_id: application.student_id,
        student_name: application.student_name,
        previous_status: application.status,
        status,
      },
    });
  } catch (error) {
    await conn.rollback();
    next(error);
  } finally {
    conn.release();
  }
};