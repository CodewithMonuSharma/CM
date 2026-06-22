import { Router, Response } from 'express';
import { Department } from '../models/Department';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/departments
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const departments = await Department.find({ isActive: true }).sort({ name: 1 });
    return res.json({ success: true, data: { departments } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/departments
router.post('/', authenticate, authorize('super_admin'), async (req: AuthRequest, res: Response) => {
  try {
    const { name, description, contactEmail, contactPhone } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Department name required' });

    const dept = await Department.create({ name, description, contactEmail, contactPhone });
    return res.status(201).json({ success: true, data: { department: dept } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/departments/:id
router.put('/:id', authenticate, authorize('super_admin'), async (req: AuthRequest, res: Response) => {
  try {
    const dept = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!dept) return res.status(404).json({ success: false, message: 'Department not found' });
    return res.json({ success: true, data: { department: dept } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
