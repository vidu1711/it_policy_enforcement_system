/**
 * Chat Room - Team chat or Admin-TeamLead private chat
 * Real-time via Socket.IO; file upload via REST
 */
import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { getTeamChat, getPrivateChat, getChatMessages, uploadChatFile } from '../services/api';
import { getSocket } from '../services/socket';
import { motion } from 'framer-motion';

const API = import.meta.env.VITE_API_URL || '';

export function ChatRoom({ type = 'team' }) {
  const params = useParams();
  const teamId = params.teamId;
  let teamLeadId = params.teamLeadId;
  const { user } = useAuth();
  if ((teamLeadId === 'me' || !teamLeadId) && user?.role === 'teamlead') teamLeadId = user._id;
  const [chat, setChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!user?.token && !localStorage.getItem('token')) return;
    const token = localStorage.getItem('token');
    if (type === 'team' && teamId) {
      getTeamChat(teamId)
        .then((res) => {
          setChat(res.data);
          return getChatMessages(res.data._id);
        })
        .then((res) => setMessages(res.data))
        .catch(() => setChat(null))
        .finally(() => setLoading(false));
    } else if (type === 'private' && teamLeadId) {
      getPrivateChat(teamLeadId)
        .then((res) => {
          setChat(res.data);
          return getChatMessages(res.data._id);
        })
        .then((res) => setMessages(res.data))
        .catch(() => setChat(null))
        .finally(() => setLoading(false));
    } else setLoading(false);
  }, [type, teamId, teamLeadId, user]);

  useEffect(() => {
    if (!chat || !user) return;
    const token = localStorage.getItem('token');
    const socket = getSocket(token);
    socketRef.current = socket;
    socket.emit('join_chat', chat._id);
    socket.on('new_message', (m) => {
      if (m.chat === chat._id || m.chat?._id === chat._id) setMessages((prev) => [...prev, m]);
    });
    return () => {
      socket.emit('leave_chat', chat._id);
      socket.off('new_message');
    };
  }, [chat?._id, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!chat || (!input.trim() && !file)) return;
    const token = localStorage.getItem('token');
    const socket = getSocket(token);
    setSending(true);
    try {
      if (file) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('text', input || file.name);
        const res = await uploadChatFile(chat._id, formData);
        setMessages((prev) => [...prev, res.data]);
        setFile(null);
        setInput('');
        // Do not emit send_message for file - message already created via REST
      } else {
        socket.emit('send_message', { chatId: chat._id, text: input.trim() });
        setInput('');
      }
    } finally {
      setSending(false);
    }
  };

  if (loading) return <div><Navbar /><div className="p-4 text-white">Loading chat...</div></div>;
  if (!chat) return <div><Navbar /><div className="p-4 text-white">Chat not found or no access.</div></div>;

  const title = type === 'team' ? (chat.team?.name || 'Team Chat') : 'Admin ↔ Team Lead';

  return (
    <div className="min-h-screen bg-navy-800/50 flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-4xl mx-auto w-full p-4 flex flex-col">
        <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xl font-bold text-white mb-4">
          {title}
        </motion.h1>
        <div className="flex-1 bg-white/5 rounded-xl border border-white/10 flex flex-col min-h-[400px]">
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m) => (
              <div
                key={m._id}
                className={`flex ${m.sender?._id === user?._id || m.sender === user?._id ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[80%] rounded-lg px-4 py-2 ${m.sender?._id === user?._id || m.sender === user?._id ? 'bg-teal-500/30 text-white' : 'bg-white/10 text-gray-200'}`}>
                  <p className="text-xs text-gray-400 mb-0.5">{m.sender?.name || '—'}</p>
                  {m.file?.originalName ? (
                    <a
                      href={`${API || ''}/uploads/${m.file.filename}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-teal-400 hover:underline"
                    >
                      📎 {m.file.originalName}
                    </a>
                  ) : (
                    <p className="text-sm">{m.text}</p>
                  )}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          <div className="p-4 border-t border-white/10 flex gap-2 items-end">
            <input
              type="file"
              accept=".pdf,.doc,.docx,image/*"
              className="hidden"
              id="chat-file"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <label htmlFor="chat-file" className="px-3 py-2 rounded-lg bg-white/10 text-gray-300 hover:bg-white/20 cursor-pointer text-sm">
              📎 File
            </label>
            {file && <span className="text-sm text-gray-400 truncate max-w-[120px]">{file.name}</span>}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="Type a message..."
              className="flex-1 px-4 py-2 rounded-lg bg-white/5 border border-white/20 text-white placeholder-gray-500 focus:ring-2 focus:ring-teal-500"
            />
            <button
              onClick={sendMessage}
              disabled={sending || (!input.trim() && !file)}
              className="px-4 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-navy-800 font-medium disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
