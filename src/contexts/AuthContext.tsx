import { createContext, useContext, useState, type ReactNode } from 'react';
import authService, { type AuthUser } from '@/services/authService';
import { hasRouteAccess } from '@/config/roles';

interface AuthContextType {
    user: AuthUser | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    hasAccess: (path: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(() => authService.getUser());
    const [token, setToken] = useState<string | null>(() => authService.getToken());
    const [isLoading] = useState(false);

    const login = async (email: string, password: string) => {
        const response = await authService.login(email, password);
        setToken(response.token);
        setUser(response.user);
    };

    const logout = async () => {
        await authService.logout();
        setToken(null);
        setUser(null);
    };

    const hasAccess = (path: string): boolean => {
        return hasRouteAccess(user?.role, path);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isAuthenticated: !!token,
                isLoading,
                login,
                logout,
                hasAccess,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextType {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
