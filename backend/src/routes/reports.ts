import { Router, Request, Response } from 'express';
import multer from 'multer';
import rateLimit from 'express-rate-limit';
import sharp from 'sharp';
import fs from 'fs/promises';
import path from 'path';
import { query } from '../db';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { sendSMS } from '../utils/sms';

const router = Router();
const upload = multer({ dest: 'uploads/' });

// Anti-spam rate limiting for report submissions
const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 3, // Limit each IP to 3 reports per windowMs
  message: { error: 'Too many reports submitted from this IP, please try again after 15 minutes' }
});

// Public API: Get all active reports for the status board
router.get('/public', async (req: Request, res: Response) => {
  try {
    const result = await query(`
      SELECT r.id, c.name as category_name, r.description, r.photo_url, r.status, r.created_at, r.rejection_reason,
             r.upvotes, (SELECT count(*)::int FROM comments WHERE report_id = r.id) as comments_count,
             ST_Y(r.location) as lat, ST_X(r.location) as lng
      FROM reports r
      JOIN categories c ON r.category_id = c.id
      ORDER BY r.created_at DESC
      LIMIT 50
    `);
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Upvote a report (Public)
router.post('/:id/upvote', async (req: Request, res: Response) => {
  try {
    const result = await query('UPDATE reports SET upvotes = COALESCE(upvotes, 0) + 1 WHERE id = $1 RETURNING upvotes', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Report not found' });
    res.json({ upvotes: result.rows[0].upvotes });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get comments for a report
router.get('/:id/comments', async (req: Request, res: Response) => {
  try {
    const result = await query('SELECT * FROM comments WHERE report_id = $1 ORDER BY created_at ASC', [req.params.id]);
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Add a comment to a report
router.post('/:id/comments', async (req: Request, res: Response) => {
  const { body } = req.body;
  if (!body || body.trim() === '') return res.status(400).json({ error: 'Comment body required' });
  try {
    const result = await query('INSERT INTO comments (report_id, body) VALUES ($1, $2) RETURNING *', [req.params.id, body.trim()]);
    res.status(201).json(result.rows[0]);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Submit a new report (Citizen facing)
router.post('/', submitLimiter, upload.single('photo'), async (req: Request, res: Response) => {
  const { categoryId, description, phone, latitude, longitude, ward_id: manualWardId } = req.body;
  const photo = req.file;

  if (!photo || !categoryId || !phone || (!latitude && !manualWardId)) {
    return res.status(400).json({ error: 'Missing required fields: Provide GPS or Ward.' });
  }

  try {
    let final_ward_id = 1; // Fallback

    if (manualWardId) {
      final_ward_id = parseInt(manualWardId);
    } else if (latitude && longitude) {
      // 1. PostGIS query to find which ward this GPS point belongs to
      const wardQuery = await query(`
        SELECT id FROM wards 
        WHERE ST_Contains(geom, ST_SetSRID(ST_MakePoint($1, $2), 4326))
      `, [longitude, latitude]);
      
      if (wardQuery.rows.length > 0) {
        final_ward_id = wardQuery.rows[0].id;
      }
    }

    // 2. Image Compression & Storage Preparation
    const optimizedFilename = `optimized-${photo.filename}.webp`;
    const optimizedPath = path.join('uploads', optimizedFilename);
    
    // Compress and convert image to WebP (mimicking production cloud pipeline like Cloudinary)
    await sharp(photo.path)
      .resize({ width: 800, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(optimizedPath);
      
    // Delete the original raw upload to save space
    await fs.unlink(photo.path).catch(console.error);

    const finalPhotoUrl = `uploads/${optimizedFilename}`;

    // 3. Insert the report
    const sql = `
      INSERT INTO reports (category_id, ward_id, reporter_phone, description, photo_url, location)
      VALUES ($1, $2, $3, $4, $5, ${latitude && longitude ? 'ST_SetSRID(ST_MakePoint($6, $7), 4326)' : 'NULL'})
      RETURNING id, status
    `;
    const params = latitude && longitude 
      ? [categoryId, final_ward_id, phone, description, finalPhotoUrl, longitude, latitude]
      : [categoryId, final_ward_id, phone, description, finalPhotoUrl];
      
    const result = await query(sql, params);

    // 3. Send SMS confirmation using Sparrow SMS API
    await sendSMS(phone, `Nagarik Awaaz: Your report has been received and routed to Ward ${final_ward_id}.`);

    res.status(201).json({ message: 'Report submitted successfully', report: result.rows[0] });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Staff API: Get reports assigned to their ward
router.get('/ward', authenticateToken, async (req: AuthRequest, res: Response) => {
  const wardId = req.user?.ward_id;
  if (!wardId) return res.status(403).json({ error: 'Staff user is not assigned to any ward' });

  try {
    const result = await query(`
      SELECT r.*, c.name as category_name
      FROM reports r
      JOIN categories c ON r.category_id = c.id
      WHERE r.ward_id = $1
      ORDER BY r.created_at DESC
    `, [wardId]);
    res.json(result.rows);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Staff API: Update status (Acknowledge, Reject)
router.put('/:id/status', authenticateToken, async (req: AuthRequest, res: Response) => {
  const reportId = req.params.id;
  const { status, rejection_reason } = req.body;
  const wardId = req.user?.ward_id;

  try {
    // Verify the report belongs to this staff's ward
    const check = await query('SELECT ward_id, reporter_phone FROM reports WHERE id = $1', [reportId]);
    if (check.rows.length === 0) return res.status(404).json({ error: 'Report not found' });
    if (check.rows[0].ward_id !== wardId) return res.status(403).json({ error: 'Unauthorized to update this report' });

    await query(`
      UPDATE reports 
      SET status = $1, rejection_reason = $2, updated_at = CURRENT_TIMESTAMP
      WHERE id = $3
    `, [status, rejection_reason || null, reportId]);

    // Send SMS update
    await sendSMS(check.rows[0].reporter_phone, `Nagarik Awaaz: Your report status is now ${status.replace('_', ' ')}.`);

    res.json({ message: 'Status updated successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Staff API: Resolve report with proof photo
router.post('/:id/resolve', authenticateToken, upload.single('resolution_photo'), async (req: AuthRequest, res: Response) => {
  const reportId = req.params.id;
  const resolutionPhoto = req.file;
  const wardId = req.user?.ward_id;

  if (!resolutionPhoto) return res.status(400).json({ error: 'Resolution proof photo is required' });

  try {
    const check = await query('SELECT ward_id, reporter_phone FROM reports WHERE id = $1', [reportId]);
    if (check.rows.length === 0) return res.status(404).json({ error: 'Report not found' });
    if (check.rows[0].ward_id !== wardId) return res.status(403).json({ error: 'Unauthorized' });

    const optimizedFilename = `resolved-${resolutionPhoto.filename}.webp`;
    const optimizedPath = path.join('uploads', optimizedFilename);
    
    await sharp(resolutionPhoto.path)
      .resize({ width: 800, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(optimizedPath);
      
    await fs.unlink(resolutionPhoto.path).catch(console.error);

    const finalPhotoUrl = `uploads/${optimizedFilename}`;

    await query(`
      UPDATE reports 
      SET status = 'resolved', resolution_photo_url = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
    `, [finalPhotoUrl, reportId]);

    await sendSMS(check.rows[0].reporter_phone, 'Nagarik Awaaz: Your report has been resolved! Check the public board for proof.');
    res.json({ message: 'Report resolved successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
