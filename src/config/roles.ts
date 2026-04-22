// Role-based authorization configuration
// Backend role values from UserController.php: student, faculty_member, student_affair, admin

export type UserRole = 'admin' | 'faculty_member' | 'student_affair' | 'student';

export const ROLE_LABELS: Record<UserRole, string> = {
    admin: 'Administrator',
    faculty_member: 'Faculty Member',
    student_affair: 'Student Affairs',
    student: 'Student',
};

// Roles allowed to access the admin panel (students are blocked)
export const ALLOWED_PANEL_ROLES: UserRole[] = ['admin', 'faculty_member', 'student_affair'];

// Route access configuration: which roles can access which route prefixes
const FACULTY_ROUTES = [
    '/dashboard',
    '/teacher-courses', // Maps to My Courses
    '/my-profile',      // Redirects to their specific /faculty/:id
    '/faculty',         // Needed exactly to access /faculty/:id
];

const STUDENT_AFFAIR_ROUTES = [
    '/dashboard',
    '/students',
    '/registration',
    '/requests',
    '/conflicts',
    '/student-affairs',
    '/student-requests',
    '/student-phones',
    '/reports',
];

// Admin has access to everything
const ADMIN_ROUTES = ['*'];

export const ROLE_ROUTE_ACCESS: Record<string, string[]> = {
    admin: ADMIN_ROUTES,
    faculty_member: FACULTY_ROUTES,
    student_affair: STUDENT_AFFAIR_ROUTES,
};

/**
 * Check if a given role has access to a specific route path.
 */
export function hasRouteAccess(role: string | undefined, path: string): boolean {
    if (!role) return false;
    if (role === 'student') return false;

    const allowedRoutes = ROLE_ROUTE_ACCESS[role];
    if (!allowedRoutes) return false;

    // Admin has wildcard access
    if (allowedRoutes.includes('*')) return true;

    // Check if the path starts with any allowed route prefix
    return allowedRoutes.some(route => path === route || path.startsWith(route + '/'));
}

// Sidebar sections each role can see (by section name)
export const ROLE_SIDEBAR_SECTIONS: Record<string, string[]> = {
    admin: ['GENERAL', 'INSTITUTION', 'OPERATIONS', 'ACADEMICS', 'INSIGHTS', 'SYSTEM'],
    faculty_member: ['GENERAL', 'FACULTY PORTAL'],
    student_affair: ['GENERAL', 'INSTITUTION', 'OPERATIONS', 'INSIGHTS'],
};

// Sidebar menu items each role can see (by item title) — for finer control within sections
export const ROLE_SIDEBAR_ITEMS: Record<string, string[]> = {
    admin: [], // empty means all items are visible
    faculty_member: [
        'Dashboard',
        'My Profile',
        'My Courses',
    ],
    student_affair: [
        'Dashboard',
        'Academic Core',
        'Registration',
        'Student Affairs',
        'Reports & Analytics',
    ],
};

