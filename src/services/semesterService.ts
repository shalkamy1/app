import apiClient from './apiClient';
import type { Semester } from '@/types/database';

const semesterService = {
    async getAll(params?: Record<string, string | number | boolean>): Promise<Semester[]> {
        const queryParams = new URLSearchParams({ per_page: '1000' });
        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                if (value !== undefined && value !== null) {
                    queryParams.append(key, String(value));
                }
            });
        }
        const response = await apiClient.get(`/api/v1/semesters?${queryParams.toString()}`);
        let raw = response.data.data ?? response.data;
        if (raw && !Array.isArray(raw) && raw.data) raw = raw.data;
        return Array.isArray(raw) ? raw : [];
    },

    async getById(id: number): Promise<Semester> {
        const response = await apiClient.get(`/api/v1/semesters/${id}`);
        return response.data.data ?? response.data;
    },

    async create(data: Partial<Semester>): Promise<Semester> {
        const response = await apiClient.post('/api/v1/semesters', data);
        return response.data.data ?? response.data;
    },

    async update(id: number, data: Partial<Semester>): Promise<Semester> {
        const response = await apiClient.put(`/api/v1/semesters/${id}`, data);
        return response.data.data ?? response.data;
    },

    async delete(id: number): Promise<void> {
        await apiClient.delete(`/api/v1/semesters/${id}`);
    },
};

export default semesterService;
