
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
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

// Email transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: Number(process.env.EMAIL_PORT) === 465,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// SIGNUP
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

// LOGIN
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const [[user]] = await db.query(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password',
      });
    }

    const matches = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!matches) {
      return res.status(401).json({
        message: 'Invalid email or password',
      });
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

// FORGOT PASSWORD
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    const [[user]] = await db.query(
      'SELECT id, name, email FROM users WHERE email = ?',
      [email]
    );

    // Do not reveal whether an email is registered.
    const message =
      'If an account exists with this email, a password reset link has been sent.';

    if (!user) {
      return res.json({ message });
    }

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      throw new Error('Email configuration is missing in environment variables.');
    }

    // Generate a secure random token.
    const resetToken = crypto.randomBytes(32).toString('hex');

    // Store only the SHA-256 hash in the database.
    const tokenHash = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    // Invalidate previous unused reset links.
    await db.query(
      `DELETE FROM password_resets
       WHERE user_id = ? AND used_at IS NULL`,
      [user.id]
    );

    await db.query(
      `INSERT INTO password_resets
       (user_id, token_hash, expires_at)
       VALUES (?, ?, ?)`,
      [user.id, tokenHash, expiresAt]
    );

    const frontendUrl = (
      process.env.FRONTEND_URL || 'http://localhost:5173'
    ).replace(/\/+$/, '');

    const resetLink =
      `${frontendUrl}/reset-password?token=${resetToken}`;

    try {
      await transporter.sendMail({
        from: `"CampusHire" <${process.env.EMAIL_USER}>`,
        to: user.email,
        subject: 'Reset Your CampusHire Password',
        text: `Hello ${user.name},

We received a request to reset your CampusHire password.

Open this link to create a new password:
${resetLink}

This link expires in 15 minutes.

If you did not request this, you can ignore this email.`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 550px; margin: auto; padding: 25px;">
            <h2 style="color: #0f766e;">CampusHire Password Reset</h2>
            <p>Hello,</p>
            <p>We received a request to reset your CampusHire account password.</p>
            <p>Click the button below to create a new password.</p>
            <a href="${resetLink}"
               style="display: inline-block; padding: 12px 22px; background: #0f766e; color: white; text-decoration: none; border-radius: 6px;">
              Reset Password
            </a>
            <p style="margin-top: 25px;">This link expires in <strong>15 minutes</strong>.</p>
            <p>If you did not request this, please ignore this email.</p>
            <p>Team CampusHire</p>
          </div>
        `,
      });
    } catch (emailError) {
      // Remove the token if email delivery fails.
      await db.query(
        'DELETE FROM password_resets WHERE token_hash = ?',
        [tokenHash]
      );

      throw emailError;
    }

    res.json({ message });
  } catch (error) {
    next(error);
  }
};

// RESET PASSWORD
exports.resetPassword = async (req, res, next) => {
  let conn;

  try {
    const { token, password } = req.body;

    const tokenHash = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    conn = await db.getConnection();
    await conn.beginTransaction();

    const [[resetRecord]] = await conn.query(
      `SELECT id, user_id
       FROM password_resets
       WHERE token_hash = ?
         AND used_at IS NULL
         AND expires_at > NOW()
       LIMIT 1
       FOR UPDATE`,
      [tokenHash]
    );

    if (!resetRecord) {
      await conn.rollback();

      return res.status(400).json({
        message: 'Invalid or expired password reset link.',
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await conn.query(
      'UPDATE users SET password_hash = ? WHERE id = ?',
      [passwordHash, resetRecord.user_id]
    );

    await conn.query(
      'UPDATE password_resets SET used_at = NOW() WHERE id = ?',
      [resetRecord.id]
    );

    // Invalidate all other reset links for this user.
    await conn.query(
      'DELETE FROM password_resets WHERE user_id = ? AND id != ?',
      [resetRecord.user_id, resetRecord.id]
    );

    await conn.commit();

    res.json({
      message: 'Password has been reset successfully. You can now log in.',
    });
  } catch (error) {
    if (conn) {
      await conn.rollback();
    }

    next(error);
  } finally {
    if (conn) {
      conn.release();
    }
  }
};

// CURRENT USER PROFILE
exports.me = async (req, res, next) => {
  try {
    const [[user]] = await db.query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (!user) {
      return res.status(404).json({
        message: 'User not found',
      });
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
