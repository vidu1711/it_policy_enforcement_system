/**
 * User routes - profile update (name, username); list users (admin)
 */
import express from 'express';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { requireRole } from '../middleware/roleCheck.js';

const router = express.Router();

// Get current user profile (any authenticated user)
router.get('/profile', protect, async (req, res) => {
  try {
    const u = await User.findById(req.user._id).select('-password').populate('team').populate('project');
    res.json(u);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update own profile (name, username only; role/team/project not editable by user)
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, username } = req.body;
    const update = {};
    if (name !== undefined) update.name = name;
    if (username !== undefined) {
      const taken = await User.findOne({ username, _id: { $ne: req.user._id } });
      if (taken) return res.status(400).json({ message: 'Username already taken' });
      update.username = username;
    }
    const user = await User.findByIdAndUpdate(req.user._id, { $set: update }, { new: true })
      .select('-password')
      .populate('team')
      .populate('project');
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// List all users (admin only)
router.get('/', protect, requireRole(['admin']), async (req, res) => {
  try {
    const users = await User.find({}).select('-password').populate('team').populate('project');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
