import apiClient from './apiClient';
import type { Course, StudentCourse } from '@/types/database';

const courseService = {
    // ── Courses ──
    async getAll(): Promise<Course[]> {
        const response = await apiClient.get('/api/v1/courses?per_page=all');
        let raw = response.data.data ?? response.data;
        if (raw && !Array.isArray(raw) && raw.data) raw = raw.data;
        return Array.isArray(raw) ? raw : [];
    },

    async getById(id: number): Promise<Course> {
        const response = await apiClient.get(`/api/v1/courses/${id}`);
        return response.data.data ?? response.data;
    },

    async create(data: { code: string; title: string; description?: string; credit_hours: number; programs?: { program_id: number | null; level: number }[]; prerequisites?: number[] }): Promise<Course> {
        const response = await apiClient.post('/api/v1/courses', data);
        return response.data.data ?? response.data;
    },

    async update(id: number, data: { code?: string; title?: string; description?: string; credit_hours?: number; programs?: { program_id: number | null; level: number }[]; prerequisites?: number[] }): Promise<Course> {
        const response = await apiClient.put(`/api/v1/courses/${id}`, data);
        return response.data.data ?? response.data;
    },

    async deleteCourse(id: number): Promise<void> {
        await apiClient.delete(`/api/v1/courses/${id}`);
    },

    // ── Student Courses ──
    async getStudentCourses(): Promise<StudentCourse[]> {
        const response = await apiClient.get('/api/v1/student-courses?per_page=all');
        let raw = response.data.data ?? response.data;
        if (raw && !Array.isArray(raw) && raw.data) raw = raw.data;
        return Array.isArray(raw) ? raw : [];
    },

    async getStudentCourseById(id: number): Promise<StudentCourse> {
        const response = await apiClient.get(`/api/v1/student-courses/${id}`);
        return response.data.data ?? response.data;
    },

    async createStudentCourse(data: {
        student_id: number;
        teacher_course_id: number;
        status: string;
        total_score?: number;
        letter_grade?: string;
        grade_points?: number;
        registered_at: string;
    }): Promise<StudentCourse> {
        const response = await apiClient.post('/api/v1/student-courses', data);
        return response.data.data ?? response.data;
    },

    async updateStudentCourse(id: number, data: {
        status?: string;
        total_score?: number;
        letter_grade?: string;
        grade_points?: number;
    }): Promise<StudentCourse> {
        const response = await apiClient.put(`/api/v1/student-courses/${id}`, data);
        return response.data.data ?? response.data;
    },

    async deleteStudentCourse(id: number): Promise<void> {
        await apiClient.delete(`/api/v1/student-courses/${id}`);
    },

    // Finalize grade
    async finalizeGrade(studentCourseId: number) {
        const response = await apiClient.post(`/api/v1/student-courses/${studentCourseId}/finalize`);
        return response.data.data ?? response.data;
    },

    // Get grades for a student enrollment
    async getStudentCourseGrades(studentCourseId: number) {
        const response = await apiClient.get(`/api/v1/student-courses/${studentCourseId}/grades`);
        return response.data.data ?? response.data;
    },
};

export default courseService;
