import mongoose, { Schema, Document } from 'mongoose';

export interface IEvidence extends Document {
  complaintId: mongoose.Types.ObjectId;
  beforeImages: string[];
  afterImages: string[];
  gpsLatitude?: number;
  gpsLongitude?: number;
  uploadedBy: mongoose.Types.ObjectId;
  notes?: string;
  createdAt: Date;
}

const EvidenceSchema = new Schema<IEvidence>({
  complaintId: { type: Schema.Types.ObjectId, ref: 'Complaint', required: true },
  beforeImages: [{ type: String }],
  afterImages: [{ type: String }],
  gpsLatitude: { type: Number },
  gpsLongitude: { type: Number },
  uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  notes: { type: String },
}, { timestamps: { createdAt: true, updatedAt: false } });

EvidenceSchema.index({ complaintId: 1 });
EvidenceSchema.index({ uploadedBy: 1 });

export const Evidence = mongoose.model<IEvidence>('Evidence', EvidenceSchema);
