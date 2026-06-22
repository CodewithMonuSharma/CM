import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { AuditLog } from '../models/AuditLog';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/users - List users (admin/manager)
router.get('/', authenticate, authorize('super_admin', 'manager', 'cm_office'), async (req: AuthRequest, res: Response) => {
  try {
    const { role, department, page = 1, limit = 20, search } = req.query;
    const filter: any = {};
    if (role) filter.role = role;
    if (department) filter.departmentId = department;
    if (search) filter.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
    // Managers can only see officers in their dept
    if (req.user?.role === 'manager') {
      filter.role = 'officer';
      filter.departmentId = req.user.departmentId;
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find(filter, '-passwordHash')
        .populate('departmentId', 'name')
        .skip(skip).limit(Number(limit)),
      User.countDocuments(filter),
    ]);

    return res.json({ success: true, data: { users, total } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/users/audit-logs - Audit log viewer (admin only)
router.get('/audit-logs', authenticate, authorize('super_admin'), async (req: AuthRequest, res: Response) => {
  try {
    const { limit = 50, page = 1 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const [logs, total] = await Promise.all([
      AuditLog.find({})
        .populate('userId', 'fullName email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      AuditLog.countDocuments({}),
    ]);
    return res.json({ success: true, data: { logs, total } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/users/:id
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.params.id, '-passwordHash').populate('departmentId', 'name');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    return res.json({ success: true, data: { user } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/users - Create user (admin only)
router.post('/', authenticate, authorize('super_admin'), async (req: AuthRequest, res: Response) => {
  try {
    const { fullName, email, phone, password, role, departmentId } = req.body;
    if (!fullName || !email || !phone || !password || !role) {
      return res.status(400).json({ success: false, message: 'All fields required' });
    }

    const existing = await User.findOne({ $or: [{ email }, { phone }] });
    if (existing) return res.status(409).json({ success: false, message: 'Email or phone already exists' });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ fullName, email, phone, passwordHash, role, departmentId });

    return res.status(201).json({ success: true, data: { user: { ...user.toObject(), passwordHash: undefined } } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/users/:id
router.put('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { role, userId } = req.user!;
    if (role !== 'super_admin' && userId !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const { fullName, phone, departmentId, isActive } = req.body;
    const updates: any = {};
    if (fullName) updates.fullName = fullName;
    if (phone) updates.phone = phone;
    if (departmentId && role === 'super_admin') updates.departmentId = departmentId;
    if (typeof isActive === 'boolean' && role === 'super_admin') updates.isActive = isActive;

    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true, select: '-passwordHash' });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    return res.json({ success: true, data: { user } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
