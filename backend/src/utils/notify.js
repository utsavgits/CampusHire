const db = require('../config/db');

async function notify(userId, message, link = null, conn = db) {
  await conn.query(
    'INSERT INTO notifications (user_id, message, link) VALUES (?, ?, ?)',
    [userId, message, link]
  );
}

module.exports = notify;