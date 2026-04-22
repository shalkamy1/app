import api from './apiClient';
import type { Program } from '../types/database';

export const programService = {
  getAll: async () => {
    const response = await api.get('/api/v1/programs?per_page=all');
    let raw = response.data.data ?? response.data;
    if (raw && !Array.isArray(raw) && raw.data) raw = raw.data;
    return Array.isArray(raw) ? raw : [];
  },

  getPaginated: async (page = 1, perPage = 15) => {
    const response = await api.get(`/api/v1/programs?page=${page}&per_page=${perPage}`);
    return response.data.data;
  },

  getById: async (id: number) => {
    const response = await api.get(`/api/v1/programs/${id}`);
    return response.data.data;
  },

  create: async (data: Partial<Program>) => {
    const response = await api.post('/api/v1/programs', data);
    return response.data.data;
  },

  update: async (id: number, data: Partial<Program>) => {
    const response = await api.put(`/api/v1/programs/${id}`, data);
    return response.data.data;
  },

  delete: async (id: number) => {
    const response = await api.delete(`/api/v1/programs/${id}`);
    return response.data;
  }
};

export default programService;
