import mongoose, { Schema, Document } from 'mongoose';

export interface IComplaintHistory extends Document {
  complaintId: mongoose.Types.ObjectId;
  actionType: string;
  previousStatus?: string;
  newStatus?: string;
  actorId: mongoose.Types.ObjectId;
  remarks?: string;
  createdAt: Date;
}

const ComplaintHistorySchema = new Schema<IComplaintHistory>({
  complaintId: { type: Schema.Types.ObjectId, ref: 'Complaint', required: true },
  actionType: { type: String, required: true },
  previousStatus: { type: String },
  newStatus: { type: String },
  actorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  remarks: { type: String },
}, { timestamps: { createdAt: true, updatedAt: false } });

ComplaintHistorySchema.index({ complaintId: 1 });
ComplaintHistorySchema.index({ createdAt: -1 });

export const ComplaintHistory = mongoose.model<IComplaintHistory>('ComplaintHistory', ComplaintHistorySchema);
