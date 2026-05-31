import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
});

api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (user && user.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
};

export const productAPI = {
  getAll: () => api.get('/products'),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
};

export const stockInAPI = {
  getAll: () => api.get('/stockin'),
  create: (data) => api.post('/stockin', data),
  getReport: (startDate, endDate) =>
    api.get(`/stockin/report?startDate=${startDate}&endDate=${endDate}`),
};

export const stockOutAPI = {
  getAll: () => api.get('/stockout'),
  create: (data) => api.post('/stockout', data),
  getReport: (startDate, endDate) =>
    api.get(`/stockout/report?startDate=${startDate}&endDate=${endDate}`),
};

export const reportAPI = {
  getFull: (startDate, endDate) =>
    api.get(`/reports?startDate=${startDate}&endDate=${endDate}`),
};

export default api;
