import { query } from '../src/db';
const run = async () => {
    try {
        const check = await query('SELECT * FROM staff_users');
        console.log('Current users:', check.rows);
        
        const newWard = await query('INSERT INTO wards (ward_number, name) VALUES (1, \'Ward 1\') ON CONFLICT DO NOTHING RETURNING id');
        console.log('Ward:', newWard.rows);

        const res = await query('INSERT INTO staff_users (phone_number, name, role, ward_id) VALUES ($1, $2, $3, $4) RETURNING *', ['9800000000', 'Admin', 'admin', 1]);
        console.log('User created:', res.rows);
    } catch (e) {
        console.error('DB Error:', e);
    }
};
run();
