import api from './axios';

export const register = (payload) => api.post('/auth/register', payload).then((r) => r.data);
export const login = (payload) => api.post('/auth/login', payload).then((r) => r.data);
export const refresh = () => api.post('/auth/refresh').then((r) => r.data);
export const logout = () => api.post('/auth/logout').then((r) => r.data);
export const getMe = () => api.get('/auth/me').then((r) => r.data);
export const updateMe = (formData) =>
  api
    .patch('/auth/me', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((r) => r.data);
export const changePassword = (payload) =>
  api.patch('/auth/change-password', payload).then((r) => r.data);
