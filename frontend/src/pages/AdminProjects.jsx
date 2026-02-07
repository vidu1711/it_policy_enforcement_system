import { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { getProjects, createProject, updateProject, deleteProject } from '../services/api';
import { motion } from 'framer-motion';

export function AdminProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });

  useEffect(() => {
    getProjects().then((r) => { setProjects(r.data); setLoading(false); });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) await updateProject(editing._id, form);
      else await createProject(form);
      setProjects((prev) => [...prev]);
      getProjects().then((r) => setProjects(r.data));
      setShowForm(false);
      setEditing(null);
      setForm({ name: '', description: '' });
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete project?')) return;
    try {
      await deleteProject(id);
      setProjects((p) => p.filter((x) => x._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Error');
    }
  };

  if (loading) return <div><Navbar /><div className="p-4 text-white">Loading...</div></div>;

  return (
    <div className="min-h-screen bg-navy-800/50">
      <Navbar />
      <div className="max-w-4xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-white">Projects</h1>
          <button onClick={() => { setEditing(null); setForm({ name: '', description: '' }); setShowForm(true); }} className="px-4 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-navy-800 font-medium">
            Add Project
          </button>
        </div>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6 p-6 bg-white/5 rounded-xl border border-white/10">
            <form onSubmit={handleSubmit} className="space-y-4">
              <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Project name" className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/20 text-white" required />
              <input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Description" className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/20 text-white" />
              <div className="flex gap-2">
                <button type="submit" className="px-4 py-2 rounded-lg bg-teal-500 text-navy-800 font-medium">Save</button>
                <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="px-4 py-2 rounded-lg bg-white/10 text-gray-300">Cancel</button>
              </div>
            </form>
          </motion.div>
        )}
        <div className="space-y-2">
          {projects.map((p) => (
            <motion.div key={p._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-between items-center p-4 bg-white/5 rounded-xl border border-white/10">
              <div>
                <p className="text-white font-medium">{p.name}</p>
                <p className="text-sm text-gray-400">{p.description || '—'}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => { setEditing(p); setForm({ name: p.name, description: p.description || '' }); setShowForm(true); }} className="text-teal-400 hover:underline text-sm">Edit</button>
                <button onClick={() => handleDelete(p._id)} className="text-red-400 hover:underline text-sm">Delete</button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
