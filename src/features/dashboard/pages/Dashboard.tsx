import authService from '@/services/authService';
import { AdminDashboard } from '../components/AdminDashboard';
import { TeacherDashboard } from '../components/TeacherDashboard';
import { StudentAffairsDashboard } from '../components/StudentAffairsDashboard';

export function Dashboard() {
    const user = authService.getUser();
    const role = user?.role;

    switch (role) {
        case 'faculty_member':
            return <TeacherDashboard />;
        case 'student_affair':
            return <StudentAffairsDashboard />;
        case 'admin':
        default:
            return <AdminDashboard />;
    }
}
