/**
 * Auth routes - register, login, JWT
 */
import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'fallback-secret', { expiresIn: '7d' });

router.post('/register', async (req, res) => {
  try {
    const { name, username, email, password, role = 'member' } = req.body;
    if (!name || !username || !email || !password)
      return res.status(400).json({ message: 'Name, username, email and password required' });
    if (await User.findOne({ $or: [{ email }, { username }] }))
      return res.status(400).json({ message: 'Email or username already exists' });
    const user = await User.create({ name, username, email, password, role });
    const token = generateToken(user._id);
    const u = await User.findById(user._id).select('-password').populate('team').populate('project');
    res.status(201).json({ _id: u._id, name: u.name, username: u.username, email: u.email, role: u.role, team: u.team, project: u.project, token });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });
    const user = await User.findOne({ email }).select('+password').populate('team').populate('project');
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ message: 'Invalid email or password' });
    const token = generateToken(user._id);
    const u = await User.findById(user._id).select('-password').populate('team').populate('project');
    res.json({ ...u.toObject(), token });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/me', protect, async (req, res) => {
  res.json(req.user);
});

export default router;
