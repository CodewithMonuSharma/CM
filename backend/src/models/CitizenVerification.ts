import mongoose, { Schema, Document } from 'mongoose';

export interface ICitizenVerification extends Document {
  complaintId: mongoose.Types.ObjectId;
  citizenId: mongoose.Types.ObjectId;
  isVerified: boolean;
  feedback?: string;
  verifiedAt: Date;
}

const CitizenVerificationSchema = new Schema<ICitizenVerification>({
  complaintId: { type: Schema.Types.ObjectId, ref: 'Complaint', required: true },
  citizenId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  isVerified: { type: Boolean, required: true },
  feedback: { type: String },
  verifiedAt: { type: Date, default: Date.now },
});

CitizenVerificationSchema.index({ complaintId: 1 });
CitizenVerificationSchema.index({ citizenId: 1 });

export const CitizenVerification = mongoose.model<ICitizenVerification>('CitizenVerification', CitizenVerificationSchema);
