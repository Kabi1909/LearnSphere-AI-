import api from './axios';

export const listUsers = (params) => api.get('/admin/users', { params }).then((r) => r.data);
export const getUserById = (userId) => api.get(`/admin/users/${userId}`).then((r) => r.data);
export const updateUserRole = (userId, role) =>
  api.patch(`/admin/users/${userId}/role`, { role }).then((r) => r.data);
export const updateUserStatus = (userId, isActive) =>
  api.patch(`/admin/users/${userId}/status`, { isActive }).then((r) => r.data);
export const deleteUser = (userId) => api.delete(`/admin/users/${userId}`).then((r) => r.data);
