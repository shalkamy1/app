import axios from 'axios';
import apiClient from './apiClient';
import type { CourseMaterial } from '@/types/database';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

function getAuthHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
        Accept: 'application/json',
        'ngrok-skip-browser-warning': 'true',
    };
    const token = localStorage.getItem('auth_token');
    if (token) headers.Authorization = `Bearer ${token}`;
    return headers;
}

const courseMaterialService = {
    async getAll(params?: Record<string, string | number>): Promise<CourseMaterial[]> {
        const queryParams = new URLSearchParams({ per_page: 'all' });
        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                if (value !== undefined && value !== null) {
                    queryParams.append(key, String(value));
                }
            });
        }
        const response = await apiClient.get(`/api/v1/course-materials?${queryParams.toString()}`);
        let raw = response.data.data ?? response.data;
        if (raw && !Array.isArray(raw) && raw.data) raw = raw.data;
        return Array.isArray(raw) ? raw : [];
    },

    async getById(id: number): Promise<CourseMaterial> {
        const response = await apiClient.get(`/api/v1/course-materials/${id}`);
        return response.data.data ?? response.data;
    },

    async create(data: { course_id: number; material_name: string; file: File }): Promise<CourseMaterial> {
        const formData = new FormData();
        formData.append('course_id', String(data.course_id));
        formData.append('material_name', data.material_name);
        formData.append('file', data.file);

        // Use raw axios (not apiClient) so the default Content-Type: application/json
        // header doesn't interfere. The browser will auto-set multipart/form-data
        // with the correct boundary when we DON'T set Content-Type at all.
        const response = await axios.post(`${API_BASE_URL}/api/v1/course-materials`, formData, {
            headers: getAuthHeaders(),
            withCredentials: true,
        });
        return response.data.data ?? response.data;
    },

    async update(id: number, data: { material_name?: string; file?: File }): Promise<CourseMaterial> {
        const formData = new FormData();
        if (data.material_name) formData.append('material_name', data.material_name);
        if (data.file) formData.append('file', data.file);
        formData.append('_method', 'PUT');

        const response = await axios.post(`${API_BASE_URL}/api/v1/course-materials/${id}`, formData, {
            headers: getAuthHeaders(),
            withCredentials: true,
        });
        return response.data.data ?? response.data;
    },

    async delete(id: number): Promise<void> {
        await apiClient.delete(`/api/v1/course-materials/${id}`);
    },
};

export default courseMaterialService;
