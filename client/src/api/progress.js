import api from './axios';

export const getExerciseProgress = (exerciseId) =>
  api.get(`/api/progress/exercise/${exerciseId}`);

export const getVolumeProgress = (params) =>
  api.get('/api/progress/volume', { params });

export const getWeeklyFrequency = () => api.get('/api/progress/weekly');
