import { Router, Response } from 'express';
import { Escalation } from '../models/Escalation';
import { Complaint } from '../models/Complaint';
import { ComplaintHistory } from '../models/ComplaintHistory';
import { Notification } from '../models/Notification';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /api/escalations
router.post('/', authenticate, authorize('manager', 'super_admin'), async (req: AuthRequest, res: Response) => {
  try {
    const { complaintId, escalatedTo, reason } = req.body;

    const complaint = await Complaint.findById(complaintId);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    const prevEscalations = await Escalation.countDocuments({ complaintId });
    const escalation = await Escalation.create({
      complaintId,
      escalatedFrom: req.user!.userId,
      escalatedTo,
      reason,
      level: prevEscalations + 1,
    });

    await ComplaintHistory.create({
      complaintId,
      actionType: 'ESCALATED',
      actorId: req.user!.userId,
      remarks: reason,
    });

    await Notification.create({
      userId: escalatedTo,
      title: 'Complaint Escalated',
      message: `Complaint ${complaint.ticketNumber} has been escalated to you. Reason: ${reason}`,
      type: 'escalation_triggered',
      relatedComplaintId: complaint._id,
    });

    return res.status(201).json({ success: true, data: { escalation } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/escalations
router.get('/', authenticate, authorize('manager', 'super_admin', 'cm_office'), async (req: AuthRequest, res: Response) => {
  try {
    const escalations = await Escalation.find()
      .populate('complaintId', 'ticketNumber title status priority')
      .populate('escalatedFrom', 'fullName role')
      .populate('escalatedTo', 'fullName role')
      .sort({ createdAt: -1 });
    return res.json({ success: true, data: { escalations } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
