require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function migrate() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf8');

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true,
    ssl:
      process.env.DB_SSL === 'true'
        ? {
            rejectUnauthorized: true,
          }
        : undefined,
  });

  await connection.query(schema);
  await connection.end();

  console.log('Database migration complete.');
}

migrate().catch((error) => {
  console.error('Database migration failed:', error);
  process.exit(1);
});