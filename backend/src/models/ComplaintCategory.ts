import mongoose, { Schema, Document } from 'mongoose';

export interface IComplaintCategory extends Document {
  categoryName: string;
  description?: string;
  departmentId: mongoose.Types.ObjectId;
  priorityDefault: 'low' | 'medium' | 'high' | 'critical';
  isActive: boolean;
}

const ComplaintCategorySchema = new Schema<IComplaintCategory>({
  categoryName: { type: String, required: true, trim: true },
  description: { type: String },
  departmentId: { type: Schema.Types.ObjectId, ref: 'Department', required: true },
  priorityDefault: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  isActive: { type: Boolean, default: true },
});

ComplaintCategorySchema.index({ categoryName: 1 });
ComplaintCategorySchema.index({ departmentId: 1 });

export const ComplaintCategory = mongoose.model<IComplaintCategory>('ComplaintCategory', ComplaintCategorySchema);
