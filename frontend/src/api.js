import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Get token from localStorage
const getToken = () => localStorage.getItem('rafda_token');

// Set token in localStorage
export const setToken = (token) => localStorage.setItem('rafda_token', token);

// Remove token from localStorage
export const removeToken = () => localStorage.removeItem('rafda_token');

// Create axios instance with auth header
const api = axios.create({
  baseURL: API,
});

// Add auth header to all requests
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const sendOTP = (phone) => axios.post(`${API}/auth/send-otp`, { phone });
export const verifyOTP = (phone, code, name) => axios.post(`${API}/auth/verify-otp`, { phone, code, name });
export const getCurrentUser = () => api.get('/auth/me');

// User APIs
export const updateProfile = (data) => api.patch('/user/profile', data);
export const getUserQR = () => api.get('/user/qr');

// Wallet APIs
export const topUpWallet = (amount) => api.post('/wallet/topup', { amount });
export const withdrawWallet = (amount, bank_account_id) => api.post('/wallet/withdraw', { amount, bank_account_id });
export const getBalance = () => api.get('/wallet/balance');
export const getTransactions = () => api.get('/wallet/transactions');

// Bank Account APIs
export const addBankAccount = (data) => api.post('/bank-accounts', data);
export const getBankAccounts = () => api.get('/bank-accounts');
export const updateBankAccount = (account_id, data) => api.patch(`/bank-accounts/${account_id}`, data);
export const deleteBankAccount = (account_id) => api.delete(`/bank-accounts/${account_id}`);

// Transfer APIs
export const sendMoney = (to_phone, amount) => api.post('/transfer/send', { to_phone, amount });

// Rafd APIs
export const createRafd = (data) => api.post('/rafd/create', data);
export const getRafd = (rafd_id) => axios.get(`${API}/rafd/${rafd_id}`);
export const getMyRafds = () => api.get('/rafd/my/list');
export const getParticipatingRafds = () => api.get('/rafd/participating');
export const contributeToRafd = (rafd_id, amount, anonymous) => 
  api.post(`/rafd/${rafd_id}/contribute`, { amount, anonymous });
export const getRafdContributors = (rafd_id) => axios.get(`${API}/rafd/${rafd_id}/contributors`);
export const closeRafd = (rafd_id) => api.post(`/rafd/${rafd_id}/close`);
export const updateRafd = (rafd_id, data) => api.patch(`/rafd/${rafd_id}`, data);
export const deleteRafd = (rafd_id) => api.delete(`/rafd/${rafd_id}`);

// Manual Contribution Management APIs
export const addManualContribution = (rafd_id, contributor_name, amount, note) =>
  api.post(`/rafd/${rafd_id}/manual-contribution`, { contributor_name, amount, note });
export const updateContribution = (rafd_id, contribution_id, data) =>
  api.patch(`/rafd/${rafd_id}/contribution/${contribution_id}`, data);
export const deleteContribution = (rafd_id, contribution_id) =>
  api.delete(`/rafd/${rafd_id}/contribution/${contribution_id}`);

// Dashboard APIs
export const getDashboardStats = () => api.get('/dashboard/stats');

// Notifications APIs
export const getNotifications = () => api.get('/notifications');
export const markNotificationRead = (notification_id) => api.patch(`/notifications/${notification_id}/read`);

export default api;
