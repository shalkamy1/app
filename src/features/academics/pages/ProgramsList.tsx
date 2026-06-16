import { useState, useEffect } from 'react';
import { Search, Plus, Eye, Edit2, Trash2, GraduationCap, Users, Loader2, AlertCircle } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataPagination } from '@/components/ui/DataPagination';
import programService from '@/services/programService';
import type { Program } from '@/types/database';
import { useFormValidation } from '@/hooks/useFormValidation';

const empty: Partial<Program> = { name: '' };

export function ProgramsList() {
    const [data, setData] = useState<Program[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    
    const [modalOpen, setModalOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    
    const [editing, setEditing] = useState<Program | null>(null);
    const [viewing, setViewing] = useState<Program | null>(null);
    const [deleting, setDeleting] = useState<Program | null>(null);
    const [form, setForm] = useState<Partial<Program>>(empty);

    const { errors, validate, clearError, resetErrors, inputClass } = useFormValidation<Partial<Program>>({
        name: [
            { type: 'required', message: 'Program name is required.' },
            { type: 'minLength', value: 2, message: 'Must be at least 2 characters long.' }
        ]
    });

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');
            const programs = await programService.getAll();
            setData(programs);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to load programs');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filtered = data.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

    useEffect(() => { setCurrentPage(1); }, [searchTerm]);

    const openAdd = () => { setEditing(null); setForm({ ...empty }); resetErrors(); setModalOpen(true); };
    const openEdit = (p: Program) => { setEditing(p); setForm({ name: p.name }); resetErrors(); setModalOpen(true); };
    const openView = (p: Program) => { setViewing(p); setViewOpen(true); };
    const openDelete = (p: Program) => { setDeleting(p); setDeleteOpen(true); };

    const handleSave = async () => {
        if (!validate(form)) return;
        try {
            setSaving(true);
            setError('');
            if (editing) {
                await programService.update(editing.id, form);
            } else {
                await programService.create(form);
            }
            await fetchData();
            setModalOpen(false);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to save program');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleting) return;
        try {
            setError('');
            await programService.delete(deleting.id);
            await fetchData();
            setDeleteOpen(false);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to delete program');
            setDeleteOpen(false);
        }
    };

    const totalStudents = data.reduce((sum, p) => sum + (p.students_count || 0), 0);

    if (loading && data.length === 0) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                <span className="ml-3 text-slate-500">Loading programs...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Academic Programs</h1>
                    <p className="text-slate-500 text-sm mt-1">Manage university academic programs and view enrollments.</p>
                </div>
                <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 w-fit">
                    <Plus size={16} /> Add Program
                </button>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 flex items-center gap-2">
                    <AlertCircle size={16} /> {error}
                </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center"><GraduationCap size={20} className="text-indigo-600" /></div>
                    <div><div className="text-2xl font-bold text-slate-800">{data.length}</div><div className="text-xs text-slate-500">Total Programs</div></div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center"><Users size={20} className="text-emerald-600" /></div>
                    <div><div className="text-2xl font-bold text-slate-800">{totalStudents.toLocaleString()}</div><div className="text-xs text-slate-500">Total Enrolled Students</div></div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
                <div className="relative w-full sm:max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="text" placeholder="Search programs..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none" />
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/50 text-slate-500 font-medium border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4">ID</th>
                                <th className="px-6 py-4">Program Name</th>
                                <th className="px-6 py-4">Students Enrolled</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((p) => (
                                <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4 font-medium text-slate-800">{p.id}</td>
                                    <td className="px-6 py-4 font-medium text-slate-800">{p.name}</td>
                                    <td className="px-6 py-4 font-medium text-slate-800">{p.students_count || 0}</td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button onClick={() => openView(p)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Eye size={16} /></button>
                                            <button onClick={() => openEdit(p)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Edit2 size={16} /></button>
                                            <button onClick={() => openDelete(p)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-400">No programs found.</td></tr>}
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

            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Program' : 'Add New Program'}>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Program Name <span className="text-red-500">*</span></label>
                        <input type="text" value={form.name} onChange={e => { setForm({ ...form, name: e.target.value }); clearError('name'); }} className={inputClass('name')} placeholder="e.g. Computer Science" />
                        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                    </div>
                    
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                        <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                        <button onClick={handleSave} disabled={saving} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 shadow-sm shadow-indigo-200 disabled:opacity-50">
                            {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Program'}
                        </button>
                    </div>
                </div>
            </Modal>

            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Program Details">
                {viewing && (
                    <div className="space-y-3">
                        <div className="flex justify-between py-2 border-b border-slate-100 last:border-0">
                            <span className="text-sm text-slate-500">Program ID</span>
                            <span className="text-sm font-medium text-slate-800">{viewing.id}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-slate-100 last:border-0">
                            <span className="text-sm text-slate-500">Name</span>
                            <span className="text-sm font-medium text-slate-800">{viewing.name}</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-slate-100 last:border-0">
                            <span className="text-sm text-slate-500">Enrolled Students</span>
                            <span className="text-sm font-medium text-slate-800">{viewing.students_count || 0}</span>
                        </div>
                    </div>
                )}
            </Modal>

            <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete} title="Delete Program?" message={`Are you sure you want to remove "${deleting?.name}"?`} />
        </div>
    );
}
