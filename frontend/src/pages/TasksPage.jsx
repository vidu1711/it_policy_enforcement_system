/**
 * Tasks page - Admin: all tasks, assign to leads; TeamLead: team tasks, assign to members; Member: my tasks, update progress
 */
import { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { getTasks, getTeams, getUsers, createTask, updateTask, deleteTask } from '../services/api';
import { motion } from 'framer-motion';

export function TasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', teamId: '', assigneeId: '', priority: 'medium', deadline: '' });
  const [editingProgress, setEditingProgress] = useState(null);

  const loadTasks = () => getTasks().then((r) => setTasks(r.data));
  const loadTeams = () => getTeams().then((r) => setTeams(r.data));
  const loadUsers = () => getUsers().then((r) => setUsers(r.data));

  useEffect(() => {
    loadTasks().then(() => setLoading(false));
    if (user?.role === 'admin' || user?.role === 'teamlead') {
      loadTeams();
      loadUsers();
    }
  }, [user?.role]);

  const selectedTeam = teams.find((t) => t._id === form.teamId);
  const assignableUsers =
    user?.role === 'admin'
      ? users.filter((u) => u.role === 'teamlead')
      : user?.role === 'teamlead' && selectedTeam
        ? (selectedTeam.members || [])
        : [];

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const team = teams.find((t) => t._id === form.teamId);
      await createTask({
        title: form.title,
        description: form.description,
        teamId: form.teamId,
        projectId: team?.project?._id || team?.project,
        assigneeId: form.assigneeId,
        priority: form.priority,
        deadline: form.deadline || undefined,
      });
      loadTasks();
      setShowForm(false);
      setForm({ title: '', description: '', teamId: '', assigneeId: '', priority: 'medium', deadline: '' });
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const handleUpdateProgress = async (taskId, progress) => {
    try {
      await updateTask(taskId, { progress: Number(progress) });
      loadTasks();
      setEditingProgress(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const handleUpdateStatus = async (taskId, status) => {
    try {
      await updateTask(taskId, { status });
      loadTasks();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete task?')) return;
    try {
      await deleteTask(id);
      loadTasks();
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const canAssign = user?.role === 'admin' || user?.role === 'teamlead';
  const canEditProgress = user?.role === 'member' || user?.role === 'teamlead' || user?.role === 'admin';

  if (loading) return <div><Navbar /><div className="p-4 text-white">Loading...</div></div>;

  return (
    <div className="min-h-screen bg-navy-800/50">
      <Navbar />
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-white">
            {user?.role === 'admin' ? 'All Tasks' : user?.role === 'teamlead' ? 'Team Tasks' : 'My Tasks'}
          </h1>
          {canAssign && (
            <button onClick={() => setShowForm(true)} className="px-4 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-navy-800 font-medium">
              Assign Task
            </button>
          )}
        </div>
        {showForm && canAssign && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6 p-6 bg-white/5 rounded-xl border border-white/10">
            <h2 className="text-lg font-semibold text-white mb-4">New Task</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Title" className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/20 text-white" required />
              <input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Description" className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/20 text-white" />
              <select value={form.teamId} onChange={(e) => setForm((f) => ({ ...f, teamId: e.target.value, assigneeId: '' }))} className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/20 text-white" required>
                <option value="">Select team</option>
                {teams.map((t) => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select>
              <select value={form.assigneeId} onChange={(e) => setForm((f) => ({ ...f, assigneeId: e.target.value }))} className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/20 text-white" required>
                <option value="">Select assignee</option>
                {assignableUsers.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
              </select>
              <select value={form.priority} onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))} className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/20 text-white">
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              <input type="date" value={form.deadline} onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))} className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/20 text-white" />
              <div className="flex gap-2">
                <button type="submit" className="px-4 py-2 rounded-lg bg-teal-500 text-navy-800 font-medium">Create</button>
                <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 rounded-lg bg-white/10 text-gray-300">Cancel</button>
              </div>
            </form>
          </motion.div>
        )}
        <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 border-b border-white/10">
                <th className="p-3">Task</th>
                {user?.role !== 'member' && <th className="p-3">Assignee</th>}
                <th className="p-3">Priority</th>
                <th className="p-3">Deadline</th>
                <th className="p-3">Status</th>
                <th className="p-3">Progress</th>
                {canAssign && <th className="p-3">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {tasks.map((t) => (
                <tr key={t._id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="p-3 text-white">{t.title}</td>
                  {user?.role !== 'member' && <td className="p-3 text-gray-300">{t.assignee?.name || '—'}</td>}
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-xs ${t.priority === 'high' ? 'bg-red-500/20 text-red-400' : t.priority === 'medium' ? 'bg-amber-500/20 text-amber-400' : 'bg-gray-500/20 text-gray-400'}`}>
                      {t.priority}
                    </span>
                  </td>
                  <td className="p-3 text-gray-300">{t.deadline ? new Date(t.deadline).toLocaleDateString() : '—'}</td>
                  <td className="p-3">
                    {canEditProgress && (user?.role === 'teamlead' || user?.role === 'admin') ? (
                      <select value={t.status} onChange={(e) => handleUpdateStatus(t._id, e.target.value)} className="bg-white/5 border border-white/20 text-white rounded px-2 py-1 text-xs">
                        <option value="todo">Todo</option>
                        <option value="in_progress">In Progress</option>
                        <option value="review">Review</option>
                        <option value="done">Done</option>
                      </select>
                    ) : (
                      <span className="text-gray-300">{t.status}</span>
                    )}
                  </td>
                  <td className="p-3">
                    {editingProgress === t._id ? (
                      <input
                        type="number"
                        min={0}
                        max={100}
                        defaultValue={t.progress}
                        onBlur={(e) => { handleUpdateProgress(t._id, e.target.value); setEditingProgress(null); }}
                        onKeyDown={(e) => e.key === 'Enter' && (handleUpdateProgress(t._id, e.target.value), setEditingProgress(null))}
                        className="w-14 px-2 py-1 rounded bg-white/5 border border-white/20 text-white text-xs"
                        autoFocus
                      />
                    ) : canEditProgress ? (
                      <button onClick={() => setEditingProgress(t._id)} className="text-teal-400 hover:underline">
                        {t.progress ?? 0}%
                      </button>
                    ) : (
                      <span className="text-teal-400">{t.progress ?? 0}%</span>
                    )}
                  </td>
                  {canAssign && (
                    <td className="p-3">
                      <button onClick={() => handleDelete(t._id)} className="text-red-400 hover:underline text-xs">Delete</button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
