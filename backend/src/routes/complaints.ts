import { Router, Response } from 'express';
import { Complaint } from '../models/Complaint';
import { ComplaintHistory } from '../models/ComplaintHistory';
import { ComplaintAssignment } from '../models/ComplaintAssignment';
import { Notification } from '../models/Notification';
import { ComplaintCategory } from '../models/ComplaintCategory';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';
import { scoreComplaint } from '../services/aiPrioritization';

const router = Router();

// POST /api/complaints - Create complaint (public or citizen)
router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, categoryId, locationAddress, latitude, longitude, district, citizenPhone, images } = req.body;

    if (!title || !description || !categoryId) {
      return res.status(400).json({ success: false, message: 'Title, description, and category are required' });
    }

    const category = await ComplaintCategory.findById(categoryId).populate('departmentId');
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });

    // Allow anonymous submission (citizenId from auth or from body)
    const citizenId = req.user?.userId || req.body.citizenId;
    if (!citizenId) return res.status(400).json({ success: false, message: 'Citizen ID required' });

    const slaDue = new Date();
    const slaHours: Record<string, number> = { critical: 4, high: 24, medium: 72, low: 168 };
    slaDue.setHours(slaDue.getHours() + (slaHours[category.priorityDefault] || 72));

    const complaint = await Complaint.create({
      title,
      description,
      citizenId,
      citizenPhone,
      categoryId,
      departmentId: category.departmentId,
      priority: category.priorityDefault,
      status: 'open',
      locationAddress,
      latitude,
      longitude,
      district,
      images: images || [],
      currentSlaDueDate: slaDue,
    });

    await ComplaintHistory.create({
      complaintId: complaint._id,
      actionType: 'CREATED',
      newStatus: 'open',
      actorId: citizenId,
      remarks: 'Complaint submitted by citizen',
    });

    // ── AI PRIORITIZATION ──────────────────────────────────────────────────
    // Run async so response is not delayed — fires after reply is sent
    setImmediate(async () => {
      try {
        const aiResult = await scoreComplaint(
          title,
          description,
          category.priorityDefault,
          typeof latitude === 'number' ? latitude : undefined,
          typeof longitude === 'number' ? longitude : undefined,
          (images && images.length > 0),
        );
        complaint.urgencyScore = aiResult.urgencyScore;
        complaint.aiReasoning = aiResult.reasoning;
        complaint.aiAnalyzedAt = new Date();
        // Override priority only if AI deems it MORE severe
        const priorityOrder = ['low', 'medium', 'high', 'critical'];
        if (priorityOrder.indexOf(aiResult.priority) > priorityOrder.indexOf(complaint.priority)) {
          complaint.priority = aiResult.priority;
        }
        await complaint.save();
      } catch (e) {
        // Non-fatal: AI analysis failure does not break submission
        console.error('AI prioritization failed:', e);
      }
    });
    // ──────────────────────────────────────────────────────────────────────

    return res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      data: { complaint },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error', error: err });
  }
});

// GET /api/complaints/track - Public tracking by ticket + phone
router.get('/track', async (req: AuthRequest, res: Response) => {
  try {
    const { ticketNumber, phone } = req.query;
    if (!ticketNumber) return res.status(400).json({ success: false, message: 'Ticket number required' });

    const query: any = { ticketNumber };
    if (phone) query.citizenPhone = phone;

    const complaint = await Complaint.findOne(query)
      .populate('categoryId', 'categoryName')
      .populate('departmentId', 'name')
      .populate('assignedOfficerId', 'fullName phone');

    if (!complaint) return res.status(404).json({ success: false, message: 'No complaint found with this ticket number' });

    const history = await ComplaintHistory.find({ complaintId: complaint._id })
      .populate('actorId', 'fullName role')
      .sort({ createdAt: 1 });

    return res.json({ success: true, data: { complaint, history } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/complaints - List (role-based filtering)
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { role, userId, departmentId } = req.user!;
    const { status, priority, page = 1, limit = 20, search } = req.query;

    let filter: any = {};
    if (role === 'citizen') filter.citizenId = userId;
    else if (role === 'officer') filter.assignedOfficerId = userId;
    else if (role === 'manager') filter.departmentId = departmentId;
    // cm_office and super_admin see all

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { ticketNumber: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [complaints, total] = await Promise.all([
      Complaint.find(filter)
        .populate('categoryId', 'categoryName')
        .populate('departmentId', 'name')
        .populate('assignedOfficerId', 'fullName')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Complaint.countDocuments(filter),
    ]);

    return res.json({ success: true, data: { complaints, total, page: Number(page), totalPages: Math.ceil(total / Number(limit)) } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/complaints/:id
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const complaint = await Complaint.findById(req.params.id)
      .populate('categoryId', 'categoryName')
      .populate('departmentId', 'name contactEmail')
      .populate('assignedOfficerId', 'fullName phone email')
      .populate('citizenId', 'fullName phone email');

    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    const { role, userId } = req.user!;
    if (role === 'citizen' && complaint.citizenId._id.toString() !== userId) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const history = await ComplaintHistory.find({ complaintId: complaint._id })
      .populate('actorId', 'fullName role')
      .sort({ createdAt: 1 });

    return res.json({ success: true, data: { complaint, history } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/complaints/:id - Update status / assign
router.put('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { status, assignedOfficerId, remarks, priority } = req.body;
    const { role, userId } = req.user!;

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    const previousStatus = complaint.status;
    const updates: any = {};

    if (status) {
      const allowedTransitions: Record<string, string[]> = {
        officer: ['in_progress', 'resolved'],
        manager: ['assigned', 'in_progress', 'resolved', 'reopened'],
        cm_office: [],
        super_admin: ['open', 'assigned', 'in_progress', 'resolved', 'reopened', 'closed'],
        citizen: ['reopened'],
      };

      if (!allowedTransitions[role]?.includes(status)) {
        return res.status(403).json({ success: false, message: `You cannot set status to ${status}` });
      }
      updates.status = status;
    }

    if (assignedOfficerId && ['manager', 'super_admin'].includes(role)) {
      updates.assignedOfficerId = assignedOfficerId;
      updates.status = 'assigned';

      await ComplaintAssignment.create({
        complaintId: complaint._id,
        assignedBy: userId,
        assignedTo: assignedOfficerId,
        remarks,
      });

      await Notification.create({
        userId: assignedOfficerId,
        title: 'New Complaint Assigned',
        message: `Complaint ${complaint.ticketNumber} has been assigned to you.`,
        type: 'complaint_assigned',
        relatedComplaintId: complaint._id,
      });
    }

    if (priority && ['manager', 'super_admin'].includes(role)) {
      updates.priority = priority;
    }

    Object.assign(complaint, updates);
    await complaint.save();

    await ComplaintHistory.create({
      complaintId: complaint._id,
      actionType: status ? 'STATUS_CHANGED' : 'UPDATED',
      previousStatus,
      newStatus: complaint.status,
      actorId: userId,
      remarks,
    });

    return res.json({ success: true, message: 'Complaint updated successfully', data: { complaint } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/complaints/:id/verify - Citizen verification
router.post('/:id/verify', authenticate, authorize('citizen'), async (req: AuthRequest, res: Response) => {
  try {
    const { isVerified, feedback } = req.body;
    const { userId } = req.user!;

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });
    if (complaint.citizenId.toString() !== userId) return res.status(403).json({ success: false, message: 'Access denied' });
    if (complaint.status !== 'resolved') return res.status(400).json({ success: false, message: 'Complaint is not in resolved state' });

    const newStatus = isVerified ? 'closed' : 'reopened';
    complaint.status = newStatus;
    await complaint.save();

    await ComplaintHistory.create({
      complaintId: complaint._id,
      actionType: isVerified ? 'VERIFIED_CLOSED' : 'REOPENED',
      previousStatus: 'resolved',
      newStatus,
      actorId: userId,
      remarks: feedback || (isVerified ? 'Citizen verified resolution' : 'Citizen rejected resolution'),
    });

    return res.json({ success: true, message: isVerified ? 'Complaint closed successfully' : 'Complaint reopened', data: { complaint } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// POST /api/complaints/:id/ai-analyze - Re-run AI scoring on demand (manager/admin)
router.post('/:id/ai-analyze', authenticate, authorize('manager', 'super_admin', 'cm_office'), async (req: AuthRequest, res: Response) => {
  try {
    const complaint = await Complaint.findById(req.params.id).populate('categoryId', 'priorityDefault');
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    const cat = complaint.categoryId as any;
    const aiResult = await scoreComplaint(
      complaint.title,
      complaint.description,
      cat?.priorityDefault ?? 'medium',
      complaint.latitude,
      complaint.longitude,
      (complaint.images?.length ?? 0) > 0,
    );

    complaint.urgencyScore = aiResult.urgencyScore;
    complaint.aiReasoning = aiResult.reasoning;
    complaint.aiAnalyzedAt = new Date();
    complaint.priority = aiResult.priority;
    await complaint.save();

    return res.json({ success: true, message: 'AI analysis complete', data: { aiResult, complaint } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
