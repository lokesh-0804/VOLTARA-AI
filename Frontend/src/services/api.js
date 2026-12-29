import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const energyApi = {
  getHealth: () => apiClient.get('/health/'),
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
