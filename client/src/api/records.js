import api from './axios';

export const getPersonalRecords = () => api.get('/api/records');
export const getPersonalRecord = (exerciseId) => api.get(`/api/records/${exerciseId}`);
