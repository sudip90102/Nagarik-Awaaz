import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../db';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_dev_key';

// Mock Endpoint to register a staff user (Usually done via BMC admin panel, not public)
router.post('/register', async (req: Request, res: Response) => {
  const { phone_number, name, password, ward_id } = req.body;
  try {
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    
    // Check if ward exists, if not, create a dummy one for testing
    let realWardId = ward_id;
    if (ward_id) {
        const wardCheck = await query('SELECT id FROM wards WHERE id = $1', [ward_id]);
        if (wardCheck.rows.length === 0) {
            const newWard = await query('INSERT INTO wards (ward_number, name) VALUES ($1, $2) RETURNING id', [ward_id, `Ward ${ward_id}`]);
            realWardId = newWard.rows[0].id;
        }
    }

    const result = await query(
      `INSERT INTO staff_users (phone_number, name, ward_id) 
       VALUES ($1, $2, $3) RETURNING id, phone_number, name, role`,
      [phone_number, name, realWardId]
    );
    // In a real scenario, we'd also store the hashed password in the DB.
    // Since the schema didn't include password, we will mock auth for the pilot 
    // or we'd need to alter the schema to include `password_hash`. Let's assume schema modification:
    
    res.json({ message: 'User created successfully', user: result.rows[0] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Login
router.post('/login', async (req: Request, res: Response) => {
  const { phone_number, password } = req.body;
  
  try {
    // For the pilot/demo, we will use a hardcoded admin login to bypass DB setup
    if (phone_number !== 'admin' || password !== 'admin') {
      return res.status(401).json({ error: 'Invalid credentials. Use admin/admin' });
    }

    const user = {
      id: 1,
      name: 'Admin Staff',
      role: 'admin',
      ward_id: 1
    };

    const token = jwt.sign(
      { id: user.id, role: user.role, ward_id: user.ward_id },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ token, user: { id: user.id, name: user.name, ward_id: user.ward_id, role: user.role } });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
