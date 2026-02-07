import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const base = 'px-3 py-2 rounded-lg text-sm font-medium transition';
  const active = 'bg-teal-500/20 text-teal-400';
  const inactive = 'text-gray-300 hover:bg-white/10 hover:text-white';

  return (
    <motion.nav
      initial={{ y: -20 }}
      animate={{ y: 0 }}
      className="bg-navy-700/90 backdrop-blur border-b border-white/10 shadow-lg"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-14">
          <div className="flex items-center gap-2">
            <Link to={user.role === 'admin' ? '/admin' : user.role === 'teamlead' ? '/teamlead' : '/dashboard'} className="font-bold text-white text-lg">
              TeamFlow
            </Link>
            <span className="text-gray-500 text-xs px-2 py-0.5 rounded bg-white/10">{user.role}</span>
            {user.role === 'admin' && (
              <>
                <Link to="/admin" className={base + ' ' + inactive}>Dashboard</Link>
                <Link to="/admin/teams" className={base + ' ' + inactive}>Teams</Link>
                <Link to="/admin/projects" className={base + ' ' + inactive}>Projects</Link>
                <Link to="/admin/tasks" className={base + ' ' + inactive}>Tasks</Link>
                <Link to="/admin/chat" className={base + ' ' + inactive}>Chat</Link>
              </>
            )}
            {(user.role === 'teamlead') && (
              <>
                <Link to="/teamlead" className={base + ' ' + inactive}>Dashboard</Link>
                <Link to="/teamlead/tasks" className={base + ' ' + inactive}>Tasks</Link>
                <Link to="/teamlead/chat" className={base + ' ' + inactive}>Chat</Link>
              </>
            )}
            {user.role === 'member' && (
              <>
                <Link to="/dashboard" className={base + ' ' + inactive}>Dashboard</Link>
                <Link to="/dashboard/tasks" className={base + ' ' + inactive}>My Tasks</Link>
                <Link to="/dashboard/chat" className={base + ' ' + inactive}>Chat</Link>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Link to="/profile" className="text-gray-300 hover:text-white text-sm">{user.name}</Link>
            <button onClick={handleLogout} className="bg-white/10 hover:bg-red-500/20 text-gray-300 hover:text-red-400 px-3 py-1.5 rounded-lg text-sm">
              Logout
            </button>
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
