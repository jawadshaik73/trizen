import mongoose, { Document, Schema } from 'mongoose';

export type NotificationType =
  | 'welcome'
  | 'application_submitted'
  | 'under_review'
  | 'approved'
  | 'rejected';

export interface INotificationLog extends Document {
  userId: mongoose.Types.ObjectId;
  recipientEmail: string;
  type: NotificationType;
  subject: string;
  bodyPreview: string;
  deliveryChannel: 'smtp' | 'in_app_fallback';
  deliveryStatus: 'sent' | 'logged' | 'failed';
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const notificationLogSchema = new Schema<INotificationLog>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    recipientEmail: { type: String, required: true, lowercase: true, trim: true },
    type: {
      type: String,
      enum: ['welcome', 'application_submitted', 'under_review', 'approved', 'rejected'],
      required: true,
    },
    subject: { type: String, required: true },
    bodyPreview: { type: String, required: true },
    deliveryChannel: {
      type: String,
      enum: ['smtp', 'in_app_fallback'],
      default: 'in_app_fallback',
    },
    deliveryStatus: {
      type: String,
      enum: ['sent', 'logged', 'failed'],
      default: 'logged',
    },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const NotificationLog = mongoose.model<INotificationLog>(
  'NotificationLog',
  notificationLogSchema
);
