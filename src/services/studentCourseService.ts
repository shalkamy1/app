import apiClient from './apiClient';
import type { StudentCourse } from '@/types/database';

const studentCourseService = {
    async getAll(params?: { student_id?: number; teacher_course_id?: number; status?: string; semester_id?: number }): Promise<StudentCourse[]> {
        const queryParams = new URLSearchParams();
        queryParams.append('per_page', 'all');
        if (params) {
            if (params.student_id) queryParams.append('student_id', params.student_id.toString());
            if (params.teacher_course_id) queryParams.append('teacher_course_id', params.teacher_course_id.toString());
            if (params.status) queryParams.append('status', params.status);
            if (params.semester_id) queryParams.append('semester_id', params.semester_id.toString());
        }
        
        const response = await apiClient.get(`/api/v1/student-courses?${queryParams.toString()}`);
        let raw = response.data.data ?? response.data;
        if (raw && !Array.isArray(raw) && raw.data) raw = raw.data;
        return Array.isArray(raw) ? raw : [];
    },

    async getById(id: number): Promise<StudentCourse> {
        const response = await apiClient.get(`/api/v1/student-courses/${id}`);
        return response.data.data ?? response.data;
    },

    async create(data: { student_id: number; teacher_course_id: number; status: string; registered_at?: string }): Promise<StudentCourse> {
        const response = await apiClient.post('/api/v1/student-courses', data);
        return response.data.data ?? response.data;
    },

    async update(id: number, data: { status?: string; total_score?: number; letter_grade?: string; grade_points?: number }): Promise<StudentCourse> {
        const response = await apiClient.put(`/api/v1/student-courses/${id}`, data);
        return response.data.data ?? response.data;
    },

    async delete(id: number): Promise<void> {
        await apiClient.delete(`/api/v1/student-courses/${id}`);
    }
};

export default studentCourseService;
