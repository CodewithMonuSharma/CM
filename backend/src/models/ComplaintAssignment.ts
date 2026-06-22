import mongoose, { Schema, Document } from 'mongoose';

export interface IComplaintAssignment extends Document {
  complaintId: mongoose.Types.ObjectId;
  assignedBy: mongoose.Types.ObjectId;
  assignedTo: mongoose.Types.ObjectId;
  assignedAt: Date;
  remarks?: string;
}

const ComplaintAssignmentSchema = new Schema<IComplaintAssignment>({
  complaintId: { type: Schema.Types.ObjectId, ref: 'Complaint', required: true },
  assignedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  assignedAt: { type: Date, default: Date.now },
  remarks: { type: String },
});

ComplaintAssignmentSchema.index({ complaintId: 1 });
ComplaintAssignmentSchema.index({ assignedTo: 1 });
ComplaintAssignmentSchema.index({ assignedAt: -1 });

export const ComplaintAssignment = mongoose.model<IComplaintAssignment>('ComplaintAssignment', ComplaintAssignmentSchema);
