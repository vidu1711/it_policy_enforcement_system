/**
 * Team model - Belongs to a project; has one Team Lead and many Members
 * Progress is calculated from tasks (not stored directly; computed when needed)
 */
import mongoose from 'mongoose';

const teamSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
    teamLead: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    // Cached progress 0-100; updated when tasks change (or computed on read)
    progress: { type: Number, default: 0, min: 0, max: 100 },
  },
  { timestamps: true }
);

export default mongoose.model('Team', teamSchema);
