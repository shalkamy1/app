import { Navigate, Outlet } from 'react-router-dom';
import authService from '@/services/authService';
import type { UserRole } from '@/config/roles';

interface RoleGuardProps {
    allowedRoles: UserRole[];
}

/**
 * Route guard that checks if the current user's role is in the allowed list.
 * Wraps child routes — renders <Outlet /> if authorized, redirects to /unauthorized otherwise.
 */
export function RoleGuard({ allowedRoles }: RoleGuardProps) {
    const user = authService.getUser();
    const userRole = user?.role as UserRole | undefined;

    // If no user or role, redirect to login
    if (!user || !userRole) {
        return <Navigate to="/login" replace />;
    }

    // Check if user's role is allowed
    if (!allowedRoles.includes(userRole)) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <Outlet />;
}
