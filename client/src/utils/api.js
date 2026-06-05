import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('sq_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('sq_token');
      localStorage.removeItem('sq_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');

// Queue
export const getQueues = () => API.get('/queue');
export const getQueue = (id) => API.get(`/queue/${id}`);
export const createQueue = (data) => API.post('/queue/create', data);
export const joinQueue = (queueId) => API.post('/queue/join-queue', { queueId });
export const leaveQueue = (queueId) => API.delete('/queue/leave-queue', { data: { queueId } });
export const getMyStatus = (queueId) => API.get(`/queue/my-status/${queueId}`);
export const callNextUser = (queueId) => API.post('/queue/next-user', { queueId });
export const removeUser = (queueId, entryId) => API.delete('/queue/remove-user', { data: { queueId, entryId } });
export const toggleQueue = (id) => API.put(`/queue/${id}/toggle`);
export const deleteQueue = (id) => API.delete(`/queue/${id}`);

export default API;
