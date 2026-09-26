import { Pool } from 'pg';
const pool = new Pool({ user: 'postgres', host: 'localhost', database: 'nagarik_awaaz', password: 'postgres', port: 5432 });

async function seed() {
  try {
    console.log("Altering reports table to make location nullable...");
    await pool.query('ALTER TABLE reports ALTER COLUMN location DROP NOT NULL');

    console.log("Seeding categories...");
    const categories = [
      { id: 1, name: 'Garbage & waste', desc: 'Overflowing bins, illegal dumping, unmanaged waste in public areas.' },
      { id: 2, name: 'Broken roads & potholes', desc: 'Damaged roads, missing manhole covers, unsafe pedestrian paths.' },
      { id: 3, name: 'Water supply problems', desc: 'Leaking pipes, contaminated water, irregular water supply in your ward.' },
      { id: 4, name: 'Street light issues', desc: 'Non-functional street lights, dark public areas, electrical hazards.' },
      { id: 5, name: 'Drainage & sanitation', desc: 'Blocked drains, open sewage, flooding during monsoon season.' },
      { id: 6, name: 'Other public grievances', desc: 'Noise pollution, encroachment, unsafe construction, and more.' }
    ];

    for (const cat of categories) {
      await pool.query(`
        INSERT INTO categories (id, name, description)
        VALUES ($1, $2, $3)
        ON CONFLICT (id) DO NOTHING
      `, [cat.id, cat.name, cat.desc]);
    }
    
    // reset sequence
    await pool.query('SELECT setval(\'categories_id_seq\', (SELECT MAX(id) FROM categories))');

    console.log("Seeding wards...");
    for (let i = 1; i <= 29; i++) {
      await pool.query(`
        INSERT INTO wards (id, ward_number, name)
        VALUES ($1, $2, $3)
        ON CONFLICT (id) DO NOTHING
      `, [i, i, `Ward ${i}`]);
    }

    console.log("Database seeded successfully!");
  } catch (err) {
    console.error("Postgres Error:", err.message);
  } finally {
    process.exit();
  }
}
seed();
