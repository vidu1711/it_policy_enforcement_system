import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const linkClass = (active) =>
  `block px-4 py-2 rounded-lg text-sm font-medium transition ${active ? 'bg-teal-500/20 text-teal-400' : 'text-gray-300 hover:bg-white/10 hover:text-white'}`;

export function Sidebar({ links = [] }) {
  const location = useLocation();
  const { user } = useAuth();

  return (
    <motion.aside
      initial={{ x: -20 }}
      animate={{ x: 0 }}
      className="w-56 bg-navy-800/50 border-r border-white/10 min-h-[calc(100vh-3.5rem)] p-4"
    >
      <nav className="space-y-1">
        {links.map(({ to, label }) => (
          <Link key={to} to={to} className={linkClass(location.pathname === to)}>
            {label}
          </Link>
        ))}
        <Link to="/profile" className={linkClass(location.pathname === '/profile')}>
          Profile
        </Link>
      </nav>
    </motion.aside>
  );
}
