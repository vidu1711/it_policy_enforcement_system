/**
 * REST API - Axios instance and endpoints
 */
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || '';

const api = axios.create({
  baseURL: API,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const login = (email, password) => api.post('/api/auth/login', { email, password });
export const register = (data) => api.post('/api/auth/register', data);
export const getMe = () => api.get('/api/auth/me');

// Users / Profile
export const getProfile = () => api.get('/api/users/profile');
export const updateProfile = (data) => api.put('/api/users/profile', data);
export const getUsers = () => api.get('/api/users');

// Projects
export const getProjects = () => api.get('/api/projects');
export const createProject = (data) => api.post('/api/projects', data);
export const updateProject = (id, data) => api.put(`/api/projects/${id}`, data);
export const deleteProject = (id) => api.delete(`/api/projects/${id}`);

// Teams
export const getTeams = () => api.get('/api/teams');
export const getTeam = (id) => api.get(`/api/teams/${id}`);
export const createTeam = (data) => api.post('/api/teams', data);
export const updateTeam = (id, data) => api.put(`/api/teams/${id}`, data);
export const updateTeamProgress = (id) => api.patch(`/api/teams/${id}/progress`);

// Tasks
export const getTasks = () => api.get('/api/tasks');
export const createTask = (data) => api.post('/api/tasks', data);
export const updateTask = (id, data) => api.put(`/api/tasks/${id}`, data);
export const deleteTask = (id) => api.delete(`/api/tasks/${id}`);

// Chat
export const getTeamChat = (teamId) => api.get(`/api/chat/team/${teamId}`);
export const getPrivateChat = (teamLeadId) => api.get(`/api/chat/private/teamlead/${teamLeadId}`);
export const getMyChats = () => api.get('/api/chat/mine');
export const getChatMessages = (chatId, params) => api.get(`/api/chat/${chatId}/messages`, { params });
export const uploadChatFile = (chatId, formData) =>
  api.post(`/api/chat/${chatId}/messages/file`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export default api;
