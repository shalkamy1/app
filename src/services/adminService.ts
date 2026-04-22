import apiClient from './apiClient';
import type { Role, Permission } from '@/types/database';

const adminService = {
    // ── Roles ──
    async getRoles(): Promise<Role[]> {
        const response = await apiClient.get('/api/v1/admin/roles?per_page=all');
        let raw = response.data.data ?? response.data;
        if (raw && !Array.isArray(raw) && raw.data) raw = raw.data;
        return Array.isArray(raw) ? raw : [];
    },

    async getRoleById(id: number): Promise<Role> {
        const response = await apiClient.get(`/api/v1/admin/roles/${id}`);
        return response.data.data ?? response.data;
    },

    async createRole(data: { name: string }): Promise<Role> {
        const response = await apiClient.post('/api/v1/admin/roles', data);
        return response.data.data ?? response.data;
    },

    async updateRole(id: number, data: { name: string }): Promise<Role> {
        const response = await apiClient.put(`/api/v1/admin/roles/${id}`, data);
        return response.data.data ?? response.data;
    },

    async deleteRole(id: number): Promise<void> {
        await apiClient.delete(`/api/v1/admin/roles/${id}`);
    },

    // ── Permissions ──
    async getPermissions(): Promise<Permission[]> {
        const response = await apiClient.get('/api/v1/admin/permissions?per_page=all');
        let raw = response.data.data ?? response.data;
        if (raw && !Array.isArray(raw) && raw.data) raw = raw.data;
        return Array.isArray(raw) ? raw : [];
    },

    async getPermissionById(id: number): Promise<Permission> {
        const response = await apiClient.get(`/api/v1/admin/permissions/${id}`);
        return response.data.data ?? response.data;
    },

    async createPermission(data: { name: string }): Promise<Permission> {
        const response = await apiClient.post('/api/v1/admin/permissions', data);
        return response.data.data ?? response.data;
    },

    async updatePermission(id: number, data: { name: string }): Promise<Permission> {
        const response = await apiClient.put(`/api/v1/admin/permissions/${id}`, data);
        return response.data.data ?? response.data;
    },

    async deletePermission(id: number): Promise<void> {
        await apiClient.delete(`/api/v1/admin/permissions/${id}`);
    },

    // ── Role Permissions ──
    async getRolePermissions(roleId: number): Promise<Permission[]> {
        const response = await apiClient.get(`/api/v1/admin/roles/${roleId}/permissions`);
        let raw = response.data.data ?? response.data;
        if (raw && !Array.isArray(raw) && raw.data) raw = raw.data;
        return Array.isArray(raw) ? raw : [];
    },

    async syncRolePermissions(roleId: number, permissions: string[]): Promise<void> {
        await apiClient.post(`/api/v1/admin/roles/${roleId}/permissions`, { permissions });
    },

    // ── User Roles ──
    async getUserRoles(userId: number): Promise<Role[]> {
        const response = await apiClient.get(`/api/v1/admin/users/${userId}/roles`);
        let raw = response.data.data ?? response.data;
        if (raw && !Array.isArray(raw) && raw.data) raw = raw.data;
        return Array.isArray(raw) ? raw : [];
    },

    async assignRole(userId: number, role: string): Promise<void> {
        await apiClient.post(`/api/v1/admin/users/${userId}/roles`, { role });
    },

    async revokeRole(userId: number, roleId: number): Promise<void> {
        await apiClient.delete(`/api/v1/admin/users/${userId}/roles/${roleId}`);
    },
};

export default adminService;
