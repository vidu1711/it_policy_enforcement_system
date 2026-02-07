/**
 * Chat list - Team lead / Member: team chat; Team lead: + link to admin private chat
 */
import { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getTeams } from '../services/api';
import { motion } from 'framer-motion';

export function ChatList() {
  const { user } = useAuth();
  const [teams, setTeams] = useState([]);

  useEffect(() => {
    getTeams().then((r) => setTeams(r.data));
  }, []);

  const myTeam = teams.find((t) => (t._id === user?.team?._id || t._id === user?.team));

  return (
    <div className="min-h-screen bg-navy-800/50">
      <Navbar />
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-bold text-white mb-6">Chat</h1>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          {myTeam && (
            <Link
              to={`/dashboard/chat/team/${myTeam._id}`}
              className="block p-4 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 text-white"
            >
              Team Chat: <strong>{myTeam.name}</strong>
            </Link>
          )}
          {user?.role === 'teamlead' && (
            <Link
              to={`/teamlead/chat/private`}
              className="block p-4 bg-teal-500/20 rounded-xl border border-teal-500/30 hover:bg-teal-500/30 text-white"
            >
              Admin ↔ Me (Private Chat)
            </Link>
          )}
        </motion.div>
      </div>
    </div>
  );
}
