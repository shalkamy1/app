import { useState, useEffect } from 'react';
import { Search, Plus, Eye, Edit2, Trash2, Calendar, FileText, Loader2, CheckCircle2, XCircle, AlertCircle, BookOpen, Clock } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataPagination } from '@/components/ui/DataPagination';
import semesterService from '@/services/semesterService';
import studentCourseService from '@/services/studentCourseService';
import studentService from '@/services/studentService';
import teacherCourseService from '@/services/teacherCourseService';
import type { Semester, StudentCourse, Student, TeacherCourse } from '@/types/database';
import { useFormValidation } from '@/hooks/useFormValidation';

const emptyForm = {
    student_id: 0,
    teacher_course_id: 0,
    status: 'enrolled',
    registered_at: new Date().toISOString().split('T')[0]
};

export function RegistrationHub() {
    const [data, setData] = useState<StudentCourse[]>([]);
    const [semesters, setSemesters] = useState<Semester[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [sections, setSections] = useState<TeacherCourse[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [selectedSemester, setSelectedSemester] = useState<number | ''>('');
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    
    const [modalOpen, setModalOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    
    const [editing, setEditing] = useState<StudentCourse | null>(null);
    const [viewing, setViewing] = useState<StudentCourse | null>(null);
    const [deleting, setDeleting] = useState<StudentCourse | null>(null);
    
    const [form, setForm] = useState(emptyForm);

    const { errors, validate, clearError, resetErrors, inputClass } = useFormValidation({
        student_id: [{ type: 'required', message: 'Please select a student' }, { type: 'min', value: 1, message: 'Please select a student' }],
        teacher_course_id: [{ type: 'required', message: 'Please select a course section' }, { type: 'min', value: 1, message: 'Please select a course section' }],
        status: [{ type: 'required', message: 'Status is required' }]
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            const [scData, semData, stuData, tcData] = await Promise.all([
                studentCourseService.getAll(),
                semesterService.getAll(),
                studentService.getAll(),
                teacherCourseService.getAll()
            ]);
            setData(scData);
            setSemesters(semData);
            setStudents(stuData);
            setSections(tcData);

            const active = semData.find(s => s.is_active);
            if (active && selectedSemester === '') setSelectedSemester(active.id);
            else if (semData.length > 0 && selectedSemester === '') setSelectedSemester(semData[0].id);
        } catch (err) {
            console.error('Failed to load data', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, selectedSemester]);

    const filtered = data.filter(r => {
        const studentName = r.student?.user?.name || '';
        const studentId = r.student?.id?.toString() || '';
        const studentCode = r.student?.code ? String(r.student.code) : '';
        const regId = r.id.toString();
        const matchesSearch = [studentName, studentId, studentCode, regId, r.status].some(f => f.toLowerCase().includes(searchTerm.toLowerCase()));
        
        const matchesSemester = selectedSemester === '' || r.teacher_course?.semester_id === selectedSemester;

        // Only show registrations for professor-taught sections (not teaching assistants)
        const isProfessorSection = r.teacher_course?.teacher?.employment_type === 'professor';

        return matchesSearch && matchesSemester && isProfessorSection;
    });

    const totalItems = filtered.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const paginatedData = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    const openAdd = () => { setEditing(null); setForm(emptyForm); resetErrors(); setModalOpen(true); };
    const openEdit = (r: StudentCourse) => { 
        setEditing(r); 
        setForm({
            student_id: r.student_id,
            teacher_course_id: r.teacher_course_id,
            status: r.status,
            registered_at: r.registered_at ? r.registered_at.split('T')[0] : new Date().toISOString().split('T')[0]
        }); 
        resetErrors();
        setModalOpen(true); 
    };
    const openView = (r: StudentCourse) => { setViewing(r); setViewOpen(true); };
    const openDelete = (r: StudentCourse) => { setDeleting(r); setDeleteOpen(true); };

    const handleSave = async () => {
        if (!validate(form)) return;
        try {
            setSaving(true);
            if (editing) {
                await studentCourseService.update(editing.id, {
                    status: form.status,
                });
            } else {
                await studentCourseService.create(form);
            }
            await fetchData();
            setModalOpen(false);
        } catch (err) {
            console.error('Failed to save', err);
            alert('Operation failed. Check if student is already enrolled.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleting) return;
        try {
            await studentCourseService.delete(deleting.id);
            await fetchData();
            setDeleteOpen(false);
        } catch (err) {
            console.error("Failed to delete", err);
            alert('Operation failed.');
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-[70vh] gap-4">
                <div className="relative">
                    <div className="absolute inset-0 bg-indigo-500/20 rounded-full blur-xl animate-pulse"></div>
                    <Loader2 className="w-12 h-12 text-indigo-600 animate-spin relative z-10" />
                </div>
                <span className="text-slate-500 font-bold tracking-widest uppercase text-sm animate-pulse">Synchronizing Data...</span>
            </div>
        );
    }

    const stats = [
        { label: 'Total Registrations', value: filtered.length, icon: FileText, color: 'from-blue-500 to-indigo-600', bg: 'bg-blue-50 text-blue-600', ring: 'ring-blue-500/20' },
        { label: 'Active Enrolled', value: filtered.filter(r => r.status === 'enrolled').length, icon: CheckCircle2, color: 'from-emerald-400 to-teal-500', bg: 'bg-emerald-50 text-emerald-600', ring: 'ring-emerald-500/20' },
        { label: 'Dropped Courses', value: filtered.filter(r => r.status === 'dropped').length, icon: XCircle, color: 'from-amber-400 to-orange-500', bg: 'bg-amber-50 text-amber-600', ring: 'ring-amber-500/20' },
        { label: 'Failed Status', value: filtered.filter(r => r.status === 'failed').length, icon: AlertCircle, color: 'from-rose-400 to-red-500', bg: 'bg-rose-50 text-rose-600', ring: 'ring-rose-500/20' },
    ];

    return (
        <div className="space-y-8 max-w-[1400px] mx-auto pb-12 px-4 sm:px-6 lg:px-8 pt-6 relative min-h-screen">
            {/* Background Accents */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-400/5 rounded-full blur-3xl pointer-events-none -z-10" />
            <div className="absolute top-40 right-1/4 w-96 h-96 bg-emerald-400/5 rounded-full blur-3xl pointer-events-none -z-10" />

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 relative">
                <div className="relative z-10">
                    <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-800 tracking-tight">
                        Registration Hub
                    </h1>
                    <p className="text-slate-500 text-sm mt-2 font-medium max-w-2xl leading-relaxed">
                        Monitor live registration metrics, manage credit loads, and process exceptions with real-time institutional insights.
                    </p>
                </div>
                <button 
                    onClick={openAdd} 
                    className="relative z-10 group flex items-center justify-center gap-2 px-6 py-3 bg-slate-900 text-white text-sm font-bold rounded-xl hover:bg-indigo-600 transition-all duration-300 shadow-[0_8px_30px_-4px_rgba(0,0,0,0.3)] hover:shadow-[0_8px_30px_-4px_rgba(79,70,229,0.5)] transform hover:-translate-y-1 w-full md:w-auto overflow-hidden"
                >
                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                    <Plus size={18} className="transition-transform duration-300 group-hover:rotate-90 relative z-10" /> 
                    <span className="relative z-10">Manual Override</span>
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <div key={i} className="group relative bg-white/80 backdrop-blur-xl border border-slate-200/60 rounded-3xl p-6 shadow-xl shadow-slate-200/20 overflow-hidden hover:shadow-2xl hover:shadow-slate-200/40 hover:-translate-y-1 transition-all duration-300">
                        <div className={`absolute -right-10 -top-10 w-40 h-40 bg-gradient-to-br ${stat.color} opacity-[0.05] rounded-full pointer-events-none group-hover:scale-150 transition-transform duration-700 ease-out`} />
                        <div className="flex justify-between items-start mb-6">
                            <div className={`p-3 rounded-2xl ${stat.bg} ring-1 ring-inset ${stat.ring} shadow-inner`}>
                                <stat.icon size={24} className="opacity-80" />
                            </div>
                        </div>
                        <div className="relative z-10">
                            <h3 className="text-4xl font-black text-slate-800 tracking-tighter group-hover:text-indigo-600 transition-colors drop-shadow-sm">{stat.value}</h3>
                            <p className="text-slate-500 text-sm font-bold mt-2 uppercase tracking-wider">{stat.label}</p>
                        </div>
                        <div className={`absolute bottom-0 left-0 h-1.5 w-full bg-gradient-to-r ${stat.color} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                    </div>
                ))}
            </div>

            <div className="bg-white/90 backdrop-blur-2xl rounded-3xl shadow-2xl shadow-slate-200/30 border border-slate-200/60 overflow-hidden flex flex-col relative z-20">
                <div className="p-6 border-b border-slate-100/80 flex flex-col lg:flex-row gap-5 justify-between items-center bg-slate-50/50">
                    <div className="relative w-full lg:max-w-md group">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none transition-colors group-focus-within:text-indigo-600 text-slate-400">
                            <Search size={18} />
                        </div>
                        <input 
                            type="text" 
                            placeholder="Find by student name, code, ID or Reg #" 
                            value={searchTerm} 
                            onChange={(e) => setSearchTerm(e.target.value)} 
                            className="w-full pl-11 pr-4 py-3.5 bg-white border border-slate-200/80 rounded-2xl text-sm font-medium text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-sm"
                        />
                    </div>
                    <div className="relative w-full lg:w-72 group">
                        <select
                            value={selectedSemester}
                            onChange={(e) => setSelectedSemester(e.target.value ? Number(e.target.value) : '')}
                            className="w-full pl-4 pr-10 py-3.5 bg-white border border-slate-200/80 text-slate-700 text-sm font-bold rounded-2xl hover:bg-slate-50 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none appearance-none cursor-pointer transition-all shadow-sm"
                        >
                            <option value="">All Academic Terms</option>
                            {semesters.map((s) => (
                                <option key={s.id} value={s.id}>{s.name} {s.is_active ? '• Active Term' : ''}</option>
                            ))}
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-slate-400 group-hover:text-indigo-600 transition-colors">
                            <Calendar size={18} />
                        </div>
                    </div>
                </div>

                <div className="overflow-x-auto min-h-[400px]">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-white/80 backdrop-blur-md sticky top-0 z-10 border-b border-slate-100 shadow-sm">
                            <tr>
                                <th className="px-6 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">Student Identity</th>
                                <th className="px-6 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">Term Info</th>
                                <th className="px-6 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">Course Data</th>
                                <th className="px-6 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">Activity Date</th>
                                <th className="px-6 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400">Status</th>
                                <th className="px-6 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100/80 bg-white">
                            {paginatedData.map((reg, idx) => (
                                <tr key={reg.id} className="group hover:bg-indigo-50/30 transition-all duration-300" style={{ animationDelay: `${idx * 50}ms`, animationTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)', animationFillMode: 'both', animationName: 'fade-in-up' }}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-4">
                                            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-100 to-blue-50 flex items-center justify-center text-indigo-700 font-black text-lg border border-indigo-200/50 shadow-inner group-hover:scale-110 transition-transform duration-300">
                                                {(reg.student?.user?.name || 'U').charAt(0)}
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-800 text-sm group-hover:text-indigo-700 transition-colors">{reg.student?.user?.name || 'Unknown Student'}</div>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <span className="text-slate-600 text-xs font-bold bg-slate-100 px-2 py-0.5 rounded-md">{reg.student?.code || 'No Code'}</span>
                                                    <span className="text-slate-300 text-xs">•</span>
                                                    <span className="text-slate-400 text-xs font-mono uppercase tracking-wider">REG-{String(reg.id).padStart(4, '0')}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2">
                                            <div className="p-1.5 rounded-lg bg-slate-100 text-slate-500">
                                                <Calendar size={14} />
                                            </div>
                                            <span className="text-slate-700 font-semibold text-sm">{reg.teacher_course?.semester?.name || 'N/A'}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-3">
                                            <div className="p-1.5 rounded-lg bg-blue-50 text-blue-500">
                                                <BookOpen size={14} />
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-800 text-sm">{reg.teacher_course?.course?.code || 'N/A'}</div>
                                                <div className="text-slate-500 text-xs mt-0.5 font-medium">{reg.teacher_course?.course?.credit_hours || 0} Credit Hours</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2 text-slate-600 font-medium text-sm">
                                            <Clock size={14} className="text-slate-400" />
                                            {new Date(reg.registered_at || reg.created_at || '').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border shadow-sm ${
                                            reg.status === 'enrolled' ? 'bg-emerald-50 text-emerald-700 border-emerald-200/50 shadow-emerald-500/10' : 
                                            reg.status === 'failed' ? 'bg-rose-50 text-rose-700 border-rose-200/50 shadow-rose-500/10' : 
                                            reg.status === 'dropped' ? 'bg-amber-50 text-amber-700 border-amber-200/50 shadow-amber-500/10' : 
                                            'bg-slate-50 text-slate-700 border-slate-200/50'
                                        }`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${
                                                reg.status === 'enrolled' ? 'bg-emerald-500 animate-pulse' : 
                                                reg.status === 'failed' ? 'bg-rose-500' : 
                                                reg.status === 'dropped' ? 'bg-amber-500' : 
                                                'bg-slate-400'
                                            }`} />
                                            {reg.status.charAt(0).toUpperCase() + reg.status.slice(1)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right">
                                        <div className="flex items-center justify-end gap-1 opacity-60 group-hover:opacity-100 transition-opacity duration-300">
                                            <button onClick={() => openView(reg)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all duration-200 hover:scale-105" title="View Details">
                                                <Eye size={18} />
                                            </button>
                                            <button onClick={() => openEdit(reg)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all duration-200 hover:scale-105" title="Edit Registration">
                                                <Edit2 size={18} />
                                            </button>
                                            <button onClick={() => openDelete(reg)} className="p-2 text-slate-400 hover:text-white hover:bg-rose-500 hover:shadow-lg hover:shadow-rose-500/30 rounded-xl transition-all duration-200 hover:scale-105" title="Delete">
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {paginatedData.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="px-6 py-20 text-center">
                                        <div className="flex flex-col items-center justify-center">
                                            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                                                <Search className="text-slate-300" size={32} />
                                            </div>
                                            <h3 className="text-lg font-bold text-slate-800">No Registrations Found</h3>
                                            <p className="text-slate-500 mt-1 max-w-sm text-sm">We couldn't find any registrations matching your current filters. Try adjusting your search criteria.</p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <DataPagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalItems={totalItems}
                    itemsPerPage={itemsPerPage}
                    onPageChange={setCurrentPage}
                />
            </div>

            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Registration Status' : 'New Registration Override'}>
                <div className="p-1 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase text-slate-500 tracking-wider">Target Student <span className="text-red-500">*</span></label>
                            <select value={form.student_id} onChange={e => { setForm({ ...form, student_id: Number(e.target.value) }); clearError('student_id'); }} className={inputClass('student_id', 'w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all disabled:opacity-60 disabled:cursor-not-allowed')} disabled={!!editing}>
                                <option value={0}>Select a student...</option>
                                {students.map(s => <option key={s.id} value={s.id}>{s.user?.name || `Student #${s.id}`}</option>)}
                            </select>
                            {errors.student_id && <p className="text-xs text-red-500">{errors.student_id}</p>}
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase text-slate-500 tracking-wider">Course Section <span className="text-red-500">*</span></label>
                            <select value={form.teacher_course_id} onChange={e => { setForm({ ...form, teacher_course_id: Number(e.target.value) }); clearError('teacher_course_id'); }} className={inputClass('teacher_course_id', 'w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all disabled:opacity-60 disabled:cursor-not-allowed')} disabled={!!editing}>
                                <option value={0}>Select a section...</option>
                                {sections
                                    .filter(s => s.teacher?.employment_type === 'professor')
                                    .map(s => <option key={s.id} value={s.id}>{s.course?.code} - {s.teacher?.user?.name}</option>)}
                            </select>
                            {errors.teacher_course_id && <p className="text-xs text-red-500">{errors.teacher_course_id}</p>}
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase text-slate-500 tracking-wider">Enrollment Status <span className="text-red-500">*</span></label>
                            <select value={form.status} onChange={e => { setForm({ ...form, status: e.target.value }); clearError('status'); }} className={inputClass('status', 'w-full px-4 py-3 bg-slate-50 border rounded-xl text-sm font-bold text-slate-800 focus:bg-white focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all')}>
                                <option value="enrolled">Enrolled - Active</option>
                                <option value="completed">Completed - Passed</option>
                                <option value="dropped">Dropped - Withdrawn</option>
                                <option value="failed">Failed - Requires Retake</option>
                            </select>
                            {errors.status && <p className="text-xs text-red-500">{errors.status}</p>}
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase text-slate-500 tracking-wider">Registration Date</label>
                            <input type="date" value={form.registered_at} onChange={e => setForm({ ...form, registered_at: e.target.value })} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-800 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all disabled:opacity-60 disabled:cursor-not-allowed" disabled={!!editing} />
                        </div>
                    </div>
                    
                    <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 flex gap-3 mt-4">
                        <AlertCircle className="text-blue-500 shrink-0 mt-0.5" size={18} />
                        <p className="text-sm text-blue-800 leading-relaxed font-medium">Overrides will bypass standard prerequisite and credit limit checks. Ensure this action complies with academic policies.</p>
                    </div>

                    <div className="flex justify-end gap-3 pt-6 border-t border-slate-100 mt-6">
                        <button onClick={() => setModalOpen(false)} className="px-5 py-2.5 bg-white border border-slate-200 text-slate-700 text-sm font-bold rounded-xl hover:bg-slate-50 hover:text-slate-900 transition-colors">Cancel</button>
                        <button onClick={handleSave} disabled={saving} className="px-6 py-2.5 bg-slate-900 text-white text-sm font-bold rounded-xl hover:bg-indigo-600 shadow-[0_4px_14px_0_rgba(0,0,0,0.39)] hover:shadow-[0_6px_20px_rgba(79,70,229,0.39)] transform hover:-translate-y-0.5 transition-all disabled:opacity-50 flex items-center gap-2">
                            {saving && <Loader2 size={16} className="animate-spin" />}
                            {saving ? 'Processing...' : editing ? 'Save Changes' : 'Confirm Registration'}
                        </button>
                    </div>
                </div>
            </Modal>

            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Registration Record">
                {viewing && (
                    <div className="p-2 space-y-5">
                        <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                            <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-indigo-100 to-blue-50 flex items-center justify-center text-indigo-600 font-bold text-xl border border-indigo-200/50">
                                {(viewing.student?.user?.name || 'U').charAt(0)}
                            </div>
                            <div>
                                <h3 className="text-lg font-black text-slate-800">{viewing.student?.user?.name || 'Unknown'}</h3>
                                <p className="text-sm font-medium text-slate-500">Student Code: {viewing.student?.code || 'N/A'}</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            {[
                                { label: 'Record ID', value: `REG${String(viewing.id).padStart(4, '0')}` },
                                { label: 'Academic Term', value: viewing.teacher_course?.semester?.name || 'N/A' },
                                { label: 'Course', value: `${viewing.teacher_course?.course?.code || ''} - ${viewing.teacher_course?.course?.title || ''}` },
                                { label: 'Credit Hours', value: viewing.teacher_course?.course?.credit_hours || 0 },
                                { label: 'Registration Date', value: new Date(viewing.registered_at || viewing.created_at || '').toLocaleDateString('en-US', { dateStyle: 'medium' }) },
                                { label: 'Current Status', value: viewing.status.charAt(0).toUpperCase() + viewing.status.slice(1) }
                            ].map((item, idx) => (
                                <div key={idx} className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
                                    <dt className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">{item.label}</dt>
                                    <dd className="text-sm font-semibold text-slate-800">{item.value}</dd>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </Modal>

            <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete} title="Revoke Registration?" message={`This action will permanently remove the registration record. Are you sure you want to proceed?`} />
            
            {/* Inline CSS for animations */}
            <style>{`
                @keyframes fade-in-up {
                    0% { opacity: 0; transform: translateY(10px); }
                    100% { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
}
