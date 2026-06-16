import { useState, useEffect } from 'react';
import { Search, Plus, Eye, Edit2, Trash2, Clock, Loader2, AlertCircle, X } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import courseService from '@/services/courseService';
import programService from '@/services/programService';
import type { Course, Program } from '@/types/database';
import { DataPagination } from '@/components/ui/DataPagination';
import { useFormValidation } from '@/hooks/useFormValidation';

interface ProgramEntry {
    program_id: number;
    level: number;
}

interface CourseForm {
    code: string;
    title: string;
    credit_hours: number;
    description: string;
    has_lab: boolean;
    programs: ProgramEntry[];
}

const emptyForm: CourseForm = { code: '', title: '', credit_hours: 3, description: '', has_lab: false, programs: [{ program_id: 0, level: 1 }] };

export function CourseCatalog() {
    const [data, setData] = useState<Course[]>([]);
    const [programs, setPrograms] = useState<Program[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [editing, setEditing] = useState<Course | null>(null);
    const [viewing, setViewing] = useState<Course | null>(null);
    const [deleting, setDeleting] = useState<Course | null>(null);
    const [form, setForm] = useState<CourseForm>(emptyForm);

    const { errors, validate, clearError, resetErrors, inputClass } = useFormValidation<CourseForm>({
        code: [
            { type: 'required', message: 'Course code is required.' },
            { type: 'pattern', value: /^[A-Z0-9]+$/, message: 'Code must be uppercase letters and numbers only.' }
        ],
        title: [
            { type: 'required', message: 'Course title is required.' },
            { type: 'minLength', value: 3, message: 'Title must be at least 3 characters.' }
        ],
        credit_hours: [
            { type: 'required' },
            { type: 'min', value: 1, message: 'Must be at least 1 credit hour.' },
            { type: 'max', value: 6, message: 'Maximum 6 credit hours.' }
        ],
        programs: [
            {
                type: 'custom',
                validate: (progs: ProgramEntry[]) => {
                    if (!progs || progs.length === 0) return 'At least one program is required.';
                    for (const p of progs) {
                        if (p.program_id === 0) return 'Please select a program for all entries.';
                        if (p.level < 1 || p.level > 6) return 'Invalid level assigned to program.';
                    }
                    return null;
                }
            }
        ]
    });

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');
            const [courses, programsData] = await Promise.all([
                courseService.getAll(),
                programService.getAll(),
            ]);
            setData(courses);
            setPrograms(programsData);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to load courses.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const filtered = data.filter(c => [c.code, c.title].some(f => f.toLowerCase().includes(searchTerm.toLowerCase())));

    const addProgram = () => {
        setForm(prev => ({ ...prev, programs: [...prev.programs, { program_id: 0, level: 1 }] }));
        clearError('programs');
    };
    const removeProgram = (index: number) => {
        setForm(prev => {
            if (prev.programs.length <= 1) return prev;
            return { ...prev, programs: prev.programs.filter((_, i) => i !== index) };
        });
        clearError('programs');
    };
    const updateProgram = (index: number, field: keyof ProgramEntry, value: number) => {
        setForm(prev => ({
            ...prev, programs: prev.programs.map((p, i) => i === index ? { ...p, [field]: value } : p)
        }));
        clearError('programs');
    };

    const openAdd = () => { setEditing(null); setForm({ ...emptyForm }); resetErrors(); setModalOpen(true); };
    const openEdit = (c: Course) => {
        setEditing(c);
        const mappedPrograms = c.programs && c.programs.length > 0
            ? c.programs.map((p: any) => ({ program_id: p.program_id, level: p.level }))
            : [{ program_id: 0, level: 1 }];
        setForm({ code: c.code, title: c.title, credit_hours: c.credit_hours, description: c.description || '', has_lab: c.has_lab, programs: mappedPrograms });
        resetErrors();
        setModalOpen(true);
    };
    const openView = (c: Course) => { setViewing(c); setViewOpen(true); };
    const openDelete = (c: Course) => { setDeleting(c); setDeleteOpen(true); };

    const handleSave = async () => {
        if (!validate(form)) return;
        try {
            setSaving(true);
            const payload = {
                code: form.code,
                title: form.title,
                credit_hours: form.credit_hours,
                description: form.description || undefined,
                has_lab: form.has_lab,
                programs: form.programs.map(p => ({
                    program_id: p.program_id > 0 ? p.program_id : null,
                    level: p.level
                })),
            };
            if (editing) {
                await courseService.update(editing.id, payload);
            } else {
                await courseService.create(payload);
            }
            await fetchData();
            setModalOpen(false);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to save course.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleting) return;
        try {
            await courseService.deleteCourse(deleting.id);
            await fetchData();
            setDeleteOpen(false);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to delete course.');
            setDeleteOpen(false);
        }
    };


    const getLevelsDisplay = (course: Course) => {
        if (!course.programs || course.programs.length === 0) return '—';
        const levels = [...new Set(course.programs.map((p: any) => p.level))].sort();
        return levels.map(l => `Lvl ${l}`).join(', ');
    };


    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                <span className="ml-3 text-slate-500">Loading courses...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Course Catalog</h1>
                    <p className="text-slate-500 text-sm mt-1">Manage the university-wide catalog of all offered courses.</p>
                </div>
                <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 w-fit">
                    <Plus size={16} /> Create Course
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
                    <input type="text" placeholder="Search by course code or title..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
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
                                <th className="px-6 py-4">Course Title</th>
                                <th className="px-6 py-4">Level(s)</th>
                                <th className="px-6 py-4">Program(s)</th>
                                <th className="px-6 py-4">Credit Hours</th>
                                <th className="px-6 py-4">Has Lab</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((course) => (
                                <tr key={course.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4"><input type="checkbox" className="rounded border-slate-300 text-indigo-600" /></td>
                                    <td className="px-6 py-4"><span className="bg-slate-100 text-slate-700 px-2 py-1 rounded text-xs font-bold font-mono">{course.code}</span></td>
                                    <td className="px-6 py-4">
                                        <div className="font-medium text-slate-800">{course.title}</div>
                                        {course.description && <div className="text-slate-400 text-xs mt-0.5 truncate max-w-xs">{course.description}</div>}
                                    </td>
                                    <td className="px-6 py-4 font-medium text-slate-800">{getLevelsDisplay(course)}</td>
                                    <td className="px-6 py-4 text-slate-500 text-xs">
                                        {course.programs && course.programs.length > 0 ? (
                                            <div className="flex flex-wrap gap-1">
                                                {course.programs.map((p: any, i) => (
                                                    <span key={i} className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
                                                        {p.program_name || 'General'} (L{p.level})
                                                    </span>
                                                ))}
                                            </div>
                                        ) : (
                                            <span className="text-slate-400">—</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-slate-700 flex items-center gap-1"><Clock size={14} className="text-slate-400" /> {course.credit_hours}</td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${course.has_lab ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'}`}>
                                            {course.has_lab ? 'Yes' : 'No'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button onClick={() => openView(course)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Eye size={16} /></button>
                                            <button onClick={() => openEdit(course)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Edit2 size={16} /></button>
                                            <button onClick={() => openDelete(course)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && <tr><td colSpan={8} className="px-6 py-12 text-center text-slate-400">No courses found.</td></tr>}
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

            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Course' : 'Create New Course'}>
                <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="col-span-1">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Course Code <span className="text-red-500">*</span></label>
                            <input type="text" value={form.code} disabled={!!editing} onChange={e => { setForm({ ...form, code: e.target.value }); clearError('code'); }} className={inputClass('code', 'w-full px-3 py-2 border rounded-lg text-sm bg-white focus:ring-1 outline-none transition-all disabled:bg-slate-50')} />
                            {errors.code && <p className="text-xs text-red-500 mt-1">{errors.code}</p>}
                        </div>
                        <div className="col-span-1">
                            <label className="block text-sm font-medium text-slate-700 mb-1">Credit Hours <span className="text-red-500">*</span></label>
                            <input type="number" min={1} max={6} value={form.credit_hours} onChange={e => { setForm({ ...form, credit_hours: parseInt(e.target.value) || 0 }); clearError('credit_hours'); }} className={inputClass('credit_hours')} />
                            {errors.credit_hours && <p className="text-xs text-red-500 mt-1">{errors.credit_hours}</p>}
                        </div>
                        <div className="col-span-1 flex items-end pb-2">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input type="checkbox" checked={form.has_lab} onChange={e => setForm({ ...form, has_lab: e.target.checked })} className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-4 h-4 cursor-pointer" />
                                <span className="text-sm font-medium text-slate-700">Has Lab</span>
                            </label>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Course Title <span className="text-red-500">*</span></label>
                        <input type="text" value={form.title} onChange={e => { setForm({ ...form, title: e.target.value }); clearError('title'); }} className={inputClass('title')} />
                        {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
                    </div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Description</label><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none resize-none" placeholder="Optional course description..." /></div>
                    
                    {/* Programs Section */}
                    <div>
                        <div className="flex items-center justify-between mb-2">
                            <label className="block text-sm font-medium text-slate-700">Programs</label>
                            <button type="button" onClick={addProgram} className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors">
                                <Plus size={12} /> Add Program
                            </button>
                        </div>
                        <div className="space-y-2">
                            {form.programs.map((prog, idx) => (
                                <div key={idx} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                                    <div className="flex-1">
                                        <label className="block text-xs text-slate-500 mb-1">Program</label>
                                        <select value={prog.program_id} onChange={e => updateProgram(idx, 'program_id', Number(e.target.value))}
                                            className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none bg-white">
                                            <option value={0}>Select program...</option>
                                            {programs.map(p => (
                                                <option key={p.id} value={p.id}>{p.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="w-24">
                                        <label className="block text-xs text-slate-500 mb-1">Level</label>
                                        <input type="number" min={1} max={4} value={prog.level} onChange={e => updateProgram(idx, 'level', parseInt(e.target.value) || 1)} className="w-full px-3 py-1.5 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none bg-white" />
                                    </div>
                                    {form.programs.length > 1 && (
                                        <button type="button" onClick={() => removeProgram(idx)} className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors mt-4">
                                            <X size={14} />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                        {errors.programs && <p className="text-xs text-red-500 mt-2">{errors.programs}</p>}
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                        <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                        <button onClick={handleSave} disabled={saving} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 shadow-sm shadow-indigo-200 disabled:opacity-50">
                            {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Course'}
                        </button>
                    </div>
                </div>
            </Modal>

            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Course Details">
                {viewing && (
                    <div className="space-y-3">
                        {Object.entries({
                            Code: viewing.code,
                            Title: viewing.title,
                            'Credit Hours': `${viewing.credit_hours} credits`,
                            Description: viewing.description || 'N/A',
                            'Has Lab': viewing.has_lab ? 'Yes' : 'No',
                        }).map(([k, v]) => (
                            <div key={k} className="flex justify-between py-2 border-b border-slate-100 last:border-0">
                                <span className="text-sm text-slate-500">{k}</span>
                                <span className="text-sm font-medium text-slate-800">{v}</span>
                            </div>
                        ))}
                        <div className="py-2">
                            <span className="text-sm text-slate-500 block mb-2">Programs</span>
                            {viewing.programs && viewing.programs.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {viewing.programs.map((p: any, i) => (
                                        <span key={i} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                                            {p.program_name || 'General'} — Level {p.level}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <span className="text-sm text-slate-400">No programs assigned</span>
                            )}
                        </div>
                    </div>
                )}
            </Modal>

            <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete} title="Delete Course?" message={`Are you sure you want to remove "${deleting?.title}"?`} />
        </div>
    );
}
