import apiClient from './apiClient';

export interface AttendanceSession {
    id: number;
    teacher_course_id: number;
    date: string;
    expires_at: string;
    token: string;
    attendances_count?: number;
    created_at?: string;
    updated_at?: string;
    attendances?: AttendanceRecord[];
}

export interface AttendanceRecord {
    id: number;
    attendance_session_id: number;
    student_id: number;
    status: 'present' | 'absent' | 'late' | 'excused';
    student?: {
        id: number;
        code?: string;
        user?: {
            name: string;
            email: string;
        };
    };
    created_at?: string;
}

const attendanceService = {
    async getSessions(teacherCourseId: number): Promise<AttendanceSession[]> {
        const response = await apiClient.get(`/api/v1/teacher-courses/${teacherCourseId}/attendance-sessions`);
        let raw = response.data.data ?? response.data;
        if (raw && !Array.isArray(raw) && raw.data) raw = raw.data;
        return Array.isArray(raw) ? raw : [];
    },

    async generateSession(teacherCourseId: number, data: { date: string; expires_in_minutes: number }): Promise<AttendanceSession> {
        const response = await apiClient.post(`/api/v1/teacher-courses/${teacherCourseId}/attendance-sessions`, data);
        return response.data.data ?? response.data;
    },

    async getSessionDetails(sessionId: number): Promise<AttendanceSession> {
        const response = await apiClient.get(`/api/v1/attendance-sessions/${sessionId}`);
        return response.data.data ?? response.data;
    },

    async scanQR(token: string): Promise<AttendanceRecord> {
        const response = await apiClient.post(`/api/v1/attendance/scan`, { token });
        return response.data.data ?? response.data;
    },

    async refreshToken(sessionId: number): Promise<AttendanceSession> {
        const response = await apiClient.post(`/api/v1/attendance-sessions/${sessionId}/refresh`);
        return response.data.data ?? response.data;
    }
};

export default attendanceService;
