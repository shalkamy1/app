import { useState, useEffect } from 'react';
import { Search, Plus, Filter, Download, Eye, Edit2, Trash2, Loader2, AlertCircle } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import userService from '@/services/userService';
import adminService from '@/services/adminService';
import type { User, Role } from '@/types/database';
import { DataPagination } from '@/components/ui/DataPagination';
import { useAuth } from '@/contexts/AuthContext';
import { useFormValidation } from '@/hooks/useFormValidation';

interface UserForm {
    name: string;
    email: string;
    password: string;
    role: string;
}

const emptyForm: UserForm = { name: '', email: '', password: '', role: '' };

export function UserManagement() {
    const { user: currentUser } = useAuth();
    const [data, setData] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [editing, setEditing] = useState<User | null>(null);
    const [viewing, setViewing] = useState<User | null>(null);
    const [deleting, setDeleting] = useState<User | null>(null);
    const [roles, setRoles] = useState<Role[]>([]);
    const [form, setForm] = useState<UserForm>(emptyForm);

    const { errors, validate, clearError, resetErrors, inputClass } = useFormValidation<UserForm>({
        name: [
            { type: 'required' },
            { type: 'minLength', value: 2, message: 'Name must be at least 2 characters.' },
        ],
        email: [
            { type: 'required' },
            { type: 'email' },
        ],
        password: [
            {
                type: 'custom',
                validate: (val) => {
                    if (!editing && !val) return 'Password is required for new users.';
                    if (val && val.length < 8) return 'Password must be at least 8 characters.';
                    return null;
                },
            },
        ],
        role: [
            { type: 'required', message: 'Please select a role.' },
        ],
    });

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');
            const [users, rolesData] = await Promise.all([
                userService.getAll(),
                adminService.getRoles()
            ]);
            setData(users);
            setRoles(rolesData);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to load users.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const filtered = data.filter(u => [u.name, u.email].some(f => f.toLowerCase().includes(searchTerm.toLowerCase())));

    const openAdd = () => { setEditing(null); setForm({ ...emptyForm }); resetErrors(); setModalOpen(true); };
    const openEdit = (u: User) => {
        if (u.id === currentUser?.id) return;
        setEditing(u);
        setForm({ name: u.name, email: u.email, password: '', role: u.role || '' });
        resetErrors();
        setModalOpen(true);
    };
    const openView = (u: User) => { setViewing(u); setViewOpen(true); };
    const openDelete = (u: User) => {
        if (u.id === currentUser?.id) return;
        setDeleting(u);
        setDeleteOpen(true);
    };

    const handleSave = async () => {
        if (!validate(form)) return;
        try {
            setSaving(true);
            if (editing) {
                const updateData: { name?: string; email?: string; password?: string; role?: string } = { name: form.name, email: form.email };
                if (form.password) updateData.password = form.password;
                if (editing.role?.toLowerCase() !== 'student' && form.role) {
                    updateData.role = form.role;
                }
                await userService.update(editing.id, updateData);
            } else {
                await userService.create(form);
            }
            await fetchData();
            setModalOpen(false);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to save user.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleting) return;
        try {
            await userService.delete(deleting.id);
            await fetchData();
            setDeleteOpen(false);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to delete user.');
            setDeleteOpen(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                <span className="ml-3 text-slate-500">Loading users...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">System Users</h1>
                    <p className="text-slate-500 text-sm mt-1">Manage user accounts across the platform.</p>
                </div>
                <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 w-fit"><Plus size={16} /> New User</button>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 flex items-center gap-2">
                    <AlertCircle size={16} /> {error}
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col sm:flex-row gap-4 justify-between items-center">
                <div className="relative w-full sm:max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="text" placeholder="Search by name or email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none" />
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 shadow-sm"><Filter size={16} /> Filters</button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 shadow-sm"><Download size={16} /> Export</button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/50 text-slate-500 font-medium border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4"><input type="checkbox" className="rounded border-slate-300 text-indigo-600" /></th>
                                <th className="px-6 py-4">ID</th>
                                <th className="px-6 py-4">User</th>
                                <th className="px-6 py-4">Role</th>
                                <th className="px-6 py-4">Email Verified</th>
                                <th className="px-6 py-4">Created</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((user) => (
                                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4"><input type="checkbox" className="rounded border-slate-300 text-indigo-600" /></td>
                                    <td className="px-6 py-4 font-medium text-slate-700">{user.id}</td>
                                    <td className="px-6 py-4">
                                        <div className="text-slate-800 font-medium">{user.name}</div>
                                        <div className="text-slate-400 text-xs mt-0.5">{user.email}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 capitalize">
                                            {user.role || '—'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${user.email_verified_at ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                            {user.email_verified_at ? 'Verified' : 'Not Verified'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-500 text-xs">
                                        {user.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button onClick={() => openView(user)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors" title="View"><Eye size={16} /></button>
                                            
                                            {user.id === currentUser?.id ? (
                                                <button disabled className="p-1.5 text-slate-300 bg-slate-50 rounded-md cursor-not-allowed" title="You cannot edit your own account here"><Edit2 size={16} /></button>
                                            ) : (
                                                <button onClick={() => openEdit(user)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors" title="Edit"><Edit2 size={16} /></button>
                                            )}
                                            
                                            {user.id === currentUser?.id ? (
                                                <button disabled className="p-1.5 text-slate-300 bg-slate-50 rounded-md cursor-not-allowed" title="You cannot delete your own account"><Trash2 size={16} /></button>
                                            ) : (
                                                <button onClick={() => openDelete(user)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" title="Delete"><Trash2 size={16} /></button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-400">No users found.</td></tr>}
                        </tbody>
                    </table>
                </div>
                <DataPagination
                    currentPage={currentPage}
                    totalPages={Math.ceil(filtered.length / itemsPerPage)}
                    totalItems={filtered.length}
                    itemsPerPage={itemsPerPage}
                    onPageChange={setCurrentPage}
                />
            </div>

            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit User' : 'Add User'}>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Full Name <span className="text-red-500">*</span></label>
                        <input type="text" value={form.name} onChange={e => { setForm({ ...form, name: e.target.value }); clearError('name'); }}
                            className={inputClass('name')} placeholder="e.g. John Smith" />
                        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Email <span className="text-red-500">*</span></label>
                        <input type="email" value={form.email} onChange={e => { setForm({ ...form, email: e.target.value }); clearError('email'); }}
                            className={inputClass('email')} placeholder="user@example.com" />
                        {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Password {editing ? '(leave blank to keep current)' : <span className="text-red-500">*</span>}</label>
                        <input type="password" value={form.password} onChange={e => { setForm({ ...form, password: e.target.value }); clearError('password'); }}
                            className={inputClass('password')} placeholder={editing ? 'Leave blank to keep unchanged' : 'Min. 8 characters'} />
                        {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
                    </div>
                    {(!editing || editing.role?.toLowerCase() !== 'student') ? (
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Role <span className="text-red-500">*</span></label>
                            <select
                                value={form.role}
                                onChange={e => { setForm({ ...form, role: e.target.value }); clearError('role'); }}
                                className={inputClass('role', 'w-full px-3 py-2 border rounded-lg text-sm focus:ring-1 outline-none transition-all bg-white capitalize')}
                            >
                                <option value="">Select a role</option>
                                {roles
                                    .filter(r => r.name?.toLowerCase() !== 'student')
                                    .map(r => (
                                        <option key={r.id} value={r.name}>{r.name}</option>
                                    ))
                                }
                            </select>
                            {errors.role && <p className="text-xs text-red-500 mt-1">{errors.role}</p>}
                        </div>
                    ) : (
                        <div>
                            <label className="block text-sm font-medium text-slate-400 mb-1">Role</label>
                            <input
                                type="text"
                                value={editing.role}
                                disabled
                                className="w-full px-3 py-2 border border-slate-100 bg-slate-50 text-slate-400 rounded-lg text-sm outline-none cursor-not-allowed capitalize"
                            />
                            <p className="text-xs text-amber-600 mt-1">Student roles cannot be modified from user management.</p>
                        </div>
                    )}
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                        <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                        <button onClick={handleSave} disabled={saving} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 shadow-sm shadow-indigo-200 disabled:opacity-50">
                            {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add User'}
                        </button>
                    </div>
                </div>
            </Modal>

            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="User Details">
                {viewing && <div className="space-y-3">{Object.entries({ ID: String(viewing.id), Name: viewing.name, Email: viewing.email, Role: viewing.role || '—', 'Email Verified': viewing.email_verified_at ? 'Yes' : 'No', Created: viewing.created_at ? new Date(viewing.created_at).toLocaleDateString() : '—' }).map(([k, v]) => (<div key={k} className="flex justify-between py-2 border-b border-slate-100 last:border-0"><span className="text-sm text-slate-500">{k}</span><span className="text-sm font-medium text-slate-800 capitalize">{v}</span></div>))}</div>}
            </Modal>

            <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete} title="Remove User?" message={`Remove user "${deleting?.name}"?`} />
        </div>
    );
}
