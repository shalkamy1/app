import apiClient from './apiClient';
import type { User } from '@/types/database';

const userService = {
    async getAll(): Promise<User[]> {
        const response = await apiClient.get('/api/v1/users?per_page=all');
        // Handle { success: true, data: { current_page: 1, data: [...] } }
        let raw = response.data.data ?? response.data;
        if (raw && !Array.isArray(raw) && raw.data) raw = raw.data;
        return Array.isArray(raw) ? raw : [];
    },

    async getById(id: number): Promise<User> {
        const response = await apiClient.get(`/api/v1/users/${id}`);
        return response.data.data ?? response.data;
    },

    async create(data: { name: string; email: string; password: string; role: string }): Promise<User> {
        const response = await apiClient.post('/api/v1/users', data);
        return response.data.data ?? response.data;
    },

    async update(id: number, data: { name?: string; email?: string; password?: string; role?: string }): Promise<User> {
        const response = await apiClient.put(`/api/v1/users/${id}`, data);
        return response.data.data ?? response.data;
    },

    async delete(id: number): Promise<void> {
        await apiClient.delete(`/api/v1/users/${id}`);
    },

    async uploadProfilePicture(id: number, file: File): Promise<{ url: string }> {
        const formData = new FormData();
        formData.append('image', file);
        const response = await apiClient.post(`/api/v1/admin/users/${id}/profile-picture`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },
};

export default userService;
