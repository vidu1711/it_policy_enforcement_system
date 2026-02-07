/**
 * Chat model - type: 'team' (team room) | 'private' (admin-teamlead)
 * Team chat: participants = team lead + members (via team ref)
 * Private chat: participants = [adminId, teamLeadId]
 */
import mongoose from 'mongoose';

const chatSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['team', 'private'], required: true },
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' }, // for type=team
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    // For private: [admin, teamlead] - only these two can access
  },
  { timestamps: true }
);

chatSchema.index({ type: 1, team: 1 }, { unique: true, sparse: true });
chatSchema.index({ type: 1, participants: 1 });

export default mongoose.model('Chat', chatSchema);
