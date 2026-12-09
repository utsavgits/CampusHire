require('dotenv').config();

const app = require('./src/app');
const db = require('./src/config/db');

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    await db.query('SELECT 1');

    console.log('MySQL connected');

    app.listen(PORT, () => {
      console.log(`CampusHire API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to connect to MySQL:', error.message);
    process.exit(1);
  }
})();