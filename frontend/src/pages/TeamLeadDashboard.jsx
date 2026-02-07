import { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { getTeam, getTasks } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ProgressBar, DonutChart, BarChartSimple } from '../components/Charts';
import { motion } from 'framer-motion';

export function TeamLeadDashboard() {
  const { user } = useAuth();
  const [team, setTeam] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.team) {
      setLoading(false);
      return;
    }
    Promise.all([getTeam(user.team._id || user.team), getTasks()])
      .then(([t, tk]) => {
        setTeam(t.data);
        setTasks(tk.data);
      })
      .finally(() => setLoading(false));
  }, [user]);

  const memberProgress = (team?.members || []).map((m) => {
    const memberTasks = tasks.filter((t) => t.assignee?._id === m._id || t.assignee === m._id);
    const avg = memberTasks.length ? memberTasks.reduce((a, x) => a + (x.progress || 0), 0) / memberTasks.length : 0;
    return { name: m.name?.slice(0, 10) || '—', value: Math.round(avg) };
  });
  const statusData = [
    { name: 'Done', value: tasks.filter((t) => t.status === 'done').length },
    { name: 'In Progress', value: tasks.filter((t) => t.status === 'in_progress').length },
    { name: 'Todo', value: tasks.filter((t) => t.status === 'todo').length },
  ].filter((d) => d.value > 0);

  if (loading) return <div><Navbar /><div className="p-4 text-white">Loading...</div></div>;

  return (
    <div className="min-h-screen bg-navy-800/50">
      <Navbar />
      <div className="max-w-7xl mx-auto p-6">
        <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-2xl font-bold text-white mb-2">
          Team Lead Dashboard
        </motion.h1>
        <p className="text-gray-400 mb-6">Team: {team?.name || '—'}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/5 rounded-xl p-6 border border-white/10"
          >
            <h2 className="text-lg font-semibold text-white mb-4">Overall Team Progress</h2>
            <ProgressBar value={team?.progress ?? 0} label="Team" color="teal" />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white/5 rounded-xl p-6 border border-white/10">
            <DonutChart data={statusData.length ? statusData : [{ name: 'Tasks', value: 1 }]} title="Task Status" />
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
          <BarChartSimple data={memberProgress.length ? memberProgress : [{ name: '—', value: 0 }]} title="Member Progress" />
        </motion.div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
          <h2 className="text-lg font-semibold text-white p-4 border-b border-white/10">Team Tasks</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400 border-b border-white/10">
                  <th className="p-3">Task</th>
                  <th className="p-3">Assignee</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Progress</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t._id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="p-3 text-white">{t.title}</td>
                    <td className="p-3 text-gray-300">{t.assignee?.name || '—'}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-xs ${t.priority === 'high' ? 'bg-red-500/20 text-red-400' : t.priority === 'medium' ? 'bg-amber-500/20 text-amber-400' : 'bg-gray-500/20 text-gray-400'}`}>
                        {t.priority}
                      </span>
                    </td>
                    <td className="p-3 text-gray-300">{t.status}</td>
                    <td className="p-3 text-teal-400">{t.progress ?? 0}%</td>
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
