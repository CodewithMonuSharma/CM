import { Router, Response } from 'express';
import { ComplaintCategory } from '../models/ComplaintCategory';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/categories
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const categories = await ComplaintCategory.find({ isActive: true })
      .populate('departmentId', 'name')
      .sort({ categoryName: 1 });
    return res.json({ success: true, data: { categories } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/categories
router.post('/', authenticate, authorize('super_admin'), async (req: AuthRequest, res: Response) => {
  try {
    const { categoryName, description, departmentId, priorityDefault } = req.body;
    if (!categoryName || !departmentId) {
      return res.status(400).json({ success: false, message: 'Category name and department required' });
    }
    const category = await ComplaintCategory.create({ categoryName, description, departmentId, priorityDefault });
    return res.status(201).json({ success: true, data: { category } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
