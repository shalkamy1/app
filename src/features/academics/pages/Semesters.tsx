import { useState, useEffect } from 'react';
import { Search, Plus, Edit2, Trash2, Calendar, BookOpen, AlertCircle } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { toast } from 'sonner';
import semesterService from '@/services/semesterService';
import type { Semester } from '@/types/database';
import { useFormValidation } from '@/hooks/useFormValidation';

const emptyForm: Partial<Semester> = {
    name: '',
    type: 'fall',
    academic_year: new Date().getFullYear() + '-' + (new Date().getFullYear() + 1),
    start_date: '',
    end_date: '',
    registration_start_date: '',
    registration_end_date: '',
    is_active: false
};

const typeLabels: Record<string, string> = {
    'fall': 'Fall',
    'spring': 'Spring',
    'summer': 'Summer'
};

const formatDateString = (dateString?: string | null) => {
    if (!dateString) return '';
    return dateString.split('T')[0];
};

const typeColors: Record<string, string> = {
    'fall': 'bg-amber-100 text-amber-700',
    'spring': 'bg-emerald-100 text-emerald-700',
    'summer': 'bg-rose-100 text-rose-700'
};

export function Semesters() {
    const [semesters, setSemesters] = useState<Semester[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    
    const [modalOpen, setModalOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    
    const [editing, setEditing] = useState<Semester | null>(null);
    const [deleting, setDeleting] = useState<Semester | null>(null);
    const [form, setForm] = useState<Partial<Semester>>(emptyForm);
    const [saving, setSaving] = useState(false);

    const { errors, validate, clearError, resetErrors, inputClass } = useFormValidation<Partial<Semester>>({
        name: [
            { type: 'required', message: 'Name is required.' },
            { type: 'minLength', value: 3, message: 'Name must be at least 3 characters.' }
        ],
        academic_year: [
            { type: 'required', message: 'Academic year is required.' },
            { type: 'pattern', value: /^\d{4}-\d{4}$/, message: 'Must be in format YYYY-YYYY.' }
        ],
        start_date: [{ type: 'required', message: 'Start date is required.' }],
        end_date: [
            { type: 'required', message: 'End date is required.' },
            {
                type: 'custom',
                validate: (val, formData) => {
                    if (formData.start_date && val && new Date(val) <= new Date(formData.start_date)) {
                        return 'End date must be after start date.';
                    }
                    return null;
                }
            }
        ],
        registration_end_date: [
            {
                type: 'custom',
                validate: (val, formData) => {
                    if (formData.registration_start_date && val && new Date(val) <= new Date(formData.registration_start_date)) {
                        return 'Registration end date must be after start date.';
                    }
                    return null;
                }
            }
        ]
    });

    useEffect(() => {
        loadSemesters();
    }, []);

    const loadSemesters = async () => {
        try {
            setLoading(true);
            const data = await semesterService.getAll();
            setSemesters(data);
        } catch (error) {
            console.error('Failed to load semesters', error);
            toast.error('Failed to load semesters');
        } finally {
            setLoading(false);
        }
    };

    const filtered = semesters.filter(s => 
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        s.academic_year.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const openAdd = () => {
        setEditing(null);
        setForm(emptyForm);
        resetErrors();
        setModalOpen(true);
    };

    const openEditModal = (semester: Semester) => {
        setEditing(semester);
        setForm({
            ...semester,
            start_date: formatDateString(semester.start_date),
            end_date: formatDateString(semester.end_date),
            registration_start_date: formatDateString(semester.registration_start_date),
            registration_end_date: formatDateString(semester.registration_end_date),
        });
        resetErrors();
        setModalOpen(true);
    };

    const openDelete = (semester: Semester) => {
        setDeleting(semester);
        setDeleteOpen(true);
    };

    const handleSave = async () => {
        if (!validate(form)) return;
        try {
            setSaving(true);
            
            // Validation
            if (!form.name || !form.start_date || !form.end_date || !form.academic_year) {
                toast.error('Please fill in all required fields');
                return;
            }

            // Convert empty dates to null, or omit them entirely to prevent Laravel `after` validation edge cases
            const payload: any = {
                ...form,
            };
            
            if (form.registration_start_date) {
                payload.registration_start_date = form.registration_start_date;
            } else {
                delete payload.registration_start_date;
            }
            
            if (form.registration_end_date) {
                payload.registration_end_date = form.registration_end_date;
            } else {
                delete payload.registration_end_date;
            }

            if (editing) {
                await semesterService.update(editing.id, payload);
                toast.success('Semester updated successfully');
            } else {
                await semesterService.create(payload);
                toast.success('Semester created successfully');
            }
            
            setModalOpen(false);
            loadSemesters();
        } catch (err: any) {
            console.error('Validation Errors:', err.response?.data);
            let errorMsg = err.response?.data?.message || 'Failed to save semester';
            if (err.response?.data?.errors) {
                errorMsg = Object.values(err.response.data.errors).flat().join(' • ');
            }
            toast.error(errorMsg);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleting) return;
        try {
            setSaving(true);
            await semesterService.delete(deleting.id);
            toast.success('Semester deleted successfully');
            setDeleteOpen(false);
            loadSemesters();
        } catch (err: any) {
            toast.error(err.response?.data?.message || 'Failed to delete semester');
        } finally {
            setSaving(false);
            setDeleting(null);
        }
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10 fade-in">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
                        <BookOpen className="text-indigo-600" size={24} />
                        Semesters
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">
                        Manage academic terms, registration periods, and active semesters.
                    </p>
                </div>
                <button
                    onClick={openAdd}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 w-fit"
                >
                    <Plus size={16} /> Add Semester
                </button>
            </div>

            {/* Search/Filter Bar */}
            <div className="bg-white rounded-xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-slate-200/60 p-4">
                <div className="relative w-full sm:max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search semesters..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                    />
                </div>
            </div>

            {/* Semesters List */}
            {loading ? (
                <div className="flex justify-center py-12">
                    <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
                </div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-xl border border-slate-200/60 border-dashed">
                    <Calendar className="mx-auto h-12 w-12 text-slate-300 mb-3" />
                    <h3 className="text-lg font-medium text-slate-900">No semesters found</h3>
                    <p className="text-slate-500 text-sm mt-1">Get started by creating a new academic semester.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filtered.map(semester => (
                        <div 
                            key={semester.id} 
                            className={`bg-white rounded-xl shadow-sm border p-5 relative overflow-hidden transition-all hover:shadow-md ${semester.is_active ? 'border-indigo-200 ring-1 ring-indigo-50' : 'border-slate-200'}`}
                        >
                            {semester.is_active && (
                                <div className="absolute top-0 right-0 px-3 py-1 bg-indigo-500 text-white text-[10px] uppercase font-bold tracking-wider rounded-bl-lg">
                                    Active Term
                                </div>
                            )}
                            
                            <div className="flex items-start justify-between mb-4">
                                <div className="pr-12">
                                    <h3 className="text-lg font-bold text-slate-800 leading-tight block">
                                        {semester.name}
                                    </h3>
                                    <span className={`inline-block mt-2 px-2.5 py-0.5 rounded-full text-xs font-semibold ${typeColors[semester.type?.toLowerCase()] || 'bg-slate-100 text-slate-700'}`}>
                                        {typeLabels[semester.type?.toLowerCase()] || semester.type} {semester.academic_year}
                                    </span>
                                </div>
                            </div>
                            
                            <div className="space-y-3 mb-6">
                                <div className="flex flex-col gap-1">
                                    <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Duration</span>
                                    <span className="text-sm text-slate-700">{formatDateString(semester.start_date)} to {formatDateString(semester.end_date)}</span>
                                </div>
                                <div className="flex flex-col gap-1">
                                    <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">Registration Window</span>
                                    <span className="text-sm text-slate-700 flex items-center gap-1.5">
                                        {semester.registration_start_date && semester.registration_end_date ? (
                                            <>{formatDateString(semester.registration_start_date)} <span className="text-slate-400">→</span> {formatDateString(semester.registration_end_date)}</>
                                        ) : (
                                            <span className="text-slate-400 flex items-center gap-1"><AlertCircle size={14}/> Not configured</span>
                                        )}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 pt-4 border-t border-slate-100 mt-auto">
                                <button
                                    onClick={() => openEditModal(semester)}
                                    className="flex-1 px-3 py-2 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 text-slate-600 text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                                >
                                    <Edit2 size={16} /> Edit
                                </button>
                                {!semester.is_active && (
                                    <button
                                        onClick={() => openDelete(semester)}
                                        className="px-3 py-2 bg-slate-50 hover:bg-red-50 hover:text-red-600 text-slate-400 rounded-lg transition-colors"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Main Form Modal */}
            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? "Edit Semester" : "Add Semester"}>
                <div className="space-y-5">
                    
                    {/* Activity Toggle */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                        <label className="flex items-center gap-3 cursor-pointer">
                            <div className="relative">
                                <input 
                                    type="checkbox" 
                                    className="sr-only peer"
                                    checked={form.is_active}
                                    onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                                />
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                            </div>
                            <div>
                                <span className="block text-sm font-semibold text-slate-800">Set as Active Term</span>
                                <span className="block text-xs text-slate-500 mt-0.5">Note: Making this active does not automatically deactivate others.</span>
                            </div>
                        </label>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Semester Name <span className="text-red-500">*</span></label>
                        <input
                            type="text"
                            placeholder="e.g. Fall 2026/2027"
                            value={form.name}
                            onChange={(e) => { setForm({ ...form, name: e.target.value }); clearError('name'); }}
                            className={inputClass('name')}
                        />
                        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Academic Year <span className="text-red-500">*</span></label>
                            <input
                                type="text"
                                placeholder="e.g. 2026-2027"
                                value={form.academic_year}
                                onChange={(e) => { setForm({ ...form, academic_year: e.target.value }); clearError('academic_year'); }}
                                className={inputClass('academic_year')}
                            />
                            {errors.academic_year && <p className="text-xs text-red-500 mt-1">{errors.academic_year}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Type <span className="text-red-500">*</span></label>
                            <select
                                value={form.type}
                                onChange={(e) => setForm({ ...form, type: e.target.value as any })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none bg-white"
                            >
                                <option value="fall">Fall</option>
                                <option value="spring">Spring</option>
                                <option value="summer">Summer</option>
                            </select>
                        </div>
                    </div>

                    <div className="pt-2">
                        <h4 className="text-sm font-semibold text-slate-800 mb-3 flex items-center gap-2">
                            <Calendar size={16} className="text-slate-400" />
                            Academic Duration
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Start Date <span className="text-red-500">*</span></label>
                                <input
                                    type="date"
                                    value={form.start_date || ''}
                                    onChange={(e) => { setForm({ ...form, start_date: e.target.value }); clearError('start_date'); }}
                                    className={inputClass('start_date')}
                                />
                                {errors.start_date && <p className="text-xs text-red-500 mt-1">{errors.start_date}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">End Date <span className="text-red-500">*</span></label>
                                <input
                                    type="date"
                                    value={form.end_date || ''}
                                    onChange={(e) => { setForm({ ...form, end_date: e.target.value }); clearError('end_date'); }}
                                    className={inputClass('end_date')}
                                />
                                {errors.end_date && <p className="text-xs text-red-500 mt-1">{errors.end_date}</p>}
                            </div>
                        </div>
                    </div>

                    <div className="pt-2">
                        <h4 className="text-sm font-semibold text-slate-800 mb-3 flex items-center gap-2">
                            <BookOpen size={16} className="text-slate-400" />
                            Registration Window (Optional)
                        </h4>
                        <div className="grid grid-cols-2 gap-4 border border-slate-100 bg-slate-50/50 p-4 rounded-xl">
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Registration Opens</label>
                                <input
                                    type="date"
                                    value={form.registration_start_date || ''}
                                    onChange={(e) => { setForm({ ...form, registration_start_date: e.target.value }); clearError('registration_start_date'); }}
                                    className={inputClass('registration_start_date')}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Registration Closes</label>
                                <input
                                    type="date"
                                    value={form.registration_end_date || ''}
                                    onChange={(e) => { setForm({ ...form, registration_end_date: e.target.value }); clearError('registration_end_date'); }}
                                    className={inputClass('registration_end_date')}
                                />
                                {errors.registration_end_date && <p className="text-xs text-red-500 mt-1">{errors.registration_end_date}</p>}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                        <button
                            onClick={() => setModalOpen(false)}
                            className="px-4 py-2 border border-slate-200 text-slate-600 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 shadow-sm shadow-indigo-200 transition-colors disabled:opacity-50"
                        >
                            {saving ? 'Saving...' : (editing ? 'Save Changes' : 'Create Semester')}
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Delete Confirmation */}
            <ConfirmDialog
                isOpen={deleteOpen}
                onClose={() => setDeleteOpen(false)}
                onConfirm={handleDelete}
                title="Delete Semester"
                message={`Are you sure you want to delete ${deleting?.name}? This action cannot be undone and may affect classes tied to this term.`}
            />
        </div>
    );
}
