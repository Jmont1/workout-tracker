import api from './axios';

export const getExercises = (params) => api.get('/api/exercises', { params });
export const getExercise = (id) => api.get(`/api/exercises/${id}`);
export const createExercise = (data) => api.post('/api/exercises', data);
