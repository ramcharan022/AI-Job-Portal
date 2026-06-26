import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ['unread', 'read'],
      default: 'unread',
    },
    type: {
      type: String,
      enum: ['info', 'application', 'interview', 'job_alert'],
      default: 'info',
    },
  },
  { timestamps: true }
);

const Notification = mongoose.model('Notification', notificationSchema);
export default Notification;
