import apiClient from './apiClient';
import type { StudentAffair, StudentRequest, StudentPhone } from '@/types/database';

const studentAffairsService = {
    // ── Student Affairs ──
    async getAll(): Promise<StudentAffair[]> {
        const response = await apiClient.get('/api/v1/student-affairs?per_page=all');
        let raw = response.data.data ?? response.data;
        if (raw && !Array.isArray(raw) && raw.data) raw = raw.data;
        return Array.isArray(raw) ? raw : [];
    },

    async getById(id: number): Promise<StudentAffair> {
        const response = await apiClient.get(`/api/v1/student-affairs/${id}`);
        return response.data.data ?? response.data;
    },

    async create(data: { user_id: number; department: string }): Promise<StudentAffair> {
        const response = await apiClient.post('/api/v1/student-affairs', data);
        return response.data.data ?? response.data;
    },

    async update(id: number, data: { department?: string }): Promise<StudentAffair> {
        const response = await apiClient.put(`/api/v1/student-affairs/${id}`, data);
        return response.data.data ?? response.data;
    },

    async delete(id: number): Promise<void> {
        await apiClient.delete(`/api/v1/student-affairs/${id}`);
    },

    // ── Student Requests ──
    async getRequests(): Promise<StudentRequest[]> {
        const response = await apiClient.get('/api/v1/student-requests?per_page=all');
        let raw = response.data.data ?? response.data;
        if (raw && !Array.isArray(raw) && raw.data) raw = raw.data;
        return Array.isArray(raw) ? raw : [];
    },

    async getRequestById(id: number): Promise<StudentRequest> {
        const response = await apiClient.get(`/api/v1/student-requests/${id}`);
        return response.data.data ?? response.data;
    },

    async createRequest(data: {
        student_id: number;
        request_type: string;
        details: string;
        status: string;
        comment?: string;
    }): Promise<StudentRequest> {
        const response = await apiClient.post('/api/v1/student-requests', data);
        return response.data.data ?? response.data;
    },

    async updateRequest(id: number, data: {
        request_type?: string;
        details?: string;
        status?: string;
        comment?: string;
    }): Promise<StudentRequest> {
        const response = await apiClient.put(`/api/v1/student-requests/${id}`, data);
        return response.data.data ?? response.data;
    },

    async deleteRequest(id: number): Promise<void> {
        await apiClient.delete(`/api/v1/student-requests/${id}`);
    },

    // ── Student Phones ──
    async getPhones(): Promise<StudentPhone[]> {
        const response = await apiClient.get('/api/v1/student-phones?per_page=all');
        let raw = response.data.data ?? response.data;
        if (raw && !Array.isArray(raw) && raw.data) raw = raw.data;
        return Array.isArray(raw) ? raw : [];
    },

    async getPhoneById(id: number): Promise<StudentPhone> {
        const response = await apiClient.get(`/api/v1/student-phones/${id}`);
        return response.data.data ?? response.data;
    },

    async createPhone(data: { student_id: number; phone: string }): Promise<StudentPhone> {
        const response = await apiClient.post('/api/v1/student-phones', data);
        return response.data.data ?? response.data;
    },

    async updatePhone(id: number, data: { phone: string }): Promise<StudentPhone> {
        const response = await apiClient.put(`/api/v1/student-phones/${id}`, data);
        return response.data.data ?? response.data;
    },

    async deletePhone(id: number): Promise<void> {
        await apiClient.delete(`/api/v1/student-phones/${id}`);
    },
};

export default studentAffairsService;
