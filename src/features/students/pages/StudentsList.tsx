import { useState, useEffect } from 'react';
import { Search, Plus, Eye, Edit2, Trash2, Loader2, AlertCircle, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { SendWarningModal } from '@/components/ui/SendWarningModal';
import studentService from '@/services/studentService';
import userService from '@/services/userService';
import programService from '@/services/programService';
import type { Student, User, Program } from '@/types/database';
import { DataPagination } from '@/components/ui/DataPagination';
import { useFormValidation } from '@/hooks/useFormValidation';

interface StudentForm {
    user_id: number;
    credit_hours: number;
    program_id: number;
    level: number;
}

const emptyForm: StudentForm = { user_id: 0, credit_hours: 0, program_id: 0, level: 1 };

export function StudentsList() {
    const navigate = useNavigate();
    const [students, setStudents] = useState<Student[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [programs, setPrograms] = useState<Program[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [editing, setEditing] = useState<Student | null>(null);
    const [deleting, setDeleting] = useState<Student | null>(null);
    const [form, setForm] = useState<StudentForm>(emptyForm);
    const [warningTarget, setWarningTarget] = useState<{ id: number; name: string } | null>(null);
    const [successMsg, setSuccessMsg] = useState('');

    const { errors, validate, clearError, resetErrors, inputClass } = useFormValidation<StudentForm>({
        user_id: [{ type: 'required', message: 'Please select a user.' }, { type: 'min', value: 1, message: 'Please select a user.' }],
        program_id: [{ type: 'required', message: 'Please select a program.' }, { type: 'min', value: 1, message: 'Please select a program.' }],
        level: [{ type: 'required' }, { type: 'min', value: 1, message: 'Level must be at least 1.' }, { type: 'max', value: 6, message: 'Level cannot exceed 6.' }],
        credit_hours: [{ type: 'required' }, { type: 'min', value: 0, message: 'Credit hours cannot be negative.' }],
    });

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');
            const [studentsData, usersData, programsData] = await Promise.all([
                studentService.getAll(),
                userService.getAll(),
                programService.getAll(),
            ]);

            setStudents(studentsData);
            setUsers(usersData);
            setPrograms(programsData);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to load students.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const getUserName = (userId: number) => {
        const user = users.find(u => u.id === userId);
        return user?.name || `User #${userId}`;
    };

    const getUserEmail = (userId: number) => {
        const user = users.find(u => u.id === userId);
        return user?.email || '';
    };

    const getProgramName = (program: any) => {
        if (typeof program === 'object' && program !== null) return program.name || '';
        if (typeof program === 'string') return program;
        return '';
    };

    const filtered = students.filter(s => {
        const name = getUserName(s.user_id).toLowerCase();
        const email = getUserEmail(s.user_id).toLowerCase();
        const term = searchTerm.toLowerCase();
        const programName = getProgramName(s.program).toLowerCase();
        return name.includes(term) || email.includes(term) || programName.includes(term) || String(s.id).includes(term) || (s.code && String(s.code).toLowerCase().includes(term));
    });

    const getProgramId = (program: any): number => {
        if (typeof program === 'object' && program !== null) return program.id || 0;
        return 0;
    };

    const openAdd = () => { setEditing(null); setForm({ ...emptyForm }); resetErrors(); setModalOpen(true); };
    const openEdit = (s: Student) => { setEditing(s); setForm({ user_id: s.user_id, credit_hours: s.credit_hours, program_id: getProgramId(s.program), level: s.level }); resetErrors(); setModalOpen(true); };
    const openView = (s: Student) => { navigate(`/students/${s.id}`); };
    const openDelete = (s: Student) => { setDeleting(s); setDeleteOpen(true); };
    const openWarning = (s: Student) => { setWarningTarget({ id: s.id, name: getUserName(s.user_id) }); };
    const handleWarnSuccess = (name: string) => {
        setSuccessMsg(`Warning sent to ${name} successfully!`);
        setTimeout(() => setSuccessMsg(''), 4000);
    };

    const handleSave = async () => {
        if (!validate(form)) return;
        try {
            setSaving(true);
            if (editing) {
                await studentService.update(editing.id, { credit_hours: form.credit_hours, program_id: form.program_id, level: form.level });
            } else {
                await studentService.create({ ...form });
            }
            await fetchData();
            setModalOpen(false);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to save student.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleting) return;
        try {
            await studentService.delete(deleting.id);
            await fetchData();
            setDeleteOpen(false);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to delete student.');
            setDeleteOpen(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                <span className="ml-3 text-slate-500">Loading students...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Students</h1>
                    <p className="text-slate-500 text-sm mt-1">Manage student records, enrollments, and academic status.</p>
                </div>
                <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 w-fit">
                    <Plus size={16} /> Add Student
                </button>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 flex items-center gap-2">
                    <AlertCircle size={16} /> {error}
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col sm:flex-row gap-4 justify-between items-center">
                <div className="relative w-full sm:max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="text" placeholder="Search by name, code, email, or program..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none" />
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">

                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/50 text-slate-500 font-medium border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4"><input type="checkbox" className="rounded border-slate-300 text-indigo-600" /></th>
                                <th className="px-6 py-4">Code</th>
                                <th className="px-6 py-4">Name</th>
                                <th className="px-6 py-4">Program</th>
                                <th className="px-6 py-4">Level</th>
                                <th className="px-6 py-4">Credit Hours</th>
                                <th className="px-6 py-4">Honor</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((student) => (
                                <tr key={student.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4"><input type="checkbox" className="rounded border-slate-300 text-indigo-600" /></td>
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-slate-700">{student.code || 'N/A'}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-slate-800 font-medium">{getUserName(student.user_id)}</div>
                                        <div className="text-slate-400 text-xs mt-0.5">{getUserEmail(student.user_id)}</div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-700">{getProgramName(student.program)}</td>
                                    <td className="px-6 py-4 text-slate-700">Level {student.level}</td>
                                    <td className="px-6 py-4 font-medium">{student.credit_hours}</td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${student.is_honor_eligible ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>
                                            {student.is_honor_eligible ? 'Eligible' : 'No'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button onClick={() => openView(student)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors" title="View"><Eye size={16} /></button>
                                            <button onClick={() => openEdit(student)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors" title="Edit"><Edit2 size={16} /></button>
                                            <button onClick={() => openWarning(student)} className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors" title="Send Warning"><AlertTriangle size={16} /></button>
                                            <button onClick={() => openDelete(student)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" title="Delete"><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && (
                                <tr><td colSpan={8} className="px-6 py-12 text-center text-slate-400">No students found matching your search.</td></tr>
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
            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Student' : 'Add New Student'}>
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
                        <label className="block text-sm font-medium text-slate-700 mb-1">Program <span className="text-red-500">*</span></label>
                        <select value={form.program_id} onChange={e => { setForm({ ...form, program_id: Number(e.target.value) }); clearError('program_id'); }}
                            className={inputClass('program_id', 'w-full px-3 py-2 border rounded-lg text-sm bg-white focus:ring-1 outline-none transition-all')}>
                            <option value={0}>Select program...</option>
                            {programs.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                        {errors.program_id && <p className="text-xs text-red-500 mt-1">{errors.program_id}</p>}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Level <span className="text-red-500">*</span></label>
                            <input type="number" min="1" max="6" value={form.level} onChange={e => { setForm({ ...form, level: parseInt(e.target.value) || 1 }); clearError('level'); }}
                                className={inputClass('level')} />
                            {errors.level && <p className="text-xs text-red-500 mt-1">{errors.level}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Credit Hours <span className="text-red-500">*</span></label>
                            <input type="number" min="0" value={form.credit_hours} onChange={e => { setForm({ ...form, credit_hours: parseInt(e.target.value) || 0 }); clearError('credit_hours'); }}
                                className={inputClass('credit_hours')} />
                            {errors.credit_hours && <p className="text-xs text-red-500 mt-1">{errors.credit_hours}</p>}
                        </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                        <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                        <button onClick={handleSave} disabled={saving} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 shadow-sm shadow-indigo-200 disabled:opacity-50">
                            {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Student'}
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Delete Confirm */}
            <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete}
                title="Delete Student?" message={`Are you sure you want to delete "${deleting ? getUserName(deleting.user_id) : ''}"? This action cannot be undone.`} />

            {/* Send Warning Modal */}
            {warningTarget && (
                <SendWarningModal
                    student={warningTarget}
                    onClose={() => setWarningTarget(null)}
                    onSuccess={handleWarnSuccess}
                />
            )}

            {/* Success Toast */}
            {successMsg && (
                <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 bg-emerald-600 text-white text-sm font-medium rounded-xl shadow-lg animate-in slide-in-from-bottom-4 duration-300">
                    <span>✅</span>
                    {successMsg}
                </div>
            )}
        </div>
    );
}
