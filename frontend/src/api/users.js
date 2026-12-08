import { api } from './client.js';

export const getUser = (id) => api.get(`/users/${id}`).then((r) => r.data);
export const updateMe = (body) => api.patch('/users/me', body).then((r) => r.data);
export const getUserTrips = (id) => api.get(`/users/${id}/trips`).then((r) => r.data);
export const searchUsers = (q) =>
  api.get('/users/search', { params: { q } }).then((r) => r.data);
