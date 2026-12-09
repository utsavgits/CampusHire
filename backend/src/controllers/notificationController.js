const db = require('../config/db');

// GET /api/notifications
// Returns the latest 30 notifications for the logged-in user plus the unread count.
exports.getMyNotifications = async (req, res, next) => {
  try {
    const [notifications] = await db.query(
      `SELECT id, message, link, is_read, created_at
       FROM notifications
       WHERE user_id = ?
       ORDER BY created_at DESC, id DESC
       LIMIT 30`,
      [req.user.id]
    );

    const [[row]] = await db.query(
      `SELECT COUNT(*) AS unread
       FROM notifications
       WHERE user_id = ? AND is_read = FALSE`,
      [req.user.id]
    );

    res.json({
      notifications,
      unread: Number(row.unread),
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/notifications/read
// Marks every unread notification of the logged-in user as read.
exports.markAllRead = async (req, res, next) => {
  try {
    const [result] = await db.query(
      `UPDATE notifications
       SET is_read = TRUE
       WHERE user_id = ? AND is_read = FALSE`,
      [req.user.id]
    );

    res.json({
      message: 'Notifications marked as read',
      updated: result.affectedRows,
    });
  } catch (error) {
    next(error);
  }
};