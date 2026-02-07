/**
 * Team & Project App - Express + Socket.IO
 * Real-time chat; REST API for auth, users, teams, projects, tasks, chat
 */
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import path from 'path';
import { fileURLToPath } from 'url';

import connectDB from './config/db.js';
import User from './models/User.js';
import Chat from './models/Chat.js';
import Message from './models/Message.js';

import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import projectRoutes from './routes/projects.js';
import teamRoutes from './routes/teams.js';
import taskRoutes from './routes/tasks.js';
import chatRoutes from './routes/chat.js';

dotenv.config();
connectDB();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 5001;

const io = new Server(httpServer, {
  cors: { origin: process.env.CORS_ORIGIN || 'http://localhost:5173', methods: ['GET', 'POST'] },
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// REST routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/chat', chatRoutes);

// Static uploads for chat files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Socket.IO: authenticate by token; join chat rooms; broadcast messages
io.use(async (socket, next) => {
  const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];
  if (!token) return next(new Error('No token'));
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-secret');
    const user = await User.findById(decoded.id).select('name username');
    if (!user) return next(new Error('User not found'));
    socket.userId = decoded.id;
    socket.user = user;
    next();
  } catch (e) {
    next(new Error('Invalid token'));
  }
});

io.on('connection', (socket) => {
  socket.on('join_chat', (chatId) => {
    socket.join(`chat:${chatId}`);
  });
  socket.on('leave_chat', (chatId) => {
    socket.leave(`chat:${chatId}`);
  });

  socket.on('send_message', async (payload) => {
    try {
      const { chatId, text } = payload;
      if (!chatId) return;
      const chat = await Chat.findById(chatId);
      if (!chat) return;
      const canAccess = chat.participants.some((p) => p.toString() === socket.userId);
      if (!canAccess) return;
      const message = await Message.create({
        chat: chatId,
        sender: socket.userId,
        text: text || '',
      });
      const m = await Message.findById(message._id).populate('sender', 'name username');
      io.to(`chat:${chatId}`).emit('new_message', m);
    } catch (err) {
      socket.emit('error', { message: err.message });
    }
  });
});

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
