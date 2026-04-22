import apiClient from './apiClient';
import type { FacultyMember } from '@/types/database';

const facultyService = {
    async getAll(): Promise<FacultyMember[]> {
        const response = await apiClient.get('/api/v1/faculty-members?per_page=all');
        let raw = response.data.data ?? response.data;
        if (raw && !Array.isArray(raw) && raw.data) raw = raw.data;
        return Array.isArray(raw) ? raw : [];
    },

    async getById(id: number): Promise<FacultyMember> {
        const response = await apiClient.get(`/api/v1/faculty-members/${id}`);
        return response.data.data ?? response.data;
    },

    async create(data: { user_id: number; department: string; employment_type: string }): Promise<FacultyMember> {
        const response = await apiClient.post('/api/v1/faculty-members', data);
        return response.data.data ?? response.data;
    },

    async update(id: number, data: { department?: string; employment_type?: string }): Promise<FacultyMember> {
        const response = await apiClient.put(`/api/v1/faculty-members/${id}`, data);
        return response.data.data ?? response.data;
    },

    async delete(id: number): Promise<void> {
        await apiClient.delete(`/api/v1/faculty-members/${id}`);
    },
};

export default facultyService;
