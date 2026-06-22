import { Router, Response } from 'express';
import { Evidence } from '../models/Evidence';
import { Complaint } from '../models/Complaint';
import { ComplaintHistory } from '../models/ComplaintHistory';
import { authenticate, authorize, AuthRequest } from '../middleware/auth';

const router = Router();

// POST /api/evidence - Upload evidence
router.post('/', authenticate, authorize('officer', 'manager', 'super_admin'), async (req: AuthRequest, res: Response) => {
  try {
    const { complaintId, beforeImages, afterImages, gpsLatitude, gpsLongitude, notes } = req.body;

    const complaint = await Complaint.findById(complaintId);
    if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

    const evidence = await Evidence.create({
      complaintId,
      beforeImages: beforeImages || [],
      afterImages: afterImages || [],
      gpsLatitude,
      gpsLongitude,
      uploadedBy: req.user!.userId,
      notes,
    });

    await ComplaintHistory.create({
      complaintId,
      actionType: 'EVIDENCE_UPLOADED',
      actorId: req.user!.userId,
      remarks: notes || 'Evidence uploaded',
    });

    return res.status(201).json({ success: true, data: { evidence } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

// GET /api/evidence/:complaintId
router.get('/:complaintId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const evidence = await Evidence.find({ complaintId: req.params.complaintId })
      .populate('uploadedBy', 'fullName role')
      .sort({ createdAt: -1 });
    return res.json({ success: true, data: { evidence } });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;
