import { useState, useEffect } from 'react';
import { Search, Plus, Eye, Edit2, Trash2, Phone, Loader2, AlertCircle } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import studentAffairsService from '@/services/studentAffairsService';
import studentService from '@/services/studentService';
import userService from '@/services/userService';
import type { StudentPhone, Student, User } from '@/types/database';
import { DataPagination } from '@/components/ui/DataPagination';
import { useFormValidation } from '@/hooks/useFormValidation';

interface PhoneForm {
    student_id: number;
    phone: string;
}

const emptyForm: PhoneForm = { student_id: 0, phone: '' };

export function StudentPhonesList() {
    const [data, setData] = useState<StudentPhone[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [editing, setEditing] = useState<StudentPhone | null>(null);
    const [viewing, setViewing] = useState<StudentPhone | null>(null);
    const [deleting, setDeleting] = useState<StudentPhone | null>(null);
    const [form, setForm] = useState<PhoneForm>(emptyForm);

    const { errors, validate, clearError, resetErrors, inputClass } = useFormValidation<PhoneForm>({
        student_id: [{ type: 'required', message: 'Please select a student.' }, { type: 'min', value: 1, message: 'Please select a student.' }],
        phone: [
            { type: 'required', message: 'Phone number is required.' },
            { type: 'minLength', value: 10, message: 'Phone number must be at least 10 characters.' },
            { type: 'pattern', value: /^[0-9+\-\s()]+$/, message: 'Please enter a valid phone number format.' },
        ],
    });

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');
            const [phonesData, studentsData, usersData] = await Promise.all([
                studentAffairsService.getPhones(),
                studentService.getAll(),
                userService.getAll(),
            ]);
            setData(phonesData);
            setStudents(studentsData);
            setUsers(usersData);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to load phone numbers.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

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

    const filtered = data.filter(p => {
        const term = searchTerm.toLowerCase();
        return getStudentName(p.student_id).toLowerCase().includes(term) || getStudentCode(p.student_id)?.toString().toLowerCase().includes(term) || p.phone.includes(term) || String(p.id).includes(term);
    });

    const openAdd = () => { setEditing(null); setForm({ ...emptyForm }); resetErrors(); setModalOpen(true); };
    const openEdit = (p: StudentPhone) => { setEditing(p); setForm({ student_id: p.student_id, phone: p.phone }); resetErrors(); setModalOpen(true); };
    const openView = (p: StudentPhone) => { setViewing(p); setViewOpen(true); };
    const openDelete = (p: StudentPhone) => { setDeleting(p); setDeleteOpen(true); };

    const handleSave = async () => {
        if (!validate(form)) return;
        try {
            setSaving(true);
            if (editing) {
                await studentAffairsService.updatePhone(editing.id, { phone: form.phone });
            } else {
                await studentAffairsService.createPhone(form);
            }
            await fetchData();
            setModalOpen(false);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to save phone number.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleting) return;
        try {
            await studentAffairsService.deletePhone(deleting.id);
            await fetchData();
            setDeleteOpen(false);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to delete phone number.');
            setDeleteOpen(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                <span className="ml-3 text-slate-500">Loading phone numbers...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Student Phone Numbers</h1>
                    <p className="text-slate-500 text-sm mt-1 font-medium">Manage student contact phone numbers.</p>
                </div>
                <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-teal-600 to-emerald-600 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-teal-200 transition-all hover:-translate-y-0.5 w-fit">
                    <Plus size={16} /> Add Phone
                </button>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 flex items-center gap-2">
                    <AlertCircle size={16} /> {error}
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex gap-4 justify-between items-center">
                <div className="relative w-full sm:max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="text" placeholder="Search by student or phone number..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none" />
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/50 text-slate-500 font-medium border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4"><input type="checkbox" className="rounded border-slate-300 text-indigo-600" /></th>
                                <th className="px-6 py-4">Student</th>
                                <th className="px-6 py-4">Phone Number</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map(phone => (
                                <tr key={phone.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4"><input type="checkbox" className="rounded border-slate-300 text-indigo-600" /></td>
                                    <td className="px-6 py-4">
                                        <p className="font-medium text-slate-800">{getStudentName(phone.student_id)}</p>
                                        <p className="text-xs text-slate-400">Code: {getStudentCode(phone.student_id)}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="flex items-center gap-2 text-slate-700"><Phone size={14} className="text-slate-400" />{phone.phone}</span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button onClick={() => openView(phone)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Eye size={16} /></button>
                                            <button onClick={() => openEdit(phone)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Edit2 size={16} /></button>
                                            <button onClick={() => openDelete(phone)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && (
                                <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-400">No phone numbers found.</td></tr>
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

            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Phone Number' : 'Add Phone Number'}>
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
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number <span className="text-red-500">*</span></label>
                        <input type="text" value={form.phone} onChange={e => { setForm({ ...form, phone: e.target.value }); clearError('phone'); }} placeholder="+20 XXX XXX XXXX"
                            className={inputClass('phone')} />
                        {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                        <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                        <button onClick={handleSave} disabled={saving} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 shadow-sm disabled:opacity-50">
                            {saving ? 'Saving...' : editing ? 'Save Changes' : 'Add Phone'}
                        </button>
                    </div>
                </div>
            </Modal>

            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Phone Number Details">
                {viewing && (
                    <div className="space-y-3">
                        {([['ID', String(viewing.id)], ['Student', getStudentName(viewing.student_id)], ['Phone', viewing.phone]] as [string, string][]).map(([k, v]) => (
                            <div key={k} className="flex justify-between py-2 border-b border-slate-100 last:border-0">
                                <span className="text-sm text-slate-500">{k}</span>
                                <span className="text-sm font-medium text-slate-800">{v}</span>
                            </div>
                        ))}
                    </div>
                )}
            </Modal>

            <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete}
                title="Delete Phone Number?" message={`Are you sure you want to delete the phone number "${deleting?.phone}"?`} />
        </div>
    );
}
