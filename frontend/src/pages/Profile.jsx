import { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { getProfile, updateProfile } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

export function Profile() {
  const { user: authUser, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    getProfile()
      .then((res) => {
        setProfile(res.data);
        setName(res.data.name || '');
        setUsername(res.data.username || '');
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const res = await updateProfile({ name, username });
      updateUser(res.data);
      setProfile(res.data);
      setMessage('Profile updated.');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (!profile) return <div><Navbar /><div className="p-4">Loading...</div></div>;

  return (
    <div className="min-h-screen bg-navy-800/50">
      <Navbar />
      <div className="max-w-2xl mx-auto p-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/5 border border-white/10 rounded-2xl p-6 shadow-xl"
        >
          <h1 className="text-2xl font-bold text-white mb-6">Profile</h1>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/20 text-white"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Username</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/20 text-white"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Role</label>
              <p className="text-white font-medium capitalize">{profile.role}</p>
              <p className="text-xs text-gray-500">(Not editable)</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Assigned Team</label>
              <p className="text-white">{profile.team?.name || '—'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Assigned Project</label>
              <p className="text-white">{profile.project?.name || '—'}</p>
            </div>
            {message && (
              <p className={message.includes('failed') ? 'text-red-400' : 'text-teal-400'}>{message}</p>
            )}
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-lg bg-teal-500 hover:bg-teal-400 text-navy-800 font-medium disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
