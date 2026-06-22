import mongoose, { Schema, Document } from 'mongoose';

export interface INotification extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  message: string;
  type: 'complaint_created' | 'complaint_assigned' | 'status_updated' | 'complaint_resolved' | 'escalation_triggered' | 'general';
  isRead: boolean;
  relatedComplaintId?: mongoose.Types.ObjectId;
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['complaint_created', 'complaint_assigned', 'status_updated', 'complaint_resolved', 'escalation_triggered', 'general'], default: 'general' },
  isRead: { type: Boolean, default: false },
  relatedComplaintId: { type: Schema.Types.ObjectId, ref: 'Complaint' },
}, { timestamps: { createdAt: true, updatedAt: false } });

NotificationSchema.index({ userId: 1 });
NotificationSchema.index({ isRead: 1 });
NotificationSchema.index({ createdAt: -1 });

export const Notification = mongoose.model<INotification>('Notification', NotificationSchema);
