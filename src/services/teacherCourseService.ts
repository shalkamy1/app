import apiClient from './apiClient';
import type { TeacherCourse, GradeComponent, Grade } from '@/types/database';

const teacherCourseService = {
    // ── Teacher Courses (Sections) ──
    async getAll(params?: Record<string, any>): Promise<TeacherCourse[]> {
        const queryParams = new URLSearchParams({ per_page: 'all' });
        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                if (value !== undefined && value !== null) {
                    queryParams.append(key, String(value));
                }
            });
        }
        const response = await apiClient.get(`/api/v1/teacher-courses?${queryParams.toString()}`);
        let raw = response.data.data ?? response.data;
        if (raw && !Array.isArray(raw) && raw.data) raw = raw.data;
        return Array.isArray(raw) ? raw : [];
    },

    async getById(id: number): Promise<TeacherCourse> {
        const response = await apiClient.get(`/api/v1/teacher-courses/${id}`);
        return response.data.data ?? response.data;
    },

    async create(data: {
        semester_id: number;
        teacher_id: number;
        course_id: number;
        schedule?: string;
        day?: string;
        capacity: number;
        duration: number;
        session_type: string;
        room?: string;
        section?: string;
    }): Promise<TeacherCourse> {
        const response = await apiClient.post('/api/v1/teacher-courses', data);
        return response.data.data ?? response.data;
    },

    async update(id: number, data: Partial<Omit<TeacherCourse, 'id' | 'created_at' | 'updated_at'>>): Promise<TeacherCourse> {
        const response = await apiClient.put(`/api/v1/teacher-courses/${id}`, data);
        return response.data.data ?? response.data;
    },

    async delete(id: number): Promise<void> {
        await apiClient.delete(`/api/v1/teacher-courses/${id}`);
    },

    // ── Grade Components ──
    async getGradeComponents(teacherCourseId: number): Promise<GradeComponent[]> {
        const response = await apiClient.get(`/api/v1/teacher-courses/${teacherCourseId}/grade-components`);
        let raw = response.data.data ?? response.data;
        if (raw && !Array.isArray(raw) && raw.data) raw = raw.data;
        return Array.isArray(raw) ? raw : [];
    },

    async createGradeComponent(teacherCourseId: number, data: {
        name: string;
        type: string;
        max_score: number;
        weight_percentage: number;
        is_active: boolean;
    }): Promise<GradeComponent> {
        const response = await apiClient.post(`/api/v1/teacher-courses/${teacherCourseId}/grade-components`, data);
        return response.data.data ?? response.data;
    },

    async validateGradeComponents(teacherCourseId: number) {
        const response = await apiClient.get(`/api/v1/teacher-courses/${teacherCourseId}/grade-components/validate`);
        return response.data;
    },

    async updateGradeComponent(id: number, data: {
        name?: string;
        type?: string;
        max_score?: number;
        weight_percentage?: number;
        is_active?: boolean;
    }): Promise<GradeComponent> {
        const response = await apiClient.put(`/api/v1/grade-components/${id}`, data);
        return response.data.data ?? response.data;
    },

    async deleteGradeComponent(id: number): Promise<void> {
        await apiClient.delete(`/api/v1/grade-components/${id}`);
    },

    // ── Grades ──
    async enterGrade(data: {
        student_course_id: number;
        grade_component_id: number;
        score: number;
        remarks?: string;
    }): Promise<Grade> {
        const response = await apiClient.post('/api/v1/grades', data);
        return response.data.data ?? response.data;
    },

    async bulkEnterGrades(data: {
        grade_component_id: number;
        scores: Array<{ student_course_id: number; score: number; remarks?: string }>;
    }) {
        const response = await apiClient.post('/api/v1/grades/bulk', data);
        return response.data;
    },
    async finalizeCourse(teacherCourseId: number) {
        const response = await apiClient.post(`/api/v1/teacher-courses/${teacherCourseId}/finalize-grades`);
        return response.data;
    },
};

export default teacherCourseService;
