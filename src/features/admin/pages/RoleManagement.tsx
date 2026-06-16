import { useState, useEffect } from 'react';
import { Search, Plus, Eye, Edit2, Trash2, Shield, Users, Loader2, AlertCircle } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import adminService from '@/services/adminService';
import type { Role, Permission } from '@/types/database';
import { DataPagination } from '@/components/ui/DataPagination';
import { useFormValidation } from '@/hooks/useFormValidation';

interface RoleForm {
    name: string;
    description: string;
    permissions: string[];
}

const emptyForm: RoleForm = { name: '', description: '', permissions: [] };

export function RoleManagement() {
    const [roles, setRoles] = useState<Role[]>([]);
    const [allPermissions, setAllPermissions] = useState<Permission[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    const [searchTerm, setSearchTerm] = useState('');

    const [modalOpen, setModalOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);

    const [editing, setEditing] = useState<Role | null>(null);
    const [viewing, setViewing] = useState<Role | null>(null);
    const [deleting, setDeleting] = useState<Role | null>(null);

    const [form, setForm] = useState<RoleForm>(emptyForm);

    const { errors, validate, clearError, resetErrors, inputClass } = useFormValidation<RoleForm>({
        name: [
            { type: 'required', message: 'Role name is required.' },
            { type: 'minLength', value: 2, message: 'Role name must be at least 2 characters.' },
            { type: 'pattern', value: /^\S+$/, message: 'Role name must not contain spaces.' },
        ],
    });

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;

    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');
            const [rolesData, permsData] = await Promise.all([
                adminService.getRoles(),
                adminService.getPermissions()
            ]);
            setRoles(rolesData);
            setAllPermissions(permsData);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to fetch roles and permissions.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const filtered = roles.filter(r => r.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const openAdd = () => {
        setEditing(null);
        setForm({ ...emptyForm });
        resetErrors();
        setModalOpen(true);
    };

    const openEdit = (r: Role) => {
        setEditing(r);
        // We know r.permissions might be an array of Permission objects from API
        // @ts-ignore - The API returns nested permissions objects
        const currentPerms = Array.isArray(r.permissions) ? r.permissions.map(p => p.name || p) : [];
        setForm({
            name: r.name,
            description: '', // Description is not in standard Spatie, we can just leave it empty
            permissions: currentPerms
        });
        resetErrors();
        setModalOpen(true);
    };

    const openView = (r: Role) => { setViewing(r); setViewOpen(true); };
    const openDelete = (r: Role) => { setDeleting(r); setDeleteOpen(true); };

    const handleSave = async () => {
        if (!validate(form)) return;
        try {
            setSaving(true);
            let savedRole: Role;

            if (editing) {
                savedRole = await adminService.updateRole(editing.id, { name: form.name });
            } else {
                savedRole = await adminService.createRole({ name: form.name });
            }

            // Sync permissions if required
            if (form.permissions.length >= 0) {
                await adminService.syncRolePermissions(savedRole.id, form.permissions);
            }

            await fetchData();
            setModalOpen(false);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to save role.');
            setModalOpen(false);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleting) return;
        try {
            await adminService.deleteRole(deleting.id);
            await fetchData();
            setDeleteOpen(false);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to delete role.');
            setDeleteOpen(false);
        }
    };

    const togglePerm = (permName: string) => {
        setForm(f => ({
            ...f,
            permissions: f.permissions.includes(permName)
                ? f.permissions.filter(p => p !== permName)
                : [...f.permissions, permName]
        }));
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                <span className="ml-3 text-slate-500">Loading roles...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Role Management</h1>
                    <p className="text-slate-500 text-sm mt-1">Configure roles, permissions, and access control policies.</p>
                </div>
                <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 w-fit">
                    <Plus size={16} /> Create Role
                </button>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 flex items-center gap-2">
                    <AlertCircle size={16} /> {error}
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
                <div className="relative w-full sm:max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="text" placeholder="Search roles..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none" />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((role) => {
                    // @ts-ignore - The API returns nested permissions objects
                    const perms = Array.isArray(role.permissions) ? role.permissions : [];
                    const isSystemRole = (role as any).is_system_role;

                    return (
                        <div key={role.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 hover:shadow-md transition-shadow relative">
                            {isSystemRole && (
                                <div className="absolute top-0 right-0 px-2 py-1 bg-slate-100 text-slate-500 text-[10px] uppercase font-bold tracking-wider rounded-bl-lg rounded-tr-xl">System Role</div>
                            )}
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg"><Shield size={20} /></div>
                                    <div>
                                        <h3 className="text-base font-semibold text-slate-800">{role.name}</h3>
                                        <p className="text-xs text-slate-400 mt-0.5 font-mono text-[10px]">{role.guard_name}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-1">
                                    <button onClick={() => openView(role)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Eye size={14} /></button>
                                    {!isSystemRole && (
                                        <>
                                            <button onClick={() => openEdit(role)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Edit2 size={14} /></button>
                                            <button onClick={() => openDelete(role)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"><Trash2 size={14} /></button>
                                        </>
                                    )}
                                </div>
                            </div>
                            <div className="flex items-center justify-between text-xs text-slate-500 mb-3">
                                <span className="flex items-center gap-1"><Users size={12} /> Users</span>
                                <span>{perms.length}/{allPermissions.length} permissions</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-1.5">
                                <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${allPermissions.length ? (perms.length / allPermissions.length) * 100 : 0}%` }}></div>
                            </div>
                            <div className="flex flex-wrap gap-1 mt-3">
                                {perms.slice(0, 5).map((p: any) => (<span key={p.id || p} className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-xs">{p.name || p}</span>))}
                                {perms.length > 5 && <span className="bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded text-xs font-medium">+{perms.length - 5} more</span>}
                            </div>
                        </div>
                    );
                })}
                {filtered.length === 0 && <div className="col-span-2 text-center text-slate-400 py-12">No roles found.</div>}
            </div>

            <DataPagination
                currentPage={currentPage}
                totalPages={Math.ceil(filtered.length / itemsPerPage)}
                totalItems={filtered.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
            />

            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Role' : 'Create Role'} size="lg">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Role Name <span className="text-red-500">*</span></label>
                        <input type="text" value={form.name} onChange={e => { setForm({ ...form, name: e.target.value }); clearError('name'); }}
                            className={inputClass('name')} placeholder="e.g. department_head" />
                        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Permissions</label>
                        <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-3 bg-slate-50 rounded-lg border border-slate-200">
                            {allPermissions.map((perm) => (
                                <label key={perm.id} className="flex items-center gap-2 cursor-pointer text-sm text-slate-700 hover:text-indigo-600">
                                    <input type="checkbox" checked={form.permissions.includes(perm.name)} onChange={() => togglePerm(perm.name)} className="rounded border-slate-300 text-indigo-600" />
                                    {perm.name}
                                </label>
                            ))}
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                        <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                        <button onClick={handleSave} disabled={saving} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 shadow-sm shadow-indigo-200 disabled:opacity-50">
                            {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Role'}
                        </button>
                    </div>
                </div>
            </Modal>

            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Role Details" size="lg">
                {viewing && (
                    <div className="space-y-4">
                        {Object.entries({
                            Name: viewing.name,
                            Guard: viewing.guard_name,
                            // @ts-ignore
                            Type: (viewing as any).is_system_role ? 'System Role' : 'Custom Role',
                            Created: new Date(viewing.created_at || '').toLocaleDateString()
                        }).map(([k, v]) => (
                            <div key={k} className="flex justify-between py-2 border-b border-slate-100 last:border-0">
                                <span className="text-sm text-slate-500">{k}</span>
                                <span className="text-sm font-medium text-slate-800">{v}</span>
                            </div>
                        ))}
                        <div>
                            {/* @ts-ignore */}
                            <span className="text-sm font-medium text-slate-700">Permissions ({(viewing.permissions || []).length})</span>
                            <div className="flex flex-wrap gap-1.5 mt-2">
                                {/* @ts-ignore */}
                                {(viewing.permissions || []).map((p: any) => (
                                    <span key={p.id || p} className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-xs font-medium">{p.name || p}</span>
                                ))}
                                {/* @ts-ignore */}
                                {(!viewing.permissions || viewing.permissions.length === 0) && (
                                    <span className="text-xs text-slate-400 italic">No permissions assigned</span>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </Modal>

            <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete}
                title="Delete Role?" message={`Delete role "${deleting?.name}"? Users with this role will lose their permissions.`} />
        </div>
    );
}
