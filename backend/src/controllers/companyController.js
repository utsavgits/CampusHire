const db = require('../config/db');
const notify = require('../utils/notify');

exports.getMyProfile = async (req, res, next) => {
  try {
    const [[company]] = await db.query(
      `SELECT
         c.id,
         c.user_id,
         c.company_name,
         c.website,
         c.location,
         c.description,
         c.is_approved,
         c.created_at,
         u.name AS contact_name,
         u.email,
         COUNT(j.id) AS job_count
       FROM companies c
       JOIN users u ON u.id = c.user_id
       LEFT JOIN jobs j ON j.company_id = c.id
       WHERE c.user_id = ?
       GROUP BY
         c.id,
         c.user_id,
         c.company_name,
         c.website,
         c.location,
         c.description,
         c.is_approved,
         c.created_at,
         u.name,
         u.email`,
      [req.user.id]
    );

    if (!company) {
      return res.status(404).json({
        message: 'Company profile not found',
      });
    }

    res.json(company);
  } catch (error) {
    next(error);
  }
};

exports.updateMyProfile = async (req, res, next) => {
  const conn = await db.getConnection();

  try {
    const {
      name,
      company_name,
      website,
      location,
      description,
    } = req.body;

    await conn.beginTransaction();

    const [[company]] = await conn.query(
      'SELECT id FROM companies WHERE user_id = ?',
      [req.user.id]
    );

    if (!company) {
      await conn.rollback();

      return res.status(404).json({
        message: 'Company profile not found',
      });
    }

    await conn.query(
      'UPDATE users SET name = ? WHERE id = ?',
      [name, req.user.id]
    );

    await conn.query(
      `UPDATE companies
       SET company_name = ?,
           website = ?,
           location = ?,
           description = ?
       WHERE user_id = ?`,
      [
        company_name,
        website || null,
        location || null,
        description || null,
        req.user.id,
      ]
    );

    await conn.commit();

    const [[updatedCompany]] = await db.query(
      `SELECT
         c.id,
         c.user_id,
         c.company_name,
         c.website,
         c.location,
         c.description,
         c.is_approved,
         c.created_at,
         u.name AS contact_name,
         u.email
       FROM companies c
       JOIN users u ON u.id = c.user_id
       WHERE c.user_id = ?`,
      [req.user.id]
    );

    res.json(updatedCompany);
  } catch (error) {
    await conn.rollback();
    next(error);
  } finally {
    conn.release();
  }
};

exports.getAllCompanies = async (req, res, next) => {
  try {
    const { approved, search } = req.query;

    const conditions = [];
    const values = [];

    if (approved === 'true' || approved === 'false') {
      conditions.push('c.is_approved = ?');
      values.push(approved === 'true');
    }

    if (search) {
      conditions.push(
        '(c.company_name LIKE ? OR u.name LIKE ? OR u.email LIKE ?)'
      );

      const query = `%${search}%`;
      values.push(query, query, query);
    }

    const whereClause =
      conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const [companies] = await db.query(
      `SELECT
         c.id,
         c.user_id,
         c.company_name,
         c.website,
         c.location,
         c.description,
         c.is_approved,
         c.created_at,
         u.name AS contact_name,
         u.email,
         COUNT(j.id) AS job_count
       FROM companies c
       JOIN users u ON u.id = c.user_id
       LEFT JOIN jobs j ON j.company_id = c.id
       ${whereClause}
       GROUP BY
         c.id,
         c.user_id,
         c.company_name,
         c.website,
         c.location,
         c.description,
         c.is_approved,
         c.created_at,
         u.name,
         u.email
       ORDER BY c.is_approved ASC, c.created_at DESC`,
      values
    );

    res.json(companies);
  } catch (error) {
    next(error);
  }
};

exports.setApproval = async (req, res, next) => {
  const conn = await db.getConnection();

  try {
    const companyId = Number(req.params.id);
    const { is_approved } = req.body;

    await conn.beginTransaction();

    const [[company]] = await conn.query(
      `SELECT c.id, c.user_id, c.company_name, c.is_approved
       FROM companies c
       WHERE c.id = ?
       FOR UPDATE`,
      [companyId]
    );

    if (!company) {
      await conn.rollback();

      return res.status(404).json({
        message: 'Company not found',
      });
    }

    await conn.query(
      'UPDATE companies SET is_approved = ? WHERE id = ?',
      [is_approved, companyId]
    );

    const message = is_approved
      ? `${company.company_name} has been approved. You can now post jobs.`
      : `${company.company_name} approval has been revoked.`;

    await notify(company.user_id, message, '/company', conn);

    await conn.commit();

    res.json({
      message: is_approved
        ? 'Company approved successfully'
        : 'Company approval revoked',
      company: {
        id: company.id,
        company_name: company.company_name,
        is_approved,
      },
    });
  } catch (error) {
    await conn.rollback();
    next(error);
  } finally {
    conn.release();
  }
};