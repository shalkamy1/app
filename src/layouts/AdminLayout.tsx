import { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import authService from '@/services/authService';

export function AdminLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Check if user is authenticated
    if (!authService.isAuthenticated()) {
        return <Navigate to="/login" replace />;
    }

    // Block students and users with no role assigned.
    // Any other role (including custom admin-created roles) is allowed in.
    const user = authService.getUser();
    const blockedRoles = ['student', 'unknown', ''];
    if (!user || blockedRoles.includes(user.role)) {
        authService.logout();
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="h-screen w-full bg-slate-50 flex overflow-hidden">
            <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
            <div className="flex-1 flex flex-col min-w-0 h-full">
                <Header onMenuToggle={() => setSidebarOpen(true)} />
                <main className="flex-1 overflow-auto p-4 md:p-6 relative">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
