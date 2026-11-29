import api from './axios';

export const getAdminAnalytics = () => api.get('/analytics/admin').then((r) => r.data);
export const getInstructorAnalytics = () => api.get('/analytics/instructor').then((r) => r.data);
export const getStudentAnalytics = () => api.get('/analytics/student').then((r) => r.data);
