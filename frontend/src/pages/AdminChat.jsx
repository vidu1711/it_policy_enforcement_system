/**
 * Admin Chat - List team chats (read-only) and private chats with team leads
 */
import { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { getTeams, getUsers } from '../services/api';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export function AdminChat() {
  const { user } = useAuth();
  const [teams, setTeams] = useState([]);
  const [leads, setLeads] = useState([]);

  useEffect(() => {
    getTeams().then((r) => setTeams(r.data));
    getUsers().then((r) => setLeads(r.data.filter((u) => u.role === 'teamlead')));
  }, []);

  return (
    <div className="min-h-screen bg-navy-800/50">
      <Navbar />
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-bold text-white mb-6">Chat</h1>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          <h2 className="text-lg font-semibold text-teal-400">Admin ↔ Team Lead Private Chats</h2>
          {leads.map((lead) => (
            <Link
              key={lead._id}
              to={`/admin/chat/private/${lead._id}`}
              className="block p-4 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 text-white"
            >
              Private chat with <strong>{lead.name}</strong> ({lead.username})
            </Link>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
