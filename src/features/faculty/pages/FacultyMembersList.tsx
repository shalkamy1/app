import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Download, Plus, Eye, Edit2, Trash2, Mail, Briefcase, Building2, Users, GraduationCap, Award, ChevronRight, Loader2, AlertCircle } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import facultyService from '@/services/facultyService';
import userService from '@/services/userService';
import type { FacultyMember as FacultyMemberType, User } from '@/types/database';
import { DataPagination } from '@/components/ui/DataPagination';

interface FacultyForm {
    user_id: number;
    department: string;
    employment_type: 'professor' | 'teaching assistant';
}

const emptyForm: FacultyForm = { user_id: 0, department: '', employment_type: 'professor' };
const DEPARTMENTS = ['Computer Science', 'Information Systems', 'Software Engineering', 'Networks', 'Artificial Intelligence', 'Mathematics', 'Business'];

const AVATAR_GRADIENTS = [
    'from-indigo-500 to-violet-600', 'from-emerald-500 to-teal-600', 'from-rose-500 to-pink-600',
    'from-amber-500 to-orange-600', 'from-cyan-500 to-blue-600', 'from-fuchsia-500 to-purple-600',
    'from-lime-500 to-green-600', 'from-sky-500 to-indigo-600',
];

export function FacultyMembersList() {
    const navigate = useNavigate();
    const [data, setData] = useState<FacultyMemberType[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterDept, setFilterDept] = useState('');
    const [filterType, setFilterType] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [editing, setEditing] = useState<FacultyMemberType | null>(null);
    const [viewing, setViewing] = useState<FacultyMemberType | null>(null);
    const [deleting, setDeleting] = useState<FacultyMemberType | null>(null);
    const [form, setForm] = useState<FacultyForm>(emptyForm);

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');
            const [facultyData, usersData] = await Promise.all([
                facultyService.getAll(),
                userService.getAll(),
            ]);
            setData(facultyData);
            setUsers(usersData);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to load faculty members.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, filterDept, filterType]);

    const getUserName = (userId: number) => users.find(u => u.id === userId)?.name || `User #${userId}`;
    const getUserEmail = (userId: number) => users.find(u => u.id === userId)?.email || '';

    const filtered = data.filter(f => {
        const name = getUserName(f.user_id).toLowerCase();
        const email = getUserEmail(f.user_id).toLowerCase();
        const matchesSearch = [name, email, f.department].some(v => v.includes(searchTerm.toLowerCase()));
        const matchesDept = !filterDept || f.department === filterDept;
        const matchesType = !filterType || f.employment_type === filterType;
        return matchesSearch && matchesDept && matchesType;
    });

    const stats = {
        total: data.length,
        professors: data.filter(f => f.employment_type === 'professor').length,
        tAs: data.filter(f => f.employment_type === 'teaching assistant').length,
        depts: [...new Set(data.map(f => f.department))].length,
    };

    const openAdd = () => { setEditing(null); setForm({ ...emptyForm }); setModalOpen(true); };
    const openEdit = (f: FacultyMemberType) => { setEditing(f); setForm({ user_id: f.user_id, department: f.department, employment_type: f.employment_type }); setModalOpen(true); };
    const openView = (f: FacultyMemberType) => { setViewing(f); setViewOpen(true); };
    const openDelete = (f: FacultyMemberType) => { setDeleting(f); setDeleteOpen(true); };

    const handleSave = async () => {
        try {
            setSaving(true);
            if (editing) {
                await facultyService.update(editing.id, { department: form.department, employment_type: form.employment_type });
            } else {
                await facultyService.create({ user_id: form.user_id, department: form.department, employment_type: form.employment_type });
            }
            await fetchData();
            setModalOpen(false);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to save faculty member.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleting) return;
        try {
            await facultyService.delete(deleting.id);
            await fetchData();
            setDeleteOpen(false);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to delete faculty member.');
            setDeleteOpen(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                <span className="ml-3 text-slate-500">Loading faculty members...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Faculty Members</h1>
                    <p className="text-slate-500 text-sm mt-1 font-medium">Manage faculty profiles, departments, and employment details.</p>
                </div>
                <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all hover:-translate-y-0.5 w-fit">
                    <Plus size={16} /> Add Faculty Member
                </button>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 flex items-center gap-2">
                    <AlertCircle size={16} /> {error}
                </div>
            )}

            {/* Stats Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                    { label: 'Total Faculty', value: stats.total, icon: Users, gradient: 'from-indigo-500 to-indigo-600', shadow: 'shadow-indigo-200/50', ring: 'ring-indigo-100' },
                    { label: 'Professors', value: stats.professors, icon: Briefcase, gradient: 'from-emerald-500 to-teal-600', shadow: 'shadow-emerald-200/50', ring: 'ring-emerald-100' },
                    { label: 'Teaching Assistants', value: stats.tAs, icon: GraduationCap, gradient: 'from-violet-500 to-purple-600', shadow: 'shadow-violet-200/50', ring: 'ring-violet-100' },
                    { label: 'Departments', value: stats.depts, icon: Award, gradient: 'from-amber-500 to-orange-600', shadow: 'shadow-amber-200/50', ring: 'ring-amber-100' },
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

            {/* Search & Filter Bar */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
                <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
                    <div className="relative w-full sm:max-w-md">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input type="text" placeholder="Search by name, email, department..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all" />
                    </div>
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <button onClick={() => setShowFilters(!showFilters)} className={`flex items-center gap-2 px-4 py-2.5 border text-sm font-semibold rounded-xl shadow-sm w-full sm:w-auto transition-all ${showFilters ? 'bg-indigo-50 border-indigo-200 text-indigo-700 ring-1 ring-indigo-100' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'}`}>
                            <Filter size={16} /> Filters {(filterDept || filterType) && <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />}
                        </button>
                        <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-600 text-sm font-semibold rounded-xl hover:bg-slate-50 hover:border-slate-300 shadow-sm w-full sm:w-auto transition-all"><Download size={16} /> Export</button>
                    </div>
                </div>
                {showFilters && (
                    <div className="flex flex-wrap gap-3 pt-3 border-t border-slate-100 animate-in">
                        <select value={filterDept} onChange={e => setFilterDept(e.target.value)} className="px-3.5 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all">
                            <option value="">All Departments</option>
                            {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                        </select>
                        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="px-3.5 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all">
                            <option value="">All Types</option>
                            <option value="professor">Professor</option>
                            <option value="teaching assistant">Teaching Assistant</option>
                        </select>
                        {(filterDept || filterType) && (
                            <button onClick={() => { setFilterDept(''); setFilterType(''); }} className="px-3.5 py-2 text-xs text-red-600 hover:bg-red-50 rounded-xl transition-colors font-semibold border border-transparent hover:border-red-100">
                                ✕ Clear Filters
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Faculty Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((fac, index) => {
                    const gradient = AVATAR_GRADIENTS[index % AVATAR_GRADIENTS.length];
                    const name = getUserName(fac.user_id);
                    const email = getUserEmail(fac.user_id);
                    return (
                        <div key={fac.id} className="group bg-white rounded-2xl shadow-sm border border-slate-100 hover:shadow-lg hover:shadow-indigo-100/30 hover:-translate-y-0.5 transition-all duration-300 overflow-hidden">
                            <div className="p-5">
                                <div className="flex items-start gap-4">
                                    {/* Avatar */}
                                    <div className="relative shrink-0">
                                        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white text-lg font-bold shadow-lg shadow-indigo-200/30 group-hover:scale-105 transition-transform`}>
                                            {name.split(' ').filter((_, i, a) => i === 0 || i === a.length - 1).map(n => n[0]).join('')}
                                        </div>
                                    </div>

                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <div>
                                                <h3 className="text-base font-bold text-slate-800 truncate">{name}</h3>
                                                <p className="text-xs text-slate-500 font-medium mt-0.5">ID: {fac.id}</p>
                                            </div>
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${fac.employment_type === 'professor' ? 'bg-indigo-50 text-indigo-600' : 'bg-violet-50 text-violet-600'}`}>
                                                {fac.employment_type === 'professor' ? 'Professor' : 'Teaching Assistant'}
                                            </span>
                                        </div>

                                        {/* Meta Row */}
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-xs text-slate-500">
                                            <span className="flex items-center gap-1.5 font-medium">
                                                <Building2 size={12} className="text-slate-400" /> {fac.department}
                                            </span>
                                            <span className="flex items-center gap-1.5 font-medium">
                                                <Mail size={12} className="text-slate-400" /> {email}
                                            </span>
                                        </div>

                                        {/* Bottom Row */}
                                        <div className="flex items-center justify-end mt-4 pt-3 border-t border-slate-100">
                                            <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => navigate(`/faculty/${fac.id}`)} className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors" title="View Profile"><Eye size={15} /></button>
                                                <button onClick={() => openEdit(fac)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit"><Edit2 size={15} /></button>
                                                <button onClick={() => openDelete(fac)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete"><Trash2 size={15} /></button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
            {filtered.length === 0 && (
                <div className="bg-white rounded-2xl border border-slate-200 py-16 text-center">
                    <Users size={40} className="mx-auto text-slate-300 mb-4" />
                    <p className="text-slate-400 font-semibold text-lg">No faculty members found</p>
                    <p className="text-slate-400 text-sm mt-1">Try adjusting your search or filters.</p>
                </div>
            )}
            <DataPagination
                currentPage={currentPage}
                totalPages={Math.ceil(filtered.length / itemsPerPage)}
                totalItems={filtered.length}
                itemsPerPage={itemsPerPage}
                onPageChange={setCurrentPage}
            />

            {/* Add/Edit Modal */}
            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Faculty Member' : 'Add New Faculty Member'}>
                <div className="space-y-4">
                    {!editing && (
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">User</label>
                            <select value={form.user_id} onChange={e => setForm({ ...form, user_id: Number(e.target.value) })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none">
                                <option value={0}>Select user...</option>
                                {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
                            </select>
                        </div>
                    )}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                            <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-indigo-500 outline-none">
                                <option value="">Select department...</option>
                                {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Employment Type</label>
                            <select value={form.employment_type} onChange={e => setForm({ ...form, employment_type: e.target.value as 'professor' | 'teaching assistant' })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-indigo-500 outline-none">
                                <option value="professor">Professor</option>
                                <option value="teaching assistant">Teaching Assistant</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                        <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                        <button onClick={handleSave} disabled={saving} className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-medium rounded-lg hover:shadow-lg hover:shadow-indigo-200 transition-all disabled:opacity-50">
                            {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Faculty Member'}
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Quick View Modal */}
            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Faculty Member Details">
                {viewing && (
                    <div className="space-y-1">
                        {([
                            ['Name', getUserName(viewing.user_id)],
                            ['Email', getUserEmail(viewing.user_id)],
                            ['Department', viewing.department],
                            ['Employment Type', viewing.employment_type === 'professor' ? 'Professor' : 'Teaching Assistant'],
                        ] as [string, string][]).map(([k, v]) => (
                            <div key={k} className="flex justify-between py-2.5 border-b border-slate-50 last:border-0">
                                <span className="text-sm text-slate-400 font-medium">{k}</span>
                                <span className="text-sm font-semibold text-slate-800">{v}</span>
                            </div>
                        ))}
                        <div className="pt-3">
                            <button onClick={() => { setViewOpen(false); navigate(`/faculty/${viewing.id}`); }}
                                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all">
                                View Full Profile <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </Modal>

            <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete}
                title="Delete Faculty Member?" message={`Are you sure you want to remove "${deleting ? getUserName(deleting.user_id) : ''}"? This action cannot be undone.`} />
        </div>
    );
}
