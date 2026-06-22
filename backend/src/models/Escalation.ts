import mongoose, { Schema, Document } from 'mongoose';

export interface IEscalation extends Document {
  complaintId: mongoose.Types.ObjectId;
  escalatedFrom: mongoose.Types.ObjectId;
  escalatedTo: mongoose.Types.ObjectId;
  reason: string;
  level: number;
  createdAt: Date;
}

const EscalationSchema = new Schema<IEscalation>({
  complaintId: { type: Schema.Types.ObjectId, ref: 'Complaint', required: true },
  escalatedFrom: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  escalatedTo: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  reason: { type: String, required: true },
  level: { type: Number, default: 1 },
}, { timestamps: { createdAt: true, updatedAt: false } });

EscalationSchema.index({ complaintId: 1 });
EscalationSchema.index({ escalatedTo: 1 });
EscalationSchema.index({ level: 1 });

export const Escalation = mongoose.model<IEscalation>('Escalation', EscalationSchema);
