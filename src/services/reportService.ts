import apiClient from './apiClient';

export interface EnrollmentTrendData {
    department: string;
    undergrad: number;
    grad: number;
    total: number;
    change: string;
    trend: 'up' | 'down';
}

export interface PerformanceDeptData {
    department: string;
    avgGPA: number;
    passRate: number;
    failRate: number;
    deansListPct: number;
    totalStudents: number;
}

export interface PerformanceSummary {
    avgGPA: number;
    passRate: number;
    failRate: number;
    deansListPct: number;
}

export interface AcademicPerformanceData {
    departments: PerformanceDeptData[];
    summary: PerformanceSummary;
}

const reportService = {
    async getEnrollmentTrends(): Promise<EnrollmentTrendData[]> {
        const response = await apiClient.get('/api/v1/reports/enrollment-trends');
        let raw = response.data.data ?? response.data;
        if (raw && !Array.isArray(raw) && raw.data) raw = raw.data;
        return Array.isArray(raw) ? raw : [];
    },

    async getAcademicPerformance(): Promise<AcademicPerformanceData> {
        const response = await apiClient.get('/api/v1/reports/academic-performance');
        const raw = response.data.data ?? response.data;
        return raw as AcademicPerformanceData;
    }
};

export default reportService;
