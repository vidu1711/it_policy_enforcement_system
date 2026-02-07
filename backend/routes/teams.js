/**
 * Team routes - Admin creates teams; assign lead & members
 * Progress computed from tasks (or cached on team)
 */
import express from 'express';
import Team from '../models/Team.js';
import User from '../models/User.js';
import Task from '../models/Task.js';
import { protect } from '../middleware/auth.js';
import { requireAdmin, requireRole } from '../middleware/roleCheck.js';

const router = express.Router();

// Compute team progress from tasks
async function computeTeamProgress(teamId) {
  const tasks = await Task.find({ team: teamId });
  if (tasks.length === 0) return 0;
  const sum = tasks.reduce((a, t) => a + (t.progress || 0), 0);
  return Math.round(sum / tasks.length);
}

router.get('/', protect, async (req, res) => {
  try {
    if (req.user.role === 'admin') {
      const teams = await Team.find({}).populate('project').populate('teamLead', 'name username').populate('members', 'name username');
      return res.json(teams);
    }
    if (req.user.role === 'teamlead' || req.user.role === 'member') {
      if (!req.user.team) return res.json([]);
      const team = await Team.findById(req.user.team)
        .populate('project')
        .populate('teamLead', 'name username')
        .populate('members', 'name username');
      return res.json(team ? [team] : []);
    }
    res.json([]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const team = await Team.findById(req.params.id).populate('project').populate('teamLead').populate('members');
    if (!team) return res.status(404).json({ message: 'Team not found' });
    if (req.user.role !== 'admin' && req.user.team?.toString() !== team._id.toString())
      return res.status(403).json({ message: 'Access denied' });
    const progress = await computeTeamProgress(team._id);
    team.progress = progress;
    await team.save();
    res.json(team);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', protect, requireAdmin, async (req, res) => {
  try {
    const { name, projectId, teamLeadId, memberIds } = req.body;
    if (!name || !projectId || !teamLeadId) return res.status(400).json({ message: 'Name, projectId, teamLeadId required' });
    const team = await Team.create({
      name,
      project: projectId,
      teamLead: teamLeadId,
      members: memberIds || [],
    });
    await User.findByIdAndUpdate(teamLeadId, { team: team._id, project: projectId });
    for (const id of team.members) {
      await User.findByIdAndUpdate(id, { team: team._id, project: projectId });
    }
    const t = await Team.findById(team._id).populate('project').populate('teamLead').populate('members');
    res.status(201).json(t);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', protect, requireAdmin, async (req, res) => {
  try {
    const { name, teamLeadId, memberIds } = req.body;
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ message: 'Team not found' });
    if (name !== undefined) team.name = name;
    if (teamLeadId !== undefined) {
      await User.updateMany({ team: team._id, role: 'teamlead' }, { $unset: { team: 1, project: 1 } });
      team.teamLead = teamLeadId;
      await User.findByIdAndUpdate(teamLeadId, { team: team._id, project: team.project });
    }
    if (memberIds !== undefined) {
      await User.updateMany({ team: team._id, role: 'member' }, { $unset: { team: 1, project: 1 } });
      team.members = memberIds;
      for (const id of memberIds) {
        await User.findByIdAndUpdate(id, { team: team._id, project: team.project });
      }
    }
    await team.save();
    const progress = await computeTeamProgress(team._id);
    team.progress = progress;
    await team.save();
    const t = await Team.findById(team._id).populate('project').populate('teamLead').populate('members');
    res.json(t);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update team progress (Team Lead only - validation; actual progress comes from tasks)
router.patch('/:id/progress', protect, requireRole(['admin', 'teamlead']), async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) return res.status(404).json({ message: 'Team not found' });
    if (req.user.role === 'teamlead' && team.teamLead.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Only this team lead can update' });
    const progress = await computeTeamProgress(team._id);
    team.progress = progress;
    await team.save();
    res.json(team);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
