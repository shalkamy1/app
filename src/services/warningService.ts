import apiClient from './apiClient';

export interface SendWarningPayload {
    type: 'academic_warning' | 'attendance_warning' | 'at_risk_alert';
    title: string;
    message: string;
}

const warningService = {
    /**
     * Send a warning notification to a specific student.
     * POST /api/v1/admin/students/{studentId}/send-warning
     */
    sendWarning: async (studentId: number, payload: SendWarningPayload) => {
        const response = await apiClient.post(
            `/api/v1/admin/students/${studentId}/send-warning`,
            payload
        );
        return response.data;
    },
};

export default warningService;
