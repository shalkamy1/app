import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Download, Plus, Eye, Edit2, Trash2, Users, Building2, Shield, UserCheck, Mail, Loader2, AlertCircle } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import studentAffairsService from '@/services/studentAffairsService';
import userService from '@/services/userService';
import type { StudentAffair, User } from '@/types/database';
import { DataPagination } from '@/components/ui/DataPagination';
import { useFormValidation } from '@/hooks/useFormValidation';

interface SAForm {
    user_id: number;
    department: string;
}

const emptyForm: SAForm = { user_id: 0, department: '' };
const DEPARTMENTS = ['Student Services', 'Counseling', 'Financial Aid', 'Housing', 'Disciplinary Affairs', 'Student Activities'];

const AVATAR_GRADIENTS = [
    'from-teal-500 to-emerald-600', 'from-blue-500 to-indigo-600', 'from-violet-500 to-purple-600',
    'from-rose-500 to-pink-600', 'from-amber-500 to-orange-600', 'from-cyan-500 to-teal-600',
    'from-fuchsia-500 to-pink-600', 'from-lime-500 to-green-600',
];

export function StudentAffairsList() {
    const navigate = useNavigate();
    const [data, setData] = useState<StudentAffair[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterDept, setFilterDept] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [editing, setEditing] = useState<StudentAffair | null>(null);
    const [deleting, setDeleting] = useState<StudentAffair | null>(null);
    const [form, setForm] = useState<SAForm>(emptyForm);

    const { errors, validate, clearError, resetErrors, inputClass } = useFormValidation<SAForm>({
        user_id: [{ type: 'required', message: 'Please select a user.' }, { type: 'min', value: 1, message: 'Please select a user.' }],
        department: [{ type: 'required', message: 'Please select a department.' }],
    });

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');
            const [saData, usersData] = await Promise.all([
                studentAffairsService.getAll(),
                userService.getAll(),
            ]);
            setData(saData);
            setUsers(usersData);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to load student affairs staff.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, filterDept]);

    const getUserName = (userId: number) => users.find(u => u.id === userId)?.name || `User #${userId}`;
    const getUserEmail = (userId: number) => users.find(u => u.id === userId)?.email || '';

    const filtered = data.filter(s => {
        const matchesSearch = [getUserName(s.user_id), getUserEmail(s.user_id), s.department]
            .some(v => v.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesDept = !filterDept || s.department === filterDept;
        return matchesSearch && matchesDept;
    });

    const openAdd = () => { setEditing(null); setForm({ ...emptyForm }); resetErrors(); setModalOpen(true); };
    const openEdit = (s: StudentAffair) => { setEditing(s); setForm({ user_id: s.user_id, department: s.department }); resetErrors(); setModalOpen(true); };
    const openDelete = (s: StudentAffair) => { setDeleting(s); setDeleteOpen(true); };

    const handleSave = async () => {
        if (!validate(form)) return;
        try {
            setSaving(true);
            if (editing) {
                await studentAffairsService.update(editing.id, { department: form.department });
            } else {
                await studentAffairsService.create(form);
            }
            await fetchData();
            setModalOpen(false);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to save staff member.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleting) return;
        try {
            await studentAffairsService.delete(deleting.id);
            await fetchData();
            setDeleteOpen(false);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to delete staff member.');
            setDeleteOpen(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
                <span className="ml-3 text-slate-500">Loading staff members...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Student Affairs</h1>
                    <p className="text-slate-500 text-sm mt-1 font-medium">Manage student affairs staff, departments, and assignment roles.</p>
                </div>
                <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-teal-600 to-emerald-600 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-teal-200 transition-all hover:-translate-y-0.5 w-fit">
                    <Plus size={16} /> Add Staff Member
                </button>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 flex items-center gap-2">
                    <AlertCircle size={16} /> {error}
                </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                    { label: 'Total Staff', value: data.length, icon: Users, gradient: 'from-teal-500 to-emerald-600', shadow: 'shadow-teal-200/50', ring: 'ring-teal-100' },
                    { label: 'Departments', value: [...new Set(data.map(d => d.department))].length, icon: Building2, gradient: 'from-blue-500 to-indigo-600', shadow: 'shadow-blue-200/50', ring: 'ring-blue-100' },
                    { label: 'Records', value: data.length, icon: Shield, gradient: 'from-amber-500 to-orange-600', shadow: 'shadow-amber-200/50', ring: 'ring-amber-100' },
                    { label: 'Active', value: data.length, icon: UserCheck, gradient: 'from-violet-500 to-purple-600', shadow: 'shadow-violet-200/50', ring: 'ring-violet-100' },
                ].map(stat => (
                    <div key={stat.label} className={`bg-white rounded-2xl shadow-sm border border-slate-100 ring-1 ${stat.ring} p-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300`}>
                        <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg ${stat.shadow}`}>
                                <stat.icon size={22} className="text-white" />
                            </div>
                            <div>
                                <p className="text-3xl font-extrabold text-slate-800 tracking-tight">{stat.value}</p>
                                <p className="text-xs text-slate-500 font-semibold">{stat.label}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Search & Filters */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
                <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
                    <div className="relative w-full sm:max-w-md">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input type="text" placeholder="Search by name, department..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition-all" />
                    </div>
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <button onClick={() => setShowFilters(!showFilters)}
                            className={`flex items-center gap-2 px-4 py-2.5 border text-sm font-semibold rounded-xl shadow-sm w-full sm:w-auto transition-all ${showFilters ? 'bg-teal-50 border-teal-200 text-teal-700 ring-1 ring-teal-100' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                            <Filter size={16} /> Filters {filterDept && <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />}
                        </button>
                        <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-600 text-sm font-semibold rounded-xl hover:bg-slate-50 shadow-sm w-full sm:w-auto transition-all"><Download size={16} /> Export</button>
                    </div>
                </div>
                {showFilters && (
                    <div className="flex flex-wrap gap-3 pt-3 border-t border-slate-100">
                        <select value={filterDept} onChange={e => setFilterDept(e.target.value)} className="px-3.5 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition-all">
                            <option value="">All Departments</option>
                            {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                        </select>
                        {filterDept && (
                            <button onClick={() => setFilterDept('')} className="px-3.5 py-2 text-xs text-red-600 hover:bg-red-50 rounded-xl transition-colors font-semibold border border-transparent hover:border-red-100">
                                ✕ Clear
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Staff Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((staff, idx) => {
                    const name = getUserName(staff.user_id);
                    const email = getUserEmail(staff.user_id);
                    const initials = name.split(' ').filter((_, i, a) => i === 0 || i === a.length - 1).map(n => n[0]).join('');
                    const gradient = AVATAR_GRADIENTS[idx % AVATAR_GRADIENTS.length];
                    return (
                        <div key={staff.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 hover:shadow-lg hover:-translate-y-0.5 hover:border-teal-100 transition-all duration-300 group">
                            <div className="flex items-start gap-4">
                                <div className="relative">
                                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white text-lg font-bold shadow-lg group-hover:scale-105 transition-transform`}>
                                        {initials}
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <h3 className="font-bold text-slate-800 text-base">{name}</h3>
                                            <p className="text-sm text-slate-500 font-medium"><span className="text-teal-600">{staff.department}</span></p>
                                        </div>
                                    </div>
                                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-500">
                                        <span className="flex items-center gap-1.5"><Building2 size={12} className="text-slate-400" />ID: {staff.id}</span>
                                        <span className="flex items-center gap-1.5"><Mail size={12} className="text-slate-400" />{email}</span>
                                    </div>
                                    <div className="mt-3 flex items-center justify-end">
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => navigate(`/student-affairs/${staff.id}`)} className="p-1.5 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors" title="View"><Eye size={14} /></button>
                                            <button onClick={() => openEdit(staff)} className="p-1.5 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors" title="Edit"><Edit2 size={14} /></button>
                                            <button onClick={() => openDelete(staff)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete"><Trash2 size={14} /></button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
                {filtered.length === 0 && (
                    <div className="col-span-full text-center py-16">
                        <Users size={36} className="mx-auto text-slate-300 mb-3" />
                        <p className="text-slate-400 font-semibold">No staff members found</p>
                        <p className="text-sm text-slate-400 mt-1">Try adjusting your search or filters.</p>
                    </div>
                )}
            </div>

            <DataPagination
                currentPage={currentPage}
                totalPages={Math.ceil(filtered.length / itemsPerPage)}
                totalItems={filtered.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
            />

            {/* Add/Edit Modal */}
            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Staff Member' : 'Add Staff Member'}>
                <div className="space-y-4">
                    {!editing && (
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">User <span className="text-red-500">*</span></label>
                            <select value={form.user_id} onChange={e => { setForm({ ...form, user_id: Number(e.target.value) }); clearError('user_id'); }}
                                className={inputClass('user_id', 'w-full px-3 py-2 border rounded-lg text-sm bg-white focus:ring-1 outline-none transition-all')}>
                                <option value={0}>Select user...</option>
                                {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
                            </select>
                            {errors.user_id && <p className="text-xs text-red-500 mt-1">{errors.user_id}</p>}
                        </div>
                    )}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Department <span className="text-red-500">*</span></label>
                        <select value={form.department} onChange={e => { setForm({ ...form, department: e.target.value }); clearError('department'); }}
                            className={inputClass('department', 'w-full px-3 py-2 border rounded-lg text-sm bg-white focus:ring-1 outline-none transition-all')}>
                            <option value="">Select department...</option>
                            {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                        </select>
                        {errors.department && <p className="text-xs text-red-500 mt-1">{errors.department}</p>}
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                        <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                        <button onClick={handleSave} disabled={saving} className="px-4 py-2 bg-gradient-to-r from-teal-600 to-emerald-600 text-white text-sm font-medium rounded-lg hover:shadow-lg hover:shadow-teal-200 transition-all disabled:opacity-50">
                            {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Staff'}
                        </button>
                    </div>
                </div>
            </Modal>

            <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete}
                title="Remove Staff Member?" message={`Are you sure you want to remove "${deleting ? getUserName(deleting.user_id) : ''}"? This action cannot be undone.`} />
        </div>
    );
}
