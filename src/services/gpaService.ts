import apiClient from './apiClient';

export interface GPAOverviewData {
    id: string; // The backend generates a stable ID wrapper for this mock representation
    student: string; // From student.user.name
    studentId: string; // Formatted STU001
    program: string;
    cumGPA: number;
    termGPA: number; // Last semester GPA or cumulative fallback
    credits: number;
    standing: string;
}

const gpaService = {
    /**
     * Get the aggregated overview of passing/failing rates across all students.
     */
    async getOverview(): Promise<GPAOverviewData[]> {
        const response = await apiClient.get('/api/v1/gpa-overview');
        let raw = response.data.data ?? response.data;
        if (raw && !Array.isArray(raw) && raw.data) raw = raw.data;
        return Array.isArray(raw) ? raw : [];
    }
};

export default gpaService;
