import { Router, Response } from 'express';
import { Complaint } from '../models/Complaint';
import { Department } from '../models/Department';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = Router();

// GET /api/analytics/overview
router.get('/overview', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { role, departmentId } = req.user!;
    const matchFilter: any = {};
    if (role === 'manager' && departmentId) matchFilter.departmentId = departmentId;

    const [total, open, assigned, inProgress, resolved, closed, critical, reopened] = await Promise.all([
      Complaint.countDocuments(matchFilter),
      Complaint.countDocuments({ ...matchFilter, status: 'open' }),
      Complaint.countDocuments({ ...matchFilter, status: 'assigned' }),
      Complaint.countDocuments({ ...matchFilter, status: 'in_progress' }),
      Complaint.countDocuments({ ...matchFilter, status: 'resolved' }),
      Complaint.countDocuments({ ...matchFilter, status: 'closed' }),
      Complaint.countDocuments({ ...matchFilter, priority: 'critical' }),
      Complaint.countDocuments({ ...matchFilter, status: 'reopened' }),
    ]);

    const pending = open + assigned + inProgress + reopened;
    const resolutionRate = total > 0 ? Math.round(((resolved + closed) / total) * 100) : 0;

    // Monthly trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyTrend = await Complaint.aggregate([
      { $match: { ...matchFilter, createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          total: { $sum: 1 },
          resolved: { $sum: { $cond: [{ $in: ['$status', ['resolved', 'closed']] }, 1, 0] } },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    const slaBreached = await Complaint.countDocuments({
      ...matchFilter,
      currentSlaDueDate: { $lt: new Date() },
      status: { $nin: ['resolved', 'closed'] },
    });

    return res.json({
      success: true,
      data: { total, open, assigned, inProgress, resolved, closed, critical, reopened, pending, resolutionRate, slaBreached, monthlyTrend },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error', error: err });
  }
});

// GET /api/analytics/departments
router.get('/departments', authenticate, authorize('cm_office', 'super_admin', 'manager'), async (req: AuthRequest, res: Response) => {
  try {
    const departments = await Complaint.aggregate([
      {
        $group: {
          _id: '$departmentId',
          total: { $sum: 1 },
          resolved: { $sum: { $cond: [{ $in: ['$status', ['resolved', 'closed']] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $in: ['$status', ['open', 'assigned', 'in_progress', 'reopened']] }, 1, 0] } },
          critical: { $sum: { $cond: [{ $eq: ['$priority', 'critical'] }, 1, 0] } },
        },
      },
      {
        $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'department' },
      },
      { $unwind: '$department' },
      {
        $project: {
          name: '$department.name',
          total: 1,
          resolved: 1,
          pending: 1,
          critical: 1,
          resolutionRate: {
            $cond: [{ $gt: ['$total', 0] }, { $multiply: [{ $divide: ['$resolved', '$total'] }, 100] }, 0],
          },
        },
      },
      { $sort: { resolutionRate: -1 } },
    ]);

    return res.json({ success: true, data: { departments } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/analytics/heatmap
router.get('/heatmap', authenticate, authorize('cm_office', 'super_admin'), async (req: AuthRequest, res: Response) => {
  try {
    const { category, status, days = 30 } = req.query;
    const since = new Date();
    since.setDate(since.getDate() - Number(days));

    const matchFilter: any = { createdAt: { $gte: since }, latitude: { $exists: true }, longitude: { $exists: true } };
    if (category) matchFilter.categoryId = category;
    if (status) matchFilter.status = status;

    const points = await Complaint.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: '$district',
          count: { $sum: 1 },
          critical: { $sum: { $cond: [{ $eq: ['$priority', 'critical'] }, 1, 0] } },
          avgLat: { $avg: '$latitude' },
          avgLng: { $avg: '$longitude' },
        },
      },
      { $sort: { count: -1 } },
    ]);

    // Also return individual geo points
    const geoPoints = await Complaint.find(matchFilter, 'latitude longitude priority status ticketNumber title district')
      .limit(500);

    return res.json({ success: true, data: { districtSummary: points, geoPoints } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/analytics/reports
router.get('/reports', authenticate, authorize('cm_office', 'super_admin', 'manager'), async (req: AuthRequest, res: Response) => {
  try {
    const { type = 'daily' } = req.query;
    const now = new Date();
    let since = new Date();

    if (type === 'daily') since.setDate(now.getDate() - 1);
    else if (type === 'weekly') since.setDate(now.getDate() - 7);
    else if (type === 'monthly') since.setMonth(now.getMonth() - 1);

    const [submitted, resolved, escalated, byDept, byCategory, byPriority] = await Promise.all([
      Complaint.countDocuments({ createdAt: { $gte: since } }),
      Complaint.countDocuments({ updatedAt: { $gte: since }, status: { $in: ['resolved', 'closed'] } }),
      Complaint.countDocuments({ createdAt: { $gte: since }, status: 'reopened' }),
      Complaint.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: '$departmentId', count: { $sum: 1 } } },
        { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'dept' } },
        { $unwind: '$dept' },
        { $project: { name: '$dept.name', count: 1 } },
      ]),
      Complaint.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: '$categoryId', count: { $sum: 1 } } },
        { $lookup: { from: 'complaintcategories', localField: '_id', foreignField: '_id', as: 'cat' } },
        { $unwind: '$cat' },
        { $project: { name: '$cat.categoryName', count: 1 } },
      ]),
      Complaint.aggregate([
        { $match: { createdAt: { $gte: since } } },
        { $group: { _id: '$priority', count: { $sum: 1 } } },
      ]),
    ]);

    return res.json({
      success: true,
      data: { period: type, since, submitted, resolved, escalated, byDept, byCategory, byPriority },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
