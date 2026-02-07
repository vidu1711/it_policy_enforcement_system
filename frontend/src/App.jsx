/**
 * App - Routes by role: Admin, Team Lead, Member
 */
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Profile } from './pages/Profile';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminTeams } from './pages/AdminTeams';
import { AdminProjects } from './pages/AdminProjects';
import { AdminChat } from './pages/AdminChat';
import { TeamLeadDashboard } from './pages/TeamLeadDashboard';
import { UserDashboard } from './pages/UserDashboard';
import { ChatRoom } from './pages/ChatRoom';
import { ChatList } from './pages/ChatList';
import { TasksPage } from './pages/TasksPage';

function RedirectByRole() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin" replace />;
  if (user.role === 'teamlead') return <Navigate to="/teamlead" replace />;
  return <Navigate to="/dashboard" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<RedirectByRole />} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/teams" element={<ProtectedRoute allowedRoles={['admin']}><AdminTeams /></ProtectedRoute>} />
        <Route path="/admin/projects" element={<ProtectedRoute allowedRoles={['admin']}><AdminProjects /></ProtectedRoute>} />
        <Route path="/admin/tasks" element={<ProtectedRoute allowedRoles={['admin']}><TasksPage /></ProtectedRoute>} />
        <Route path="/admin/chat" element={<ProtectedRoute allowedRoles={['admin']}><AdminChat /></ProtectedRoute>} />
        <Route path="/admin/chat/private/:teamLeadId" element={<ProtectedRoute allowedRoles={['admin']}><ChatRoom type="private" /></ProtectedRoute>} />
        <Route path="/teamlead" element={<ProtectedRoute allowedRoles={['teamlead']}><TeamLeadDashboard /></ProtectedRoute>} />
        <Route path="/teamlead/tasks" element={<ProtectedRoute allowedRoles={['teamlead']}><TasksPage /></ProtectedRoute>} />
        <Route path="/teamlead/chat" element={<ProtectedRoute allowedRoles={['teamlead']}><ChatList /></ProtectedRoute>} />
        <Route path="/teamlead/chat/team/:teamId" element={<ProtectedRoute allowedRoles={['teamlead']}><ChatRoom type="team" /></ProtectedRoute>} />
        <Route path="/teamlead/chat/private" element={<ProtectedRoute allowedRoles={['teamlead']}><ChatRoom type="private" /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute allowedRoles={['member']}><UserDashboard /></ProtectedRoute>} />
        <Route path="/dashboard/tasks" element={<ProtectedRoute allowedRoles={['member']}><TasksPage /></ProtectedRoute>} />
        <Route path="/dashboard/chat" element={<ProtectedRoute allowedRoles={['member']}><ChatList /></ProtectedRoute>} />
        <Route path="/dashboard/chat/team/:teamId" element={<ProtectedRoute allowedRoles={['member']}><ChatRoom type="team" /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
