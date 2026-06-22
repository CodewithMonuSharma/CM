import { Router, Response } from 'express';
import { Complaint } from '../models/Complaint';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { scoreComplaint } from '../services/aiPrioritization';

const router = Router();

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/ai/preview  (public — no auth required)
// Lightweight AI analysis for the complaint submission form
// ─────────────────────────────────────────────────────────────────────────────
router.post('/preview', async (req: any, res: Response) => {
  try {
    const { title = '', description = '', categoryPriority = 'medium' } = req.body;
    if (!title && !description) {
      return res.status(400).json({ success: false, message: 'Title or description required' });
    }
    const result = await scoreComplaint(title, description, categoryPriority);
    return res.json({ success: true, data: result });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'AI analysis failed' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/ai/urgent  (CM office, super admin)
// Returns top 20 complaints ranked by urgencyScore descending
// ─────────────────────────────────────────────────────────────────────────────
router.get('/urgent', authenticate, authorize('cm_office', 'super_admin', 'manager'), async (req: AuthRequest, res: Response) => {
  try {
    const complaints = await Complaint.find({
      urgencyScore: { $exists: true },
      status: { $nin: ['resolved', 'closed'] },
    })
      .sort({ urgencyScore: -1 })
      .limit(20)
      .populate('categoryId', 'categoryName')
      .populate('departmentId', 'name')
      .populate('citizenId', 'fullName');

    return res.json({ success: true, data: { complaints } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/ai/stats  (CM office, super admin)
// Priority distribution and AI coverage stats
// ─────────────────────────────────────────────────────────────────────────────
router.get('/stats', authenticate, authorize('cm_office', 'super_admin', 'manager'), async (req: AuthRequest, res: Response) => {
  try {
    const [totalAnalyzed, critical, high, medium, low, unscored, avgScore] = await Promise.all([
      Complaint.countDocuments({ urgencyScore: { $exists: true } }),
      Complaint.countDocuments({ urgencyScore: { $exists: true }, priority: 'critical' }),
      Complaint.countDocuments({ urgencyScore: { $exists: true }, priority: 'high' }),
      Complaint.countDocuments({ urgencyScore: { $exists: true }, priority: 'medium' }),
      Complaint.countDocuments({ urgencyScore: { $exists: true }, priority: 'low' }),
      Complaint.countDocuments({ urgencyScore: { $exists: false } }),
      Complaint.aggregate([
        { $match: { urgencyScore: { $exists: true } } },
        { $group: { _id: null, avg: { $avg: '$urgencyScore' } } },
      ]),
    ]);

    return res.json({
      success: true,
      data: {
        totalAnalyzed,
        unscored,
        avgUrgencyScore: avgScore[0]?.avg ? Math.round(avgScore[0].avg) : 0,
        distribution: { critical, high, medium, low },
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/ai/bulk-analyze  (super admin only)
// Re-scores all complaints that lack an urgencyScore
// ─────────────────────────────────────────────────────────────────────────────
router.post('/bulk-analyze', authenticate, authorize('super_admin'), async (req: AuthRequest, res: Response) => {
  try {
    const unscored = await Complaint.find({ urgencyScore: { $exists: false } })
      .populate('categoryId', 'priorityDefault');

    let processed = 0;
    for (const c of unscored) {
      const cat = c.categoryId as any;
      const result = await scoreComplaint(
        c.title,
        c.description,
        cat?.priorityDefault ?? 'medium',
        c.latitude,
        c.longitude,
        (c.images?.length ?? 0) > 0,
      );
      c.urgencyScore = result.urgencyScore;
      c.aiReasoning = result.reasoning;
      c.priority = result.priority;
      c.aiAnalyzedAt = new Date();
      await c.save();
      processed++;
    }

    return res.json({ success: true, data: { processed } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
