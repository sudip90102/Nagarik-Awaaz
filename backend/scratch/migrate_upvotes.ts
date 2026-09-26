import { query } from '../src/db';

async function migrate() {
  try {
    await query(`ALTER TABLE reports ADD COLUMN IF NOT EXISTS upvotes INTEGER DEFAULT 0;`);
    console.log('Added upvotes column.');

    await query(`
      CREATE TABLE IF NOT EXISTS comments (
        id SERIAL PRIMARY KEY,
        report_id INTEGER REFERENCES reports(id) ON DELETE CASCADE,
        body TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('Created comments table.');
  } catch (error) {
    console.error('Migration error:', error);
  } finally {
    process.exit(0);
  }
}

migrate();
