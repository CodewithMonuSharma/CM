import mongoose, { Schema, Document } from 'mongoose';

export interface IComplaint extends Document {
  ticketNumber: string;
  title: string;
  description: string;
  citizenId: mongoose.Types.ObjectId;
  citizenPhone?: string;
  categoryId: mongoose.Types.ObjectId;
  departmentId: mongoose.Types.ObjectId;
  assignedOfficerId?: mongoose.Types.ObjectId;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'assigned' | 'in_progress' | 'resolved' | 'reopened' | 'closed';
  locationAddress?: string;
  latitude?: number;
  longitude?: number;
  district?: string;
  images?: string[];
  currentSlaDueDate?: Date;
  // AI Prioritization fields
  urgencyScore?: number;      // 0-100 composite score
  aiReasoning?: string[];     // Human-readable AI reasoning bullets
  aiAnalyzedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ComplaintSchema = new Schema<IComplaint>({
  ticketNumber: { type: String, unique: true },
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  citizenId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  citizenPhone: { type: String },
  categoryId: { type: Schema.Types.ObjectId, ref: 'ComplaintCategory', required: true },
  departmentId: { type: Schema.Types.ObjectId, ref: 'Department', required: true },
  assignedOfficerId: { type: Schema.Types.ObjectId, ref: 'User' },
  priority: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  status: { type: String, enum: ['open', 'assigned', 'in_progress', 'resolved', 'reopened', 'closed'], default: 'open' },
  locationAddress: { type: String },
  latitude: { type: Number },
  longitude: { type: Number },
  district: { type: String },
  images: [{ type: String }],
  currentSlaDueDate: { type: Date },
  // AI Prioritization
  urgencyScore: { type: Number, min: 0, max: 100 },
  aiReasoning: [{ type: String }],
  aiAnalyzedAt: { type: Date },
}, { timestamps: true });

ComplaintSchema.pre('save', async function() {
  if (!this.ticketNumber) {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 900000) + 100000;
    this.ticketNumber = `CM-${year}-${random}`;
  }
});

ComplaintSchema.index({ citizenId: 1 });
ComplaintSchema.index({ departmentId: 1 });
ComplaintSchema.index({ assignedOfficerId: 1 });
ComplaintSchema.index({ status: 1 });
ComplaintSchema.index({ priority: 1 });
ComplaintSchema.index({ createdAt: -1 });
ComplaintSchema.index({ latitude: 1, longitude: 1 });
ComplaintSchema.index({ district: 1 });

export const Complaint = mongoose.model<IComplaint>('Complaint', ComplaintSchema);
