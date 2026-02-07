/**
 * Message model - Chat message; can include file (PDF, DOCX, images)
 * File stored on disk; path and metadata saved here
 */
import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    chat: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat', required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, trim: true, default: '' },
    // File attachment (uploaded in chat)
    file: {
      filename: String,
      originalName: String,
      path: String,
      mimeType: String,
      size: Number,
    },
  },
  { timestamps: true }
);

messageSchema.index({ chat: 1, createdAt: 1 });

export default mongoose.model('Message', messageSchema);
