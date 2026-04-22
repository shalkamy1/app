import { createBrowserRouter, Navigate } from 'react-router-dom';
import { LoginPage } from '@/pages/LoginPage';
import { UnauthorizedPage } from '@/pages/UnauthorizedPage';
import { AdminLayout } from '@/layouts/AdminLayout';
import { RoleGuard } from '@/components/auth/RoleGuard';
import { Dashboard } from '@/features/dashboard/pages/Dashboard';
import { StudentsList } from '@/features/students/pages/StudentsList';
import { StudentProfile } from '@/features/students/pages/StudentProfile';
import { FacultyMembersList } from '@/features/faculty/pages/FacultyMembersList';
import { FacultyMemberDetail } from '@/features/faculty/pages/FacultyMemberDetail';
import { TeacherCourseAssignments } from '@/features/faculty/pages/TeacherCourseAssignments';
import { TeacherCourseDetail } from '@/features/faculty/pages/TeacherCourseDetail';
import { StudentAffairsList } from '@/features/student-affairs/pages/StudentAffairsList';
import { StudentAffairsDetail } from '@/features/student-affairs/pages/StudentAffairsDetail';
import { StudentRequestsList } from '@/features/student-affairs/pages/StudentRequestsList';
import { StudentPhonesList } from '@/features/student-affairs/pages/StudentPhonesList';
import { ProgramsList } from '@/features/academics/pages/ProgramsList';
import { Semesters } from '@/features/academics/pages/Semesters';
import { CourseCatalog } from '@/features/courses/pages/CourseCatalog';
import { Prerequisites } from '@/features/courses/pages/Prerequisites';
import { RegistrationHub } from '@/features/registration/pages/RegistrationHub';
import { RegistrationRequests } from '@/features/registration/pages/RegistrationRequests';
import { ScheduleConflicts } from '@/features/registration/pages/ScheduleConflicts';
import { ClassSchedules } from '@/features/scheduling/pages/ClassSchedules';
import { RoomManagement } from '@/features/scheduling/pages/RoomManagement';
import { AcademicCalendar } from '@/features/scheduling/pages/AcademicCalendar';
import { GradesManagement } from '@/features/performance/pages/GradesManagement';
import { GPAOverview } from '@/features/performance/pages/GPAOverview';
import { EnrollmentReport } from '@/features/reports/pages/EnrollmentReport';
import { PerformanceReport } from '@/features/reports/pages/PerformanceReport';
import { UserManagement } from '@/features/admin/pages/UserManagement';
import { RoleManagement } from '@/features/admin/pages/RoleManagement';
import { SystemSettings } from '@/features/admin/pages/SystemSettings';
import authService from '@/services/authService';

function MyProfileRedirect() {
    const user = authService.getUser();
    if (user?.faculty_id) {
        return <Navigate to={`/faculty/${user.faculty_id}`} replace />;
    }
    // Fallback if not specifically a faculty account with an ID (e.g. admin trying to hit it)
    return <Navigate to="/dashboard" replace />;
}

export const router = createBrowserRouter([
    {
        path: '/',
        element: <AdminLayout />,
        children: [
            {
                index: true,
                element: <Navigate to="/dashboard" replace />,
            },

            // ── Shared routes (all allowed roles) ──
            {
                path: 'dashboard',
                element: <Dashboard />,
            },

            // ── Faculty-accessible routes ──
            // Admin + Faculty can access these
            {
                element: <RoleGuard allowedRoles={['admin', 'faculty_member']} />,
                children: [
                    // Profile Redirect
                    {
                        path: 'my-profile',
                        element: <MyProfileRedirect />,
                    },
                    // We must leave this accessible so the redirect works
                    { path: 'faculty/:id', element: <FacultyMemberDetail /> },
                    // Their specific courses and grades
                    { path: 'teacher-courses', element: <TeacherCourseAssignments /> },
                    { path: 'teaching/:id', element: <TeacherCourseDetail /> },
                    { path: 'grades', element: <GradesManagement /> },
                ],
            },

            // ── Student Affairs-accessible routes ──
            // Admin + Student Affairs can access these
            {
                element: <RoleGuard allowedRoles={['admin', 'student_affair']} />,
                children: [
                    { path: 'students', element: <StudentsList /> },
                    { path: 'students/:id', element: <StudentProfile /> },
                    // Registration
                    { path: 'registration', element: <RegistrationHub /> },
                    { path: 'requests', element: <RegistrationRequests /> },

                    // Student Affairs
                    { path: 'student-affairs', element: <StudentAffairsList /> },
                    { path: 'student-affairs/:id', element: <StudentAffairsDetail /> },
                    { path: 'student-requests', element: <StudentRequestsList /> },
                    { path: 'student-phones', element: <StudentPhonesList /> },
                ],
            },

            // ── Reports (all staff roles) ──
            {
                element: <RoleGuard allowedRoles={['admin', 'faculty_member', 'student_affair']} />,
                children: [
                    { path: 'reports/enrollment', element: <EnrollmentReport /> },
                    { path: 'reports/performance', element: <PerformanceReport /> },
                ],
            },

            // ── Admin-only routes ──
            {
                element: <RoleGuard allowedRoles={['admin']} />,
                children: [
                    { path: 'admin/users', element: <UserManagement /> },
                    { path: 'admin/roles', element: <RoleManagement /> },
                    { path: 'admin/settings', element: <SystemSettings /> },
                    // Academic Core (Admins only now)
                    { path: 'programs', element: <ProgramsList /> },
                    { path: 'instructors', element: <FacultyMembersList /> },
                    
                    // Course Management (Admins only now)
                    { path: 'semesters', element: <Semesters /> },
                    { path: 'courses', element: <CourseCatalog /> },
                    { path: 'prerequisites', element: <Prerequisites /> },
                    // Scheduling (Admins only now)
                    { path: 'schedules', element: <ClassSchedules /> },
                    { path: 'rooms', element: <RoomManagement /> },
                    { path: 'calendar', element: <AcademicCalendar /> },
                    // Performance (Admins only now)
                    { path: 'gpa', element: <GPAOverview /> },
                ],
            },
        ],
    },
    {
        path: 'login',
        element: <LoginPage />,
    },
    {
        path: 'unauthorized',
        element: <UnauthorizedPage />,
    },
    {
        path: '*',
        element: <Navigate to="/login" replace />,
    },
]);
