/**
 * Task routes - Admin assigns to Team Leads; Team Lead assigns to Members
 * Members can update progress only
 */
import express from 'express';
import Task from '../models/Task.js';
import Team from '../models/Team.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { requireAdmin, requireRole } from '../middleware/roleCheck.js';

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    if (req.user.role === 'admin') {
      const tasks = await Task.find({})
        .populate('project', 'name')
        .populate('team', 'name')
        .populate('assignee', 'name username')
        .populate('assignedBy', 'name username')
        .sort({ createdAt: -1 });
      return res.json(tasks);
    }
    if (req.user.role === 'teamlead') {
      const tasks = await Task.find({ team: req.user.team })
        .populate('project', 'name')
        .populate('team', 'name')
        .populate('assignee', 'name username')
        .populate('assignedBy', 'name username')
        .sort({ createdAt: -1 });
      return res.json(tasks);
    }
    if (req.user.role === 'member') {
      const tasks = await Task.find({ assignee: req.user._id })
        .populate('project', 'name')
        .populate('team', 'name')
        .populate('assignee', 'name username')
        .populate('assignedBy', 'name username')
        .sort({ createdAt: -1 });
      return res.json(tasks);
    }
    res.json([]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/', protect, requireRole(['admin', 'teamlead']), async (req, res) => {
  try {
    const { title, description, projectId, teamId, assigneeId, priority, deadline } = req.body;
    if (!title || !teamId || !assigneeId) return res.status(400).json({ message: 'Title, teamId, assigneeId required' });
    const team = await Team.findById(teamId).populate('project');
    if (!team) return res.status(404).json({ message: 'Team not found' });
    const projectIdRes = projectId || team.project?._id || team.project;
    if (req.user.role === 'teamlead' && team.teamLead.toString() !== req.user._id.toString())
      return res.status(403).json({ message: 'Only this team lead can assign tasks' });
    if (req.user.role === 'admin') {
      const assignee = await User.findById(assigneeId);
      if (!assignee || assignee.role !== 'teamlead') return res.status(400).json({ message: 'Admin can assign only to Team Leads' });
      if (assignee.team?.toString() !== teamId) return res.status(400).json({ message: 'Assignee must be lead of this team' });
    }
    if (req.user.role === 'teamlead') {
      const assignee = await User.findById(assigneeId);
      if (!assignee || assignee.role !== 'member') return res.status(400).json({ message: 'Team Lead can assign only to Members' });
      if (assignee.team?.toString() !== teamId) return res.status(400).json({ message: 'Assignee must be in this team' });
    }
    const task = await Task.create({
      title,
      description: description || '',
      project: projectIdRes,
      team: teamId,
      assignee: assigneeId,
      assignedBy: req.user._id,
      priority: priority || 'medium',
      deadline: deadline ? new Date(deadline) : undefined,
    });
    const t = await Task.findById(task._id)
      .populate('project', 'name')
      .populate('team', 'name')
      .populate('assignee', 'name username')
      .populate('assignedBy', 'name username');
    res.status(201).json(t);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    const isAssignee = task.assignee.toString() === req.user._id.toString();
    const isLead = req.user.role === 'teamlead' && task.team && (await Team.findById(task.team)).teamLead?.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (isAdmin || isLead) {
      const { title, description, priority, deadline, status } = req.body;
      if (title !== undefined) task.title = title;
      if (description !== undefined) task.description = description;
      if (priority !== undefined) task.priority = priority;
      if (deadline !== undefined) task.deadline = deadline;
      if (status !== undefined) task.status = status;
    }
    if (isAssignee || isLead || isAdmin) {
      const { progress } = req.body;
      if (progress !== undefined) task.progress = Math.min(100, Math.max(0, Number(progress)));
    }
    await task.save();
    const t = await Task.findById(task._id)
      .populate('project', 'name')
      .populate('team', 'name')
      .populate('assignee', 'name username')
      .populate('assignedBy', 'name username');
    res.json(t);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete('/:id', protect, requireRole(['admin', 'teamlead']), async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (req.user.role === 'teamlead') {
      const team = await Team.findById(task.team);
      if (team.teamLead.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Only team lead can delete' });
    }
    await Task.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
