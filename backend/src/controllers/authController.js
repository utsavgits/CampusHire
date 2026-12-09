const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
}

async function getProfile(user) {
  if (user.role === 'student') {
    const [[profile]] = await db.query(
      `SELECT s.*, b.code AS branch_code, b.name AS branch_name
       FROM students s
       JOIN branches b ON b.id = s.branch_id
       WHERE s.user_id = ?`,
      [user.id]
    );

    return profile || null;
  }

  if (user.role === 'company') {
    const [[profile]] = await db.query(
      'SELECT * FROM companies WHERE user_id = ?',
      [user.id]
    );

    return profile || null;
  }

  return null;
}

exports.signup = async (req, res, next) => {
  const conn = await db.getConnection();

  try {
    const {
      name,
      email,
      password,
      role,
      roll_no,
      branch_id,
      year,
      cgpa,
      company_name,
      website,
      location,
      description,
    } = req.body;

    if (!['student', 'company'].includes(role)) {
      return res.status(400).json({
        message: 'Only student and company signup is allowed',
      });
    }

    await conn.beginTransaction();

    const passwordHash = await bcrypt.hash(password, 10);

    const [userResult] = await conn.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, passwordHash, role]
    );

    const userId = userResult.insertId;

    if (role === 'student') {
      await conn.query(
        `INSERT INTO students (user_id, roll_no, branch_id, year, cgpa)
         VALUES (?, ?, ?, ?, ?)`,
        [userId, roll_no, branch_id, year, cgpa]
      );
    }

    if (role === 'company') {
      await conn.query(
        `INSERT INTO companies (user_id, company_name, website, location, description)
         VALUES (?, ?, ?, ?, ?)`,
        [
          userId,
          company_name,
          website || null,
          location || null,
          description || null,
        ]
      );
    }

    await conn.commit();

    const user = {
      id: userId,
      name,
      email,
      role,
    };

    const token = signToken(user);
    const profile = await getProfile(user);

    res.status(201).json({
      token,
      user,
      profile,
    });
  } catch (error) {
    await conn.rollback();
    next(error);
  } finally {
    conn.release();
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const [[user]] = await db.query('SELECT * FROM users WHERE email = ?', [
      email,
    ]);

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const matches = await bcrypt.compare(password, user.password_hash);

    if (!matches) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const cleanUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    const token = signToken(cleanUser);
    const profile = await getProfile(cleanUser);

    res.json({
      token,
      user: cleanUser,
      profile,
    });
  } catch (error) {
    next(error);
  }
};

exports.me = async (req, res, next) => {
  try {
    const [[user]] = await db.query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const profile = await getProfile(user);

    res.json({
      user,
      profile,
    });
  } catch (error) {
    next(error);
  }
};