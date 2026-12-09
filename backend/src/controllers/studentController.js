const db = require('../config/db');

exports.getBranches = async (req, res, next) => {
  try {
    const [branches] = await db.query(
      'SELECT id, code, name FROM branches ORDER BY code'
    );

    res.json(branches);
  } catch (error) {
    next(error);
  }
};

exports.getMyProfile = async (req, res, next) => {
  try {
    const [[student]] = await db.query(
      `SELECT
         s.id,
         s.user_id,
         u.name,
         u.email,
         s.roll_no,
         s.branch_id,
         b.code AS branch_code,
         b.name AS branch_name,
         s.year,
         s.cgpa,
         s.phone,
         s.skills,
         s.resume_url,
         s.bio,
         s.is_placed,
         s.updated_at
       FROM students s
       JOIN users u ON u.id = s.user_id
       JOIN branches b ON b.id = s.branch_id
       WHERE s.user_id = ?`,
      [req.user.id]
    );

    if (!student) {
      return res.status(404).json({
        message: 'Student profile not found',
      });
    }

    res.json(student);
  } catch (error) {
    next(error);
  }
};

exports.updateMyProfile = async (req, res, next) => {
  const conn = await db.getConnection();

  try {
    const {
      name,
      branch_id,
      year,
      cgpa,
      phone,
      skills,
      resume_url,
      bio,
    } = req.body;

    await conn.beginTransaction();

    const [[student]] = await conn.query(
      'SELECT id FROM students WHERE user_id = ?',
      [req.user.id]
    );

    if (!student) {
      await conn.rollback();

      return res.status(404).json({
        message: 'Student profile not found',
      });
    }

    const [[branch]] = await conn.query(
      'SELECT id FROM branches WHERE id = ?',
      [branch_id]
    );

    if (!branch) {
      await conn.rollback();

      return res.status(400).json({
        message: 'Selected branch does not exist',
      });
    }

    await conn.query(
      'UPDATE users SET name = ? WHERE id = ?',
      [name, req.user.id]
    );

    await conn.query(
      `UPDATE students
       SET branch_id = ?,
           year = ?,
           cgpa = ?,
           phone = ?,
           skills = ?,
           resume_url = ?,
           bio = ?
       WHERE user_id = ?`,
      [
        branch_id,
        year,
        cgpa,
        phone || null,
        skills || null,
        resume_url || null,
        bio || null,
        req.user.id,
      ]
    );

    await conn.commit();

    const [[updatedStudent]] = await db.query(
      `SELECT
         s.id,
         s.user_id,
         u.name,
         u.email,
         s.roll_no,
         s.branch_id,
         b.code AS branch_code,
         b.name AS branch_name,
         s.year,
         s.cgpa,
         s.phone,
         s.skills,
         s.resume_url,
         s.bio,
         s.is_placed,
         s.updated_at
       FROM students s
       JOIN users u ON u.id = s.user_id
       JOIN branches b ON b.id = s.branch_id
       WHERE s.user_id = ?`,
      [req.user.id]
    );

    res.json(updatedStudent);
  } catch (error) {
    await conn.rollback();
    next(error);
  } finally {
    conn.release();
  }
};

exports.getAllStudents = async (req, res, next) => {
  try {
    const { branch, year, placed, search } = req.query;

    const conditions = [];
    const values = [];

    if (branch) {
      conditions.push('b.code = ?');
      values.push(branch);
    }

    if (year) {
      conditions.push('s.year = ?');
      values.push(Number(year));
    }

    if (placed === 'true' || placed === 'false') {
      conditions.push('s.is_placed = ?');
      values.push(placed === 'true');
    }

    if (search) {
      conditions.push(
        '(u.name LIKE ? OR u.email LIKE ? OR s.roll_no LIKE ?)'
      );

      const query = `%${search}%`;
      values.push(query, query, query);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const [students] = await db.query(
      `SELECT
         s.id,
         u.name,
         u.email,
         s.roll_no,
         b.code AS branch_code,
         b.name AS branch_name,
         s.year,
         s.cgpa,
         s.phone,
         s.skills,
         s.resume_url,
         s.is_placed,
         COUNT(a.id) AS application_count,
         SUM(a.status = 'selected') AS selection_count
       FROM students s
       JOIN users u ON u.id = s.user_id
       JOIN branches b ON b.id = s.branch_id
       LEFT JOIN applications a ON a.student_id = s.id
       ${whereClause}
       GROUP BY
         s.id,
         u.name,
         u.email,
         s.roll_no,
         b.code,
         b.name,
         s.year,
         s.cgpa,
         s.phone,
         s.skills,
         s.resume_url,
         s.is_placed
       ORDER BY u.name`,
      values
    );

    res.json(students);
  } catch (error) {
    next(error);
  }
};