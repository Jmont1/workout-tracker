import api from './axios';

export const createWorkout = (data) => api.post('/api/workouts', data);
export const getWorkouts = (params) => api.get('/api/workouts', { params });
export const getWorkout = (id) => api.get(`/api/workouts/${id}`);
export const deleteWorkout = (id) => api.delete(`/api/workouts/${id}`);
export const getDashboardStats = () => api.get('/api/workouts/stats/dashboard');
