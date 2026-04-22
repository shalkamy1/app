import apiClient from './apiClient';
import type { Student } from '@/types/database';

const studentService = {
    async getAll(): Promise<Student[]> {
        const response = await apiClient.get('/api/v1/students?per_page=all');
        let raw = response.data.data ?? response.data;
        if (raw && !Array.isArray(raw) && raw.data) raw = raw.data;
        return Array.isArray(raw) ? raw : [];
    },

    async getById(id: number): Promise<Student> {
        const response = await apiClient.get(`/api/v1/students/${id}`);
        return response.data.data ?? response.data;
    },

    async create(data: { user_id: number; credit_hours: number; program_id?: number; program?: string; level: number }): Promise<Student> {
        const response = await apiClient.post('/api/v1/students', data);
        return response.data.data ?? response.data;
    },

    async update(id: number, data: { credit_hours?: number; program_id?: number; program?: string; level?: number }): Promise<Student> {
        const response = await apiClient.put(`/api/v1/students/${id}`, data);
        return response.data.data ?? response.data;
    },

    async delete(id: number): Promise<void> {
        await apiClient.delete(`/api/v1/students/${id}`);
    },

    // Student-specific endpoints
    async getAvailableCourses(studentId: number) {
        const response = await apiClient.get(`/api/v1/students/${studentId}/available-courses`);
        return response.data.data ?? response.data;
    },

    async getSemesterGPA(studentId: number, semesterId: number) {
        const response = await apiClient.get(`/api/v1/students/${studentId}/gpa/${semesterId}`);
        return response.data.data ?? response.data;
    },

    async getCGPA(studentId: number) {
        const response = await apiClient.get(`/api/v1/students/${studentId}/cgpa`);
        return response.data.data ?? response.data;
    },

    async getTranscript(studentId: number) {
        const response = await apiClient.get(`/api/v1/students/${studentId}/transcript`);
        return response.data.data ?? response.data;
    },

    async getGraduationPercentage(studentId: number) {
        const response = await apiClient.get(`/api/v1/students/${studentId}/graduation-percentage`);
        return response.data.data ?? response.data;
    },

    async getHonorStatus(studentId: number) {
        const response = await apiClient.get(`/api/v1/students/${studentId}/honor-status`);
        return response.data.data ?? response.data;
    },
};

export default studentService;
