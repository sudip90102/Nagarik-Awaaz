import { Client } from 'pg';
import * as dotenv from 'dotenv';
dotenv.config();

const client = new Client({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT || '5432')
});
client.connect().then(async () => {
    try {
        await client.query(`
            INSERT INTO categories (id, name, description) VALUES 
            (1, 'Garbage & waste', ''), 
            (2, 'Broken roads & potholes', ''), 
            (3, 'Water supply problems', ''), 
            (4, 'Street light issues', ''), 
            (5, 'Drainage & sanitation', ''), 
            (6, 'Other public grievances', '') 
            ON CONFLICT DO NOTHING;
        `);
        console.log("Categories seeded.");

        // Seed Wards 1 to 29 to satisfy foreign key constraints
        for (let i = 1; i <= 29; i++) {
            await client.query(`
                INSERT INTO wards (id, ward_number, name) 
                VALUES ($1, $2, $3) 
                ON CONFLICT DO NOTHING;
            `, [i, i, `Ward ${i}`]);
        }
        console.log("Wards seeded.");
    } catch (err: any) {
        console.error("DB error:", err.message);
    }
    process.exit(0);
});
