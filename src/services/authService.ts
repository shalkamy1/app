import apiClient from './apiClient';
import type { UserRole } from '@/config/roles';

export interface LoginResponse {
    token: string;
    user: AuthUser;
}

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: string;
    faculty_id?: number;
    profile_picture_url?: string;
    /** Flat list of permission names granted via the user's role */
    permissions: string[];
}

/**
 * Extract the role string from the API user object.
 * Handles both:
 *   - Direct 'role' string field (e.g. user.role = "admin")
 *   - Spatie 'roles' array (e.g. user.roles = [{name: "admin", ...}])
 */
function extractRole(user: any): string {
    // 1. Direct role string
    if (user?.role && typeof user.role === 'string') {
        return user.role;
    }

    // 2. Spatie roles array: [{id, name, guard_name, ...}]
    if (Array.isArray(user?.roles) && user.roles.length > 0) {
        const firstRole = user.roles[0];
        if (typeof firstRole === 'string') return firstRole;
        if (typeof firstRole?.name === 'string') return firstRole.name;
    }

    // 3. Spatie role_names array (if using getRoleNames)
    if (Array.isArray(user?.role_names) && user.role_names.length > 0) {
        return user.role_names[0];
    }

    return '';
}

const authService = {
    async login(email: string, password: string): Promise<LoginResponse> {
        // Fetch CSRF cookie first (required by Laravel Sanctum)
        await apiClient.get('/sanctum/csrf-cookie');
        const response = await apiClient.post('/api/login', { email, password });
        const data = response.data;

        const user = data.user;
        const token = data.access_token || data.token;

        // Extract role from response (handles both direct string and Spatie array)
        const role = extractRole(user);

        // Block students from accessing the admin panel
        if (role === 'student') {
            throw new Error('Students are not authorized to access the admin panel. Please use the student portal instead.');
        }

        // Block users with no role at all
        if (!role || role === 'unknown') {
            console.error('Login rejected — no role assigned:', role, 'User:', user);
            throw new Error('Your account does not have a role assigned. Please contact the administrator.');
        }

        // Normalize the user object to always have a `role` string and permissions array
        const normalizedUser: AuthUser = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: role,
            faculty_id: user.faculty_id,
            profile_picture_url: user.profile_picture_url,
            permissions: Array.isArray(user.permissions) ? user.permissions : [],
        };

        if (token) {
            localStorage.setItem('auth_token', token);
            localStorage.setItem('auth_user', JSON.stringify(normalizedUser));
        }

        return { token, user: normalizedUser };
    },

    async logout(): Promise<void> {
        try {
            await apiClient.post('/api/logout');
        } finally {
            localStorage.removeItem('auth_token');
            localStorage.removeItem('auth_user');
        }
    },

    async register(name: string, email: string, password: string): Promise<LoginResponse> {
        const response = await apiClient.post('/api/register', { name, email, password });
        const data = response.data;

        if (data.token) {
            localStorage.setItem('auth_token', data.token);
            localStorage.setItem('auth_user', JSON.stringify(data.user));
        }

        return data;
    },

    async forgotPassword(email: string): Promise<{ status: string }> {
        await apiClient.get('/sanctum/csrf-cookie');
        const response = await apiClient.post('/api/forgot-password', { email });
        return response.data;
    },

    async resetPassword(data: { token: string; email: string; password: string; password_confirmation: string }): Promise<{ status: string }> {
        await apiClient.get('/sanctum/csrf-cookie');
        const response = await apiClient.post('/api/reset-password', data);
        return response.data;
    },

    getToken(): string | null {
        return localStorage.getItem('auth_token');
    },

    getUser(): AuthUser | null {
        const user = localStorage.getItem('auth_user');
        return user ? JSON.parse(user) : null;
    },

    updateStoredUser(data: Partial<AuthUser>): void {
        const currentUser = this.getUser();
        if (currentUser) {
            const updated = { ...currentUser, ...data };
            localStorage.setItem('auth_user', JSON.stringify(updated));
        }
    },

    isAuthenticated(): boolean {
        return !!localStorage.getItem('auth_token');
    },
};

export default authService;
