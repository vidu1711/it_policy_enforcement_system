import { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { getTeams, getProjects, getUsers, createTeam, updateTeam } from '../services/api';
import { motion } from 'framer-motion';

export function AdminTeams() {
  const [teams, setTeams] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', projectId: '', teamLeadId: '', memberIds: [] });

  const load = () => {
    Promise.all([getTeams(), getProjects(), getUsers()])
      .then(([t, p, u]) => {
        setTeams(t.data);
        setProjects(p.data);
        setUsers(u.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  const leads = users.filter((u) => u.role === 'teamlead');
  const members = users.filter((u) => u.role === 'member');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) await updateTeam(editing._id, { name: form.name, teamLeadId: form.teamLeadId, memberIds: form.memberIds });
      else await createTeam(form);
      load();
      setShowForm(false);
      setEditing(null);
      setForm({ name: '', projectId: '', teamLeadId: '', memberIds: [] });
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const openEdit = (t) => {
    setEditing(t);
    setForm({
      name: t.name,
      projectId: t.project?._id || t.project,
      teamLeadId: t.teamLead?._id || t.teamLead,
      memberIds: (t.members || []).map((m) => m._id || m),
    });
    setShowForm(true);
  };

  if (loading) return <div><Navbar /><div className="p-4 text-white">Loading...</div></div>;

  return (
    <div className="min-h-screen bg-navy-800/50">
      <Navbar />
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-white">Teams</h1>
          <button onClick={() => { setEditing(null); setForm({ name: '', projectId: '', teamLeadId: '', memberIds: [] }); setShowForm(true); }} className="px-4 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-navy-800 font-medium">
            Add Team
          </button>
        </div>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6 p-6 bg-white/5 rounded-xl border border-white/10">
            <h2 className="text-lg font-semibold text-white mb-4">{editing ? 'Edit' : 'Create'} Team</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Team name</label>
                <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/20 text-white" required />
              </div>
              {!editing && (
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Project</label>
                  <select value={form.projectId} onChange={(e) => setForm((f) => ({ ...f, projectId: e.target.value }))} className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/20 text-white" required>
                    <option value="">Select</option>
                    {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-sm text-gray-400 mb-1">Team Lead</label>
                <select value={form.teamLeadId} onChange={(e) => setForm((f) => ({ ...f, teamLeadId: e.target.value }))} className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/20 text-white" required>
                  <option value="">Select</option>
                  {leads.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Members (multi)</label>
                <select multiple value={form.memberIds} onChange={(e) => setForm((f) => ({ ...f, memberIds: [...e.target.selectedOptions].map((o) => o.value) }))} className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/20 text-white">
                  {members.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
                </select>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="px-4 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-navy-800 font-medium">Save</button>
                <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="px-4 py-2 rounded-lg bg-white/10 text-gray-300">Cancel</button>
              </div>
            </form>
          </motion.div>
        )}
        <div className="bg-white/5 rounded-xl border border-white/10 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-400 border-b border-white/10">
                <th className="p-3">Team</th>
                <th className="p-3">Project</th>
                <th className="p-3">Lead</th>
                <th className="p-3">Members</th>
                <th className="p-3">Progress</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {teams.map((t) => (
                <tr key={t._id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="p-3 text-white">{t.name}</td>
                  <td className="p-3 text-gray-300">{t.project?.name || '—'}</td>
                  <td className="p-3 text-gray-300">{t.teamLead?.name || '—'}</td>
                  <td className="p-3 text-gray-300">{(t.members || []).map((m) => m.name).join(', ') || '—'}</td>
                  <td className="p-3 text-teal-400">{t.progress ?? 0}%</td>
                  <td className="p-3">
                    <button onClick={() => openEdit(t)} className="text-teal-400 hover:underline text-sm">Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
