
require('dotenv').config();
const mysql = require('mysql2/promise');

async function migrate() {
  let connection;

  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME || 'campushire',
      ssl:
        process.env.DB_SSL === 'true'
          ? { rejectUnauthorized: true }
          : undefined,
    });

    await connection.query(`
      CREATE TABLE IF NOT EXISTS password_resets (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        token_hash CHAR(64) NOT NULL UNIQUE,
        expires_at DATETIME NOT NULL,
        used_at DATETIME DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        CONSTRAINT fk_password_resets_user
          FOREIGN KEY (user_id)
          REFERENCES users(id)
          ON DELETE CASCADE,

        INDEX idx_password_resets_user (user_id),
        INDEX idx_password_resets_expiry (expires_at)
      ) ENGINE=InnoDB;
    `);

    console.log('Password reset table created successfully.');
  } catch (error) {
    console.error('Password reset migration failed:', error);
    process.exitCode = 1;
  } finally {
    if (connection) await connection.end();
  }
}

migrate();
