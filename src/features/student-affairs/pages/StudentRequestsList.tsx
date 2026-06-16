import { useState, useEffect } from 'react';
import { Search, Filter, Download, Plus, Eye, Edit2, Trash2, Clock, CheckCircle2, AlertCircle, XCircle, FileText, Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import studentAffairsService from '@/services/studentAffairsService';
import studentService from '@/services/studentService';
import userService from '@/services/userService';
import type { StudentRequest, Student, User } from '@/types/database';
import { DataPagination } from '@/components/ui/DataPagination';
import { useFormValidation } from '@/hooks/useFormValidation';

interface RequestForm {
    student_id: number;
    request_type: string;
    details: string;
    status: string;
    comment: string;
}

const REQUEST_TYPES = ['transcript', 'certificate', 'leave', 'complaint', 'other'];
const emptyForm: RequestForm = { student_id: 0, request_type: 'other', details: '', status: 'pending', comment: '' };

export function StudentRequestsList() {
    const [data, setData] = useState<StudentRequest[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [filterType, setFilterType] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [editing, setEditing] = useState<StudentRequest | null>(null);
    const [viewing, setViewing] = useState<StudentRequest | null>(null);
    const [deleting, setDeleting] = useState<StudentRequest | null>(null);
    const [form, setForm] = useState<RequestForm>(emptyForm);

    const { errors, validate, clearError, resetErrors, inputClass } = useFormValidation<RequestForm>({
        student_id: [{ type: 'required', message: 'Please select a student' }, { type: 'min', value: 1, message: 'Please select a student' }],
        request_type: [{ type: 'required', message: 'Please select a request type' }],
        details: [
            { type: 'required', message: 'Details are required' },
            { type: 'minLength', value: 10, message: 'Details must be at least 10 characters' }
        ]
    });

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');
            const [reqData, studentsData, usersData] = await Promise.all([
                studentAffairsService.getRequests(),
                studentService.getAll(),
                userService.getAll(),
            ]);
            setData(reqData);
            setStudents(studentsData);
            setUsers(usersData);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to load requests.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, filterStatus, filterType]);

    const getStudentName = (studentId: number) => {
        const student = students.find(s => s.id === studentId);
        if (!student) return `Student #${studentId}`;
        const user = users.find(u => u.id === student.user_id);
        return user?.name || `User #${student.user_id}`;
    };

    const getStudentCode = (studentId: number) => {
        const student = students.find(s => s.id === studentId);
        return student?.code || 'N/A';
    };

    const filtered = data.filter(r => {
        const matchesSearch = [getStudentName(r.student_id), getStudentCode(r.student_id)?.toString(), r.request_type, r.details || ''].some(v => v?.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesStatus = !filterStatus || r.status === filterStatus;
        const matchesType = !filterType || r.request_type === filterType;
        return matchesSearch && matchesStatus && matchesType;
    });

    const openAdd = () => { setEditing(null); setForm({ ...emptyForm }); resetErrors(); setModalOpen(true); };
    const openEdit = (r: StudentRequest) => { setEditing(r); setForm({ student_id: r.student_id, request_type: r.request_type, details: r.details || '', status: r.status, comment: r.comment || '' }); resetErrors(); setModalOpen(true); };
    const openView = (r: StudentRequest) => { setViewing(r); setViewOpen(true); };
    const openDelete = (r: StudentRequest) => { setDeleting(r); setDeleteOpen(true); };

    const handleSave = async () => {
        if (!validate(form)) return;
        try {
            setSaving(true);
            if (editing) {
                await studentAffairsService.updateRequest(editing.id, { request_type: form.request_type, details: form.details, status: form.status, comment: form.comment });
            } else {
                await studentAffairsService.createRequest(form);
            }
            await fetchData();
            setModalOpen(false);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to save request.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleting) return;
        try {
            await studentAffairsService.deleteRequest(deleting.id);
            await fetchData();
            setDeleteOpen(false);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to delete request.');
            setDeleteOpen(false);
        }
    };

    const statusConfig: Record<string, { bg: string; text: string; dot: string; icon: typeof Clock; label: string }> = {
        pending: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500', icon: Clock, label: 'Pending' },
        in_progress: { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500', icon: AlertCircle, label: 'In Progress' },
        approved: { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500', icon: CheckCircle2, label: 'Approved' },
        rejected: { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500', icon: XCircle, label: 'Rejected' },
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 text-teal-600 animate-spin" />
                <span className="ml-3 text-slate-500">Loading requests...</span>
            </div>
        );
    }

    const pendingCount = data.filter(d => d.status === 'pending').length;
    const processingCount = data.filter(d => d.status === 'in_progress').length;
    const approvedCount = data.filter(d => d.status === 'approved').length;
    const rejectedCount = data.filter(d => d.status === 'rejected').length;

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Student Requests</h1>
                    <p className="text-slate-500 text-sm mt-1 font-medium">Review, approve, and manage student petitions and requests.</p>
                </div>
                <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-teal-600 to-emerald-600 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-teal-200 transition-all hover:-translate-y-0.5 w-fit">
                    <Plus size={16} /> New Request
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
                    { label: 'Pending', value: pendingCount, icon: Clock, gradient: 'from-amber-500 to-orange-600', shadow: 'shadow-amber-200/50', ring: 'ring-amber-100' },
                    { label: 'In Progress', value: processingCount, icon: AlertCircle, gradient: 'from-blue-500 to-indigo-600', shadow: 'shadow-blue-200/50', ring: 'ring-blue-100' },
                    { label: 'Approved', value: approvedCount, icon: CheckCircle2, gradient: 'from-emerald-500 to-teal-600', shadow: 'shadow-emerald-200/50', ring: 'ring-emerald-100' },
                    { label: 'Rejected', value: rejectedCount, icon: XCircle, gradient: 'from-red-500 to-rose-600', shadow: 'shadow-red-200/50', ring: 'ring-red-100' },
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
                        <input type="text" placeholder="Search by student, type..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:border-teal-500 focus:ring-2 focus:ring-teal-100 outline-none transition-all" />
                    </div>
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <button onClick={() => setShowFilters(!showFilters)}
                            className={`flex items-center gap-2 px-4 py-2.5 border text-sm font-semibold rounded-xl shadow-sm transition-all ${showFilters ? 'bg-teal-50 border-teal-200 text-teal-700 ring-1 ring-teal-100' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                            <Filter size={16} /> Filters {(filterStatus || filterType) && <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />}
                        </button>
                        <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-600 text-sm font-semibold rounded-xl hover:bg-slate-50 shadow-sm transition-all"><Download size={16} /> Export</button>
                    </div>
                </div>
                {showFilters && (
                    <div className="flex flex-wrap gap-3 pt-3 border-t border-slate-100">
                        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-3.5 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:border-teal-500 outline-none transition-all">
                            <option value="">All Statuses</option>
                            <option value="pending">Pending</option><option value="in_progress">In Progress</option>
                            <option value="approved">Approved</option><option value="rejected">Rejected</option>
                        </select>
                        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="px-3.5 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:border-teal-500 outline-none transition-all">
                            <option value="">All Types</option>
                            {REQUEST_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                        </select>
                        {(filterStatus || filterType) && (
                            <button onClick={() => { setFilterStatus(''); setFilterType(''); }} className="px-3.5 py-2 text-xs text-red-600 hover:bg-red-50 rounded-xl font-semibold transition-colors">✕ Clear</button>
                        )}
                    </div>
                )}
            </div>

            {/* Requests Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead>
                            <tr className="bg-gradient-to-r from-slate-50 to-slate-50/50 border-b border-slate-100">
                                <th className="px-6 py-4"><input type="checkbox" className="rounded border-slate-300 text-teal-600" /></th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Student</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Request Type</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map(req => {
                                const sc = statusConfig[req.status] || statusConfig.pending;
                                return (
                                    <tr key={req.id} className="group hover:bg-teal-50/30 transition-colors">
                                        <td className="px-6 py-4"><input type="checkbox" className="rounded border-slate-300 text-teal-600" /></td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center text-white text-[10px] font-bold shadow-sm">
                                                    {getStudentName(req.student_id).split(' ').map(n => n[0]).join('').slice(0, 2)}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800">{getStudentName(req.student_id)}</p>
                                                    <p className="text-xs text-slate-400 font-medium">Code: {getStudentCode(req.student_id)}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                                                <FileText size={11} /> {req.request_type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${sc.bg} ${sc.text}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                                                {sc.label}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500 font-medium">
                                            {req.created_at ? new Date(req.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '—'}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-1 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => openView(req)} className="p-2 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"><Eye size={15} /></button>
                                                <button onClick={() => openEdit(req)} className="p-2 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors"><Edit2 size={15} /></button>
                                                <button onClick={() => openDelete(req)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={15} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {filtered.length === 0 && (
                                <tr><td colSpan={6} className="px-6 py-16 text-center">
                                    <FileText size={36} className="mx-auto text-slate-300 mb-3" />
                                    <p className="text-slate-400 font-semibold">No requests found</p>
                                </td></tr>
                            )}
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

            {/* Add/Edit Modal */}
            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Request' : 'New Request'}>
                <div className="space-y-4">
                    {!editing && (
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Student <span className="text-red-500">*</span></label>
                            <select value={form.student_id} onChange={e => { setForm({ ...form, student_id: Number(e.target.value) }); clearError('student_id'); }}
                                className={inputClass('student_id', 'w-full px-3 py-2 border rounded-lg text-sm bg-white focus:ring-1 outline-none transition-all')}>
                                <option value={0}>Select student...</option>
                                {students.map(s => <option key={s.id} value={s.id}>{getStudentName(s.id)} (Code: {s.code || 'N/A'})</option>)}
                            </select>
                            {errors.student_id && <p className="text-xs text-red-500 mt-1">{errors.student_id}</p>}
                        </div>
                    )}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Request Type <span className="text-red-500">*</span></label>
                            <select value={form.request_type} onChange={e => { setForm({ ...form, request_type: e.target.value }); clearError('request_type'); }}
                                className={inputClass('request_type', 'w-full px-3 py-2 border rounded-lg text-sm bg-white focus:ring-1 outline-none transition-all')}>
                                {REQUEST_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                            </select>
                            {errors.request_type && <p className="text-xs text-red-500 mt-1">{errors.request_type}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                            <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-teal-500 outline-none">
                                <option value="pending">Pending</option><option value="in_progress">In Progress</option>
                                <option value="approved">Approved</option><option value="rejected">Rejected</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Details <span className="text-red-500">*</span></label>
                        <textarea value={form.details} onChange={e => { setForm({ ...form, details: e.target.value }); clearError('details'); }} placeholder="Describe the request..." rows={3}
                            className={inputClass('details', 'w-full px-3 py-2 border rounded-lg text-sm focus:ring-1 outline-none resize-none transition-all')} />
                        {errors.details && <p className="text-xs text-red-500 mt-1">{errors.details}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Comment</label>
                        <textarea value={form.comment} onChange={e => setForm({ ...form, comment: e.target.value })} placeholder="Internal notes..." rows={2}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-teal-500 outline-none resize-none" />
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                        <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                        <button onClick={handleSave} disabled={saving} className="px-4 py-2 bg-gradient-to-r from-teal-600 to-emerald-600 text-white text-sm font-medium rounded-lg hover:shadow-lg hover:shadow-teal-200 transition-all disabled:opacity-50">
                            {saving ? 'Saving...' : editing ? 'Save Changes' : 'Submit Request'}
                        </button>
                    </div>
                </div>
            </Modal>

            {/* View Modal */}
            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Request Details">
                {viewing && (
                    <div className="space-y-4">
                        <div className="space-y-1">
                            {([
                                ['Student', getStudentName(viewing.student_id)],
                                ['Request Type', viewing.request_type],
                                ['Status', statusConfig[viewing.status]?.label || viewing.status],
                                ['Details', viewing.details || '—'],
                                ['Comment', viewing.comment || '—'],
                                ['Created', viewing.created_at ? new Date(viewing.created_at).toLocaleDateString() : '—'],
                            ] as [string, string][]).map(([k, v]) => (
                                <div key={k} className="flex justify-between py-2.5 border-b border-slate-50 last:border-0 gap-4">
                                    <span className="text-sm text-slate-400 font-medium shrink-0">{k}</span>
                                    <span className="text-sm font-semibold text-slate-800 text-right">{v}</span>
                                </div>
                            ))}
                        </div>
                        {viewing.attachment_url && (
                            <div className="pt-2">
                                <span className="block text-sm text-slate-400 font-medium mb-3">Attachment</span>
                                <a href={viewing.attachment_url} target="_blank" rel="noreferrer" className="block w-full overflow-hidden rounded-xl border border-slate-200 hover:border-teal-300 transition-colors shadow-sm cursor-pointer group relative">
                                    <img src={viewing.attachment_url} alt="Request Attachment" className="w-full h-auto object-cover max-h-64 group-hover:opacity-90 transition-opacity" />
                                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Eye className="text-white" size={24} />
                                    </div>
                                </a>
                            </div>
                        )}
                    </div>
                )}
            </Modal>

            <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete}
                title="Delete Request?" message={`Are you sure you want to delete this ${deleting?.request_type} request?`} />
        </div>
    );
}
