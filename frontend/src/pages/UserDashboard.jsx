import { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { getTasks } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ProgressBar, DonutChart } from '../components/Charts';
import { motion } from 'framer-motion';

export function UserDashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTasks()
      .then((res) => setTasks(res.data))
      .finally(() => setLoading(false));
  }, []);

  const totalProgress = tasks.length ? tasks.reduce((a, t) => a + (t.progress || 0), 0) / tasks.length : 0;
  const statusData = [
    { name: 'Done', value: tasks.filter((t) => t.status === 'done').length },
    { name: 'In Progress', value: tasks.filter((t) => t.status === 'in_progress').length },
    { name: 'Todo', value: tasks.filter((t) => t.status === 'todo').length },
  ].filter((d) => d.value > 0);

  if (loading) return <div><Navbar /><div className="p-4 text-white">Loading...</div></div>;

  return (
    <div className="min-h-screen bg-navy-800/50">
      <Navbar />
      <div className="max-w-5xl mx-auto p-6">
        <motion.h1 initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-2xl font-bold text-white mb-2">
          My Dashboard
        </motion.h1>
        <p className="text-gray-400 mb-6">Welcome, {user?.name}. View your tasks and progress.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/5 rounded-xl p-6 border border-white/10"
          >
            <h2 className="text-lg font-semibold text-white mb-4">My Progress</h2>
            <ProgressBar value={Math.round(totalProgress)} label="Overall" color="teal" />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white/5 rounded-xl p-6 border border-white/10">
            <DonutChart data={statusData.length ? statusData : [{ name: 'Tasks', value: 1 }]} title="Task Status" />
          </motion.div>
        </div>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
          <h2 className="text-lg font-semibold text-white p-4 border-b border-white/10">My Tasks</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400 border-b border-white/10">
                  <th className="p-3">Task</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Deadline</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Progress</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t._id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="p-3 text-white">{t.title}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-xs ${t.priority === 'high' ? 'bg-red-500/20 text-red-400' : t.priority === 'medium' ? 'bg-amber-500/20 text-amber-400' : 'bg-gray-500/20 text-gray-400'}`}>
                        {t.priority}
                      </span>
                    </td>
                    <td className="p-3 text-gray-300">{t.deadline ? new Date(t.deadline).toLocaleDateString() : '—'}</td>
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
