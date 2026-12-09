const db = require('../config/db');

// MySQL returns SUM, AVG and DECIMAL values as strings, so convert them for the charts.
const toNumber = (value) =>
  value === null || value === undefined ? null : Number(value);

// GET /api/admin/stats
// Everything the admin dashboard needs in one response.
exports.getStats = async (req, res, next) => {
  try {
    const [
      [[counts]],
      [[packages]],
      [branchRows],
      [funnelRows],
      [recruiterRows],
      [recentApplications],
    ] = await Promise.all([
      db.query(
        `SELECT
           (SELECT COUNT(*) FROM students) AS total_students,
           (SELECT COUNT(*) FROM students WHERE is_placed = TRUE) AS placed_students,
           (SELECT COUNT(*) FROM companies WHERE is_approved = TRUE) AS approved_companies,
           (SELECT COUNT(*) FROM companies WHERE is_approved = FALSE) AS pending_companies,
           (SELECT COUNT(*) FROM jobs) AS total_jobs,
           (SELECT COUNT(*) FROM jobs WHERE status = 'open') AS open_jobs,
           (SELECT COUNT(*) FROM applications) AS total_applications`
      ),

      db.query(
        `SELECT
           ROUND(AVG(j.package_lpa), 2) AS avg_package_lpa,
           MAX(j.package_lpa) AS highest_package_lpa
         FROM applications a
         JOIN jobs j ON j.id = a.job_id
         WHERE a.status = 'selected'`
      ),

      db.query(
        `SELECT
           b.code AS branch,
           b.name AS branch_name,
           COUNT(s.id) AS total_students,
           COALESCE(SUM(s.is_placed), 0) AS placed_students
         FROM branches b
         LEFT JOIN students s ON s.branch_id = b.id
         GROUP BY b.id, b.code, b.name
         ORDER BY b.code`
      ),

      db.query(
        `SELECT status, COUNT(*) AS count
         FROM applications
         GROUP BY status
         ORDER BY FIELD(status, 'applied', 'shortlisted', 'selected', 'rejected')`
      ),

      db.query(
        `SELECT
           c.company_name,
           COUNT(a.id) AS selected_count,
           MAX(j.package_lpa) AS highest_package_lpa
         FROM applications a
         JOIN jobs j ON j.id = a.job_id
         JOIN companies c ON c.id = j.company_id
         WHERE a.status = 'selected'
         GROUP BY c.id, c.company_name
         ORDER BY selected_count DESC, c.company_name ASC
         LIMIT 5`
      ),

      db.query(
        `SELECT
           a.id,
           a.status,
           a.applied_at,
           u.name AS student_name,
           j.title,
           c.company_name
         FROM applications a
         JOIN students s ON s.id = a.student_id
         JOIN users u ON u.id = s.user_id
         JOIN jobs j ON j.id = a.job_id
         JOIN companies c ON c.id = j.company_id
         ORDER BY a.applied_at DESC, a.id DESC
         LIMIT 8`
      ),
    ]);

    const totalStudents = Number(counts.total_students);
    const placedStudents = Number(counts.placed_students);

    const rate = (placed, total) =>
      total > 0 ? Math.round((placed / total) * 1000) / 10 : 0;

    res.json({
      totals: {
        total_students: totalStudents,
        placed_students: placedStudents,
        placement_rate: rate(placedStudents, totalStudents),
        approved_companies: Number(counts.approved_companies),
        pending_companies: Number(counts.pending_companies),
        total_jobs: Number(counts.total_jobs),
        open_jobs: Number(counts.open_jobs),
        total_applications: Number(counts.total_applications),
        avg_package_lpa: toNumber(packages.avg_package_lpa),
        highest_package_lpa: toNumber(packages.highest_package_lpa),
      },

      by_branch: branchRows.map((row) => {
        const total = Number(row.total_students);
        const placed = Number(row.placed_students);

        return {
          branch: row.branch,
          branch_name: row.branch_name,
          total_students: total,
          placed_students: placed,
          placement_rate: rate(placed, total),
        };
      }),

      funnel: funnelRows.map((row) => ({
        status: row.status,
        count: Number(row.count),
      })),

      top_recruiters: recruiterRows.map((row) => ({
        company_name: row.company_name,
        selected_count: Number(row.selected_count),
        highest_package_lpa: toNumber(row.highest_package_lpa),
      })),

      recent_applications: recentApplications,
    });
  } catch (error) {
    next(error);
  }
};