/**
 * Chat routes - Get or create team/private chats; list messages; file upload
 */
import express from 'express';
import path from 'path';
import Chat from '../models/Chat.js';
import Message from '../models/Message.js';
import Team from '../models/Team.js';
import User from '../models/User.js';
import { protect } from '../middleware/auth.js';
import { requireRole } from '../middleware/roleCheck.js';
import { uploadChatFile } from '../config/multer.js';

const router = express.Router();

// Get or create team chat (team lead + members)
router.get('/team/:teamId', protect, async (req, res) => {
  try {
    const team = await Team.findById(req.params.teamId).populate('teamLead').populate('members');
    if (!team) return res.status(404).json({ message: 'Team not found' });
    const userId = req.user._id.toString();
    const isLead = team.teamLead?._id?.toString() === userId;
    const isMember = team.members?.some((m) => m._id?.toString() === userId);
    if (!isLead && !isMember && req.user.role !== 'admin') return res.status(403).json({ message: 'Not in this team' });
    let chat = await Chat.findOne({ type: 'team', team: team._id }).populate('participants', 'name username');
    if (!chat) {
      const participants = [team.teamLead._id, ...(team.members || []).map((m) => m._id)];
      chat = await Chat.create({ type: 'team', team: team._id, participants });
    }
    const c = await Chat.findById(chat._id).populate('participants', 'name username');
    res.json(c);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get or create admin-teamlead private chat
router.get('/private/teamlead/:teamLeadId', protect, requireRole(['admin', 'teamlead']), async (req, res) => {
  try {
    const teamLeadId = req.params.teamLeadId;
    const lead = await User.findById(teamLeadId);
    if (!lead || lead.role !== 'teamlead') return res.status(404).json({ message: 'Team Lead not found' });
    const admin = await User.findOne({ role: 'admin' });
    if (!admin) return res.status(500).json({ message: 'No admin user' });
    const participants = [admin._id, lead._id];
    const userId = req.user._id.toString();
    if (userId !== admin._id.toString() && userId !== lead._id.toString())
      return res.status(403).json({ message: 'Only Admin and this Team Lead can access' });
    let chat = await Chat.findOne({ type: 'private', participants: { $all: participants, $size: 2 } }).populate('participants', 'name username');
    if (!chat) {
      chat = await Chat.create({ type: 'private', participants });
    }
    const c = await Chat.findById(chat._id).populate('participants', 'name username');
    res.json(c);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// List my chats (team + private for lead/admin)
router.get('/mine', protect, async (req, res) => {
  try {
    const userId = req.user._id;
    const teamChats = await Chat.find({ type: 'team', participants: userId }).populate('team', 'name').populate('participants', 'name username');
    const privateChats = await Chat.find({ type: 'private', participants: userId }).populate('participants', 'name username');
    res.json({ team: teamChats, private: privateChats });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get messages for a chat (paginated)
router.get('/:chatId/messages', protect, async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId).populate('participants');
    if (!chat) return res.status(404).json({ message: 'Chat not found' });
    const userId = req.user._id.toString();
    const canAccess = chat.participants.some((p) => p._id.toString() === userId);
    if (!canAccess) return res.status(403).json({ message: 'Access denied' });
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 100);
    const before = req.query.before; // cursor
    const q = { chat: chat._id };
    if (before) q.createdAt = { $lt: new Date(before) };
    const messages = await Message.find(q)
      .populate('sender', 'name username')
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    res.json(messages.reverse());
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Upload file and create message (multipart)
router.post('/:chatId/messages/file', protect, uploadChatFile.single('file'), async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId).populate('participants');
    if (!chat) return res.status(404).json({ message: 'Chat not found' });
    const userId = req.user._id.toString();
    const canAccess = chat.participants.some((p) => p._id.toString() === userId);
    if (!canAccess) return res.status(403).json({ message: 'Access denied' });
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const message = await Message.create({
      chat: chat._id,
      sender: req.user._id,
      text: req.body.text || req.file.originalname,
      file: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        path: req.file.path,
        mimeType: req.file.mimetype,
        size: req.file.size,
      },
    });
    const m = await Message.findById(message._id).populate('sender', 'name username');
    res.status(201).json(m);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Serve uploaded files (restricted to chat participants)
router.get('/files/:filename', protect, async (req, res) => {
  try {
    const uploadsPath = path.join(process.cwd(), 'uploads', req.params.filename);
    res.sendFile(uploadsPath);
  } catch (error) {
    res.status(404).json({ message: 'File not found' });
  }
});

export default router;
