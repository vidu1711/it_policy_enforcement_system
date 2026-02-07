import { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { getTeams, getProjects, getUsers } from '../services/api';
import { BarChartSimple, DonutChart } from '../components/Charts';
import { motion } from 'framer-motion';

export function AdminDashboard() {
  const [teams, setTeams] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getTeams(), getProjects(), getUsers()])
      .then(([t, p, u]) => {
        setTeams(t.data);
        setProjects(p.data);
        setUsers(u.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const teamProgressData = teams.map((t) => ({ name: t.name?.slice(0, 12) || '—', value: t.progress ?? 0 }));
  const roleData = [
    { name: 'Admin', value: users.filter((u) => u.role === 'admin').length },
    { name: 'Team Lead', value: users.filter((u) => u.role === 'teamlead').length },
    { name: 'Member', value: users.filter((u) => u.role === 'member').length },
  ].filter((d) => d.value > 0);

  if (loading) return <div><Navbar /><div className="p-4 text-white">Loading...</div></div>;

  return (
    <div className="min-h-screen bg-navy-800/50">
      <Navbar />
      <div className="max-w-7xl mx-auto p-6">
        <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-2xl font-bold text-white mb-6">
          Admin Dashboard
        </motion.h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-navy-600 to-teal-900/30 rounded-xl p-6 border border-white/10 shadow-xl"
          >
            <p className="text-gray-400 text-sm">Total Projects</p>
            <p className="text-3xl font-bold text-white">{projects.length}</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-navy-600 to-accent-purple/20 rounded-xl p-6 border border-white/10 shadow-xl"
          >
            <p className="text-gray-400 text-sm">Total Teams</p>
            <p className="text-3xl font-bold text-white">{teams.length}</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-navy-600 to-teal-800/30 rounded-xl p-6 border border-white/10 shadow-xl"
          >
            <p className="text-gray-400 text-sm">Total Users</p>
            <p className="text-3xl font-bold text-white">{users.length}</p>
          </motion.div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
            <BarChartSimple data={teamProgressData} nameKey="name" dataKey="value" title="Team Progress Comparison" />
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            <DonutChart data={roleData} title="Users by Role" />
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
          <h2 className="text-lg font-semibold text-white p-4 border-b border-white/10">Teams → Lead → Members → Project</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400 border-b border-white/10">
                  <th className="p-3">Team</th>
                  <th className="p-3">Team Lead</th>
                  <th className="p-3">Members</th>
                  <th className="p-3">Project</th>
                  <th className="p-3">Progress</th>
                </tr>
              </thead>
              <tbody>
                {teams.map((t) => (
                  <tr key={t._id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="p-3 text-white">{t.name}</td>
                    <td className="p-3 text-gray-300">{t.teamLead?.name || '—'}</td>
                    <td className="p-3 text-gray-300">{(t.members || []).map((m) => m.name).join(', ') || '—'}</td>
                    <td className="p-3 text-gray-300">{t.project?.name || '—'}</td>
                    <td className="p-3">
                      <span className="text-teal-400 font-medium">{t.progress ?? 0}%</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
