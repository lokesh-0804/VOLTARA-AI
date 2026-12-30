import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';
export const AUTH_TOKEN_KEY = 'voltara_auth_token';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
  } catch {
    // Storage unavailable
  }
  return config;
});

export const energyApi = {
  getHealth: () => apiClient.get('/health/'),

  // Authentication
  register: (payload) => apiClient.post('/auth/register/', payload),
  login: (payload) => apiClient.post('/auth/login/', payload),
  getMe: () => apiClient.get('/auth/me/'),
  logout: () => apiClient.post('/auth/logout/'),

  // Environments, Equipment & Readings
  getEnvironments: () => apiClient.get('/environments/'),
  createEnvironment: (payload) => apiClient.post('/environments/', payload),
  deleteEnvironment: (id) => apiClient.delete(`/environments/${id}/`),
  getEquipment: () => apiClient.get('/equipment/'),
  getReadings: () => apiClient.get('/readings/'),

  // Dataset Upload & Analysis
  getDatasets: () => apiClient.get('/datasets/'),
  getDatasetDetail: (id) => apiClient.get(`/datasets/${id}/`),
  deleteDataset: (id) => apiClient.delete(`/datasets/${id}/`),
  uploadDataset: (formData, onUploadProgress) =>
    apiClient.post('/datasets/upload/', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 60000,
      onUploadProgress,
    }),

  // Intelligent Energy Assistant (NVIDIA AI)
  assistantChat: (payload) => apiClient.post('/assistant/chat/', payload, { timeout: 25000 }),
};

export default apiClient;
