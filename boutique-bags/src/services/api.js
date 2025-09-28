import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000/api';

export const api = axios.create({ baseURL: API_BASE });

// Public
export const fetchProducts = () => api.get('/products').then(r => r.data);
export const fetchProduct = (id) => api.get(`/products/${id}`).then(r => r.data);
export const createOrder = (payload) => api.post('/orders', payload).then(r => r.data);

// Admin
export function setAuthToken(token) {
  api.defaults.headers.common['Authorization'] = token ? `Bearer ${token}` : undefined;
}
export const adminLogin = (email, password) => api.post('/auth/login', { email, password }).then(r => r.data);
export const adminListOrders = () => api.get('/orders').then(r => r.data);
export const adminUpdateOrderStatus = (id, status) => api.put(`/orders/${id}/status`, { status }).then(r => r.data);
export const adminCreateProduct = (data) => api.post('/products', data).then(r => r.data);
export const adminUpdateProduct = (id, data) => api.put(`/products/${id}`, data).then(r => r.data);
export const adminDeleteProduct = (id) => api.delete(`/products/${id}`).then(r => r.data);
export const getAdminStats = () => api.get('/admin/stats').then(r => r.data);
export const getMonthlyOrderStats = () => api.get('/orders/monthly-stats').then(r => r.data);
