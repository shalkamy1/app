import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Download, Plus, Eye, Edit2, Trash2, Calendar, Clock, Users, BookOpen, Loader2, AlertCircle, ChevronLeft, ChevronRight, LayoutGrid, List } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import teacherCourseService from '@/services/teacherCourseService';
import facultyService from '@/services/facultyService';
import courseService from '@/services/courseService';
import userService from '@/services/userService';
import authService from '@/services/authService';
import semesterService from '@/services/semesterService';
import type { TeacherCourse, FacultyMember, Course, User, Semester } from '@/types/database';
import { useFormValidation } from '@/hooks/useFormValidation';

interface AssignmentForm {
    semester_id: number;
    teacher_id: number;
    course_id: number;
    schedule: string;
    day: string;
    capacity: number;
    duration: number;
    session_type: string;
    room: string;
    section: string;
}

const emptyForm: AssignmentForm = {
    semester_id: 1, // Defaulting to 1 for now
    teacher_id: 0,
    course_id: 0,
    schedule: '09:00',
    day: 'Sunday',
    capacity: 40,
    duration: 120, // 2 hours
    session_type: 'lecture',
    room: 'A',
    section: ''
};

const DAYS = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
const SESSION_TYPES = ['lecture', 'lab', 'tutorial', 'seminar'];

export function TeacherCourseAssignments() {
    const [data, setData] = useState<TeacherCourse[]>([]);
    const [teachers, setTeachers] = useState<FacultyMember[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [semesters, setSemesters] = useState<Semester[]>([]);
    
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('');
    const [filterDay, setFilterDay] = useState('');
    const [filterSemester, setFilterSemester] = useState('');
    const [filterLevel, setFilterLevel] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    
    // View mode
    const [viewMode, setViewMode] = useState<'list'|'grid'>('list');

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    const [modalOpen, setModalOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);

    const [editing, setEditing] = useState<TeacherCourse | null>(null);
    const [deleting, setDeleting] = useState<TeacherCourse | null>(null);
    const [form, setForm] = useState<AssignmentForm>(emptyForm);
    const [conflictOpen, setConflictOpen] = useState(false);
    const [conflictInfo, setConflictInfo] = useState<{ teacherName: string; courseCode: string; time: string; day: string } | null>(null);

    const { errors, validate, clearError, resetErrors, inputClass } = useFormValidation<AssignmentForm>({
        teacher_id: [{ type: 'required', message: 'Please select an instructor' }, { type: 'min', value: 1, message: 'Please select an instructor' }],
        course_id: [{ type: 'required', message: 'Please select a course' }, { type: 'min', value: 1, message: 'Please select a course' }],
        room: [{ type: 'required', message: 'Room is required' }],
        capacity: [{ type: 'required' }, { type: 'min', value: 1, message: 'Capacity must be at least 1' }]
    });

    const currentUser = authService.getUser();
    const isFaculty = currentUser?.role === 'faculty_member';

    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');
            const [tcData, tfData, crsData, usrData, semData] = await Promise.all([
                teacherCourseService.getAll(),
                facultyService.getAll(),
                courseService.getAll(),
                userService.getAll(),
                semesterService.getAll()
            ]);
            setData(tcData);
            setTeachers(tfData);
            setCourses(crsData);
            setUsers(usrData);
            setSemesters(semData);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to load assignments.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const getTeacherName = (teacherId: number) => {
        const teacher = teachers.find(t => t.id === teacherId);
        if (!teacher) return `Teacher #${teacherId}`;
        const user = users.find(u => u.id === teacher.user_id);
        return user?.name || `User #${teacher.user_id}`;
    };

    const getCourseInfo = (courseId: number) => {
        const course = courses.find(c => c.id === courseId);
        const firstLevel = course?.programs?.[0]?.level ?? 1;
        return course ? { code: course.code, title: course.title, level: firstLevel, programs: course.programs } : { code: 'N/A', title: 'Unknown Course', level: 1, programs: [] };
    };

    const filtered = data.filter(tc => {
        const tName = getTeacherName(tc.teacher_id).toLowerCase();
        const cInfo = getCourseInfo(tc.course_id);
        const term = searchTerm.toLowerCase();

        const matchesSearch = tName.includes(term) || cInfo.code.toLowerCase().includes(term) || cInfo.title.toLowerCase().includes(term) || (tc.room || '').toLowerCase().includes(term);
        const matchesType = !filterType || tc.session_type === filterType;
        const matchesDay = !filterDay || tc.day === filterDay;
        const matchesSemester = !filterSemester || tc.semester_id.toString() === filterSemester;
        const matchesLevel = !filterLevel || (cInfo.level || 1).toString() === filterLevel;

        return matchesSearch && matchesType && matchesDay && matchesSemester && matchesLevel;
    });

    // Reset pagination when searching/filtering
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, filterType, filterDay, filterSemester, filterLevel, viewMode]);

    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedData = filtered.slice(startIndex, startIndex + itemsPerPage);

    const openAdd = () => { setEditing(null); setForm({ ...emptyForm }); resetErrors(); setModalOpen(true); };
    const openEdit = (tc: TeacherCourse) => {
        setEditing(tc);
        setForm({
            semester_id: tc.semester_id,
            teacher_id: tc.teacher_id,
            course_id: tc.course_id,
            schedule: tc.schedule || '09:00',
            day: tc.day || 'Sunday',
            capacity: tc.capacity,
            duration: tc.duration,
            session_type: tc.session_type,
            room: tc.room || '',
            section: tc.section || ''
        });
        resetErrors();
        setModalOpen(true);
    };
    const openView = (tc: TeacherCourse) => { navigate(`/teaching/${tc.id}`); };
    const openDelete = (tc: TeacherCourse) => { setDeleting(tc); setDeleteOpen(true); };

    const checkScheduleOverlap = (
        teacherId: number,
        day: string,
        schedule: string,
        duration: number,
        semesterId: number,
        ignoreId?: number
    ) => {
        if (!teacherId || !schedule || !day) return null;

        const timeToMinutes = (timeStr: string) => {
            const [hours, minutes] = timeStr.split(':').map(Number);
            return hours * 60 + minutes;
        };

        const startMinutes = timeToMinutes(schedule);
        const endMinutes = startMinutes + duration;

        return data.find(tc => {
            if (tc.teacher_id !== teacherId) return false;
            if (tc.day !== day) return false;
            if (tc.semester_id !== semesterId) return false;
            if (ignoreId && tc.id === ignoreId) return false;

            const otherStart = timeToMinutes(tc.schedule || '00:00');
            const otherEnd = otherStart + (tc.duration || 0);

            return startMinutes < otherEnd && otherStart < endMinutes;
        });
    };

    const handleSave = () => {
        if (!validate(form)) return;
        const conflict = checkScheduleOverlap(
            form.teacher_id,
            form.day,
            form.schedule,
            form.duration,
            form.semester_id,
            editing?.id
        );

        if (conflict) {
            const teacherName = getTeacherName(form.teacher_id);
            const conflictCourse = getCourseInfo(conflict.course_id);
            setConflictInfo({
                teacherName,
                courseCode: conflictCourse.code,
                time: conflict.schedule || 'TBA',
                day: conflict.day || 'TBA'
            });
            setConflictOpen(true);
        } else {
            executeSave();
        }
    };

    const executeSave = async () => {
        try {
            setSaving(true);
            if (editing) {
                await teacherCourseService.update(editing.id, {
                    semester_id: form.semester_id,
                    schedule: form.schedule,
                    day: form.day as "Saturday" | "Sunday" | "Monday" | "Tuesday" | "Wednesday" | "Thursday" | undefined,
                    capacity: form.capacity,
                    duration: form.duration,
                    session_type: form.session_type as "lecture" | "lab" | "tutorial" | "seminar" | undefined,
                    room: form.room,
                    section: form.section
                });
            } else {
                await teacherCourseService.create(form);
            }
            await fetchData();
            setModalOpen(false);
            setConflictOpen(false);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to save assignment.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!deleting) return;
        try {
            await teacherCourseService.delete(deleting.id);
            await fetchData();
            setDeleteOpen(false);
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to remove assignment.');
            setDeleteOpen(false);
        }
    };

    const sessionConfig: Record<string, { bg: string; text: string; dot: string; icon: string }> = {
        lecture: { bg: 'bg-indigo-50', text: 'text-indigo-700', dot: 'bg-indigo-500', icon: '📖' },
        tutorial: { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500', icon: '✏️' },
        seminar: { bg: 'bg-violet-50', text: 'text-violet-700', dot: 'bg-violet-500', icon: '💬' },
        lab: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500', icon: '🔬' },
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                <span className="ml-3 text-slate-500">Loading assignments...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Teaching Assignments</h1>
                    <p className="text-slate-500 text-sm mt-1 font-medium">Manage teacher-course assignments, rooms, and schedules.</p>
                </div>
                {!isFaculty && (
                    <button onClick={openAdd} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all hover:-translate-y-0.5 w-fit">
                        <Plus size={16} /> New Assignment
                    </button>
                )}
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 flex items-center gap-2">
                    <AlertCircle size={16} /> {error}
                </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                    { label: 'Total Assignments', value: data.length, icon: Calendar, gradient: 'from-indigo-500 to-indigo-600', shadow: 'shadow-indigo-200/50', ring: 'ring-indigo-100' },
                    { label: 'Lectures', value: data.filter(d => d.session_type === 'lecture').length, icon: BookOpen, gradient: 'from-emerald-500 to-teal-600', shadow: 'shadow-emerald-200/50', ring: 'ring-emerald-100' },
                    { label: 'Labs & Tutorials', value: data.filter(d => d.session_type === 'lab' || d.session_type === 'tutorial').length, icon: Clock, gradient: 'from-violet-500 to-purple-600', shadow: 'shadow-violet-200/50', ring: 'ring-violet-100' },
                    { label: 'Total Capacity', value: data.reduce((s, d) => s + (d.capacity || 0), 0), icon: Users, gradient: 'from-amber-500 to-orange-600', shadow: 'shadow-amber-200/50', ring: 'ring-amber-100' },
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
                        <input type="text" placeholder="Search by teacher, course, room..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-11 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all" />
                    </div>
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <button onClick={() => setShowFilters(!showFilters)}
                            className={`flex items-center gap-2 px-4 py-2.5 border text-sm font-semibold rounded-xl shadow-sm w-full sm:w-auto transition-all ${showFilters ? 'bg-indigo-50 border-indigo-200 text-indigo-700 ring-1 ring-indigo-100' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'}`}>
                            <Filter size={16} /> Filters {(filterType || filterDay || filterSemester || filterLevel) && <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />}
                        </button>
                        <div className="flex bg-slate-100 p-1 rounded-lg">
                            <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`} title="List View"><List size={16} /></button>
                            <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-md transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`} title="Grid Timetable View"><LayoutGrid size={16} /></button>
                        </div>
                        <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-600 text-sm font-semibold rounded-xl hover:bg-slate-50 hover:border-slate-300 shadow-sm w-full sm:w-auto transition-all"><Download size={16} /> Export</button>
                    </div>
                </div>
                {showFilters && (
                    <div className="flex flex-wrap gap-3 pt-3 border-t border-slate-100">
                        <select value={filterSemester} onChange={e => setFilterSemester(e.target.value)} className="px-3.5 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all">
                            <option value="">All Semesters</option>
                            {semesters.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                        <select value={filterType} onChange={e => setFilterType(e.target.value)} className="px-3.5 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all">
                            <option value="">All Types</option>
                            {SESSION_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                        </select>
                        <select value={filterLevel} onChange={e => setFilterLevel(e.target.value)} className="px-3.5 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all">
                            <option value="">All Levels</option>
                            {[1, 2, 3, 4].map(l => <option key={l} value={l}>Level {l}</option>)}
                        </select>
                        <select value={filterDay} onChange={e => setFilterDay(e.target.value)} className="px-3.5 py-2 border border-slate-200 rounded-xl text-sm bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all">
                            <option value="">All Days</option>
                            {DAYS.map(d => <option key={d}>{d}</option>)}
                        </select>
                        {(filterType || filterDay || filterSemester || filterLevel) && (
                            <button onClick={() => { setFilterType(''); setFilterDay(''); setFilterSemester(''); setFilterLevel(''); }} className="px-3.5 py-2 text-xs text-red-600 hover:bg-red-50 rounded-xl transition-colors font-semibold border border-transparent hover:border-red-100">
                                ✕ Clear Filters
                            </button>
                        )}
                    </div>
                )}
            </div>

            {/* Content Area */}
            {viewMode === 'list' && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead>
                            <tr className="bg-gradient-to-r from-slate-50 to-slate-50/50 border-b border-slate-100">
                                <th className="px-6 py-4"><input type="checkbox" className="rounded border-slate-300 text-indigo-600" /></th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Course</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Instructor</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Room</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Type</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Schedule</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Capacity</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {paginatedData.map(tc => {
                                const cInfo = getCourseInfo(tc.course_id);
                                const tName = getTeacherName(tc.teacher_id);
                                const sc = sessionConfig[tc.session_type] || sessionConfig.lecture;

                                return (
                                    <tr key={tc.id} className="group hover:bg-indigo-50/30 transition-colors">
                                        <td className="px-6 py-4"><input type="checkbox" className="rounded border-slate-300 text-indigo-600" /></td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center shrink-0">
                                                    <BookOpen size={16} className="text-indigo-600" />
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-800">{cInfo.code}</p>
                                                    <p className="text-xs text-slate-400 font-medium whitespace-nowrap overflow-hidden text-ellipsis max-w-[150px]">{cInfo.title}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2.5">
                                                <div className={`w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700 text-[10px] font-bold shadow-sm`}>
                                                    {tName.split(' ').filter((_, i, a) => i === 0 || i === a.length - 1).map(n => n[0]).join('')}
                                                </div>
                                                <span className="text-slate-700 font-semibold text-sm whitespace-nowrap overflow-hidden text-ellipsis max-w-[150px]">{tName}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 text-slate-700 text-sm font-bold">{tc.room || '—'}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col gap-1.5 items-start">
                                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold capitalize ${sc.bg} ${sc.text}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                                                    {tc.session_type}
                                                </span>
                                                {tc.section && (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-500 uppercase tracking-wider border border-slate-200">
                                                        Sec {tc.section}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <p className="font-semibold text-slate-700">{tc.day || 'TBA'}</p>
                                            <p className="text-xs text-slate-400 font-medium flex items-center gap-1"><Clock size={10} /> {tc.schedule || 'TBA'} · {tc.duration >= 60 ? `${tc.duration / 60}h` : `${tc.duration}m`}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="font-bold text-slate-600">{tc.capacity || 0}</span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button onClick={() => openView(tc)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="View"><Eye size={15} /></button>
                                                {!isFaculty && (
                                                    <button onClick={() => openEdit(tc)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit"><Edit2 size={15} /></button>
                                                )}
                                                {!isFaculty && (
                                                    <button onClick={() => openDelete(tc)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete"><Trash2 size={15} /></button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="px-6 py-16 text-center">
                                        <Calendar size={36} className="mx-auto text-slate-300 mb-3" />
                                        <p className="text-slate-400 font-semibold">No teaching assignments found</p>
                                        <p className="text-sm text-slate-400 mt-1">Try adjusting your search or filters.</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50 text-sm text-slate-500">
                    <p>
                        Showing <span className="font-bold text-slate-800">{filtered.length > 0 ? startIndex + 1 : 0}</span> to <span className="font-bold text-slate-800">{Math.min(startIndex + itemsPerPage, filtered.length)}</span> of <span className="font-bold text-slate-800">{filtered.length}</span> assignments
                    </p>
                    {totalPages > 1 && (
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="p-1 border border-slate-200 rounded-lg hover:bg-white bg-slate-50 disabled:opacity-50 transition-colors"
                                title="Previous Page"
                            >
                                <ChevronLeft size={16} />
                            </button>
                            <span className="font-medium px-1">Page {currentPage} of {totalPages}</span>
                            <button
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                                className="p-1 border border-slate-200 rounded-lg hover:bg-white bg-slate-50 disabled:opacity-50 transition-colors"
                                title="Next Page"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    )}
                </div>
            </div>
            )}

            {viewMode === 'grid' && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 overflow-x-auto">
                    <div className="min-w-[800px]">
                        {DAYS.map(day => {
                            const daySchedules = filtered.filter(tc => tc.day === day).sort((a, b) => (a.schedule || '00:00').localeCompare(b.schedule || '00:00'));
                            if (daySchedules.length === 0) return null;

                            return (
                                <div key={day} className="mb-8 last:mb-0 relative">
                                    {/* Timeline track */}
                                    <div className="absolute top-[45px] bottom-0 left-[103px] w-0.5 bg-slate-100 rounded-full h-[calc(100%-45px)]" />

                                    <div className="flex gap-6 items-stretch">
                                        <div className="w-20 shrink-0 text-right pt-2 sticky left-0 z-10 bg-white">
                                            <h3 className="font-bold text-slate-800 tracking-tight">{day}</h3>
                                            <p className="text-xs text-slate-400 font-medium">{daySchedules.length} classes</p>
                                        </div>
                                        <div className="flex-1 flex gap-3 overflow-x-auto pb-4 pt-1 snap-x scroll-smooth">
                                            {daySchedules.map(tc => {
                                                const sc = sessionConfig[tc.session_type] || sessionConfig.lecture;
                                                const cInfo = getCourseInfo(tc.course_id);
                                                const tName = getTeacherName(tc.teacher_id);
                                                
                                                return (
                                                    <div key={tc.id} className="snap-start shrink-0 w-64 p-4 rounded-xl border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all bg-white relative group cursor-default">
                                                        <div className={`absolute top-0 left-0 w-full h-1 ${sc.bg.replace('bg-', 'bg-').replace('50', '400')} rounded-t-xl opacity-80`} />
                                                        <div className="flex items-start justify-between mb-3">
                                                            <div>
                                                                <p className="font-extrabold text-slate-800 flex items-center gap-1.5"><Clock size={12} className="text-slate-400" /> {tc.schedule || 'TBA'} - {tc.duration >= 60 ? `${tc.duration / 60}h` : `${tc.duration}m`}</p>
                                                                <span className={`inline-flex mt-1 items-center gap-1 px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-bold ${sc.bg} ${sc.text}`}>
                                                                    {tc.session_type} 
                                                                    {tc.section && ` · Sec ${tc.section}`}
                                                                </span>
                                                            </div>
                                                            <span className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold flex items-center justify-center shrink-0 border border-slate-200/60 shadow-sm">{tc.room || '—'}</span>
                                                        </div>
                                                        <div className="space-y-1.5">
                                                            <div className="flex items-start gap-2">
                                                                <BookOpen size={14} className="text-indigo-400 mt-0.5 shrink-0" />
                                                                <div>
                                                                    <p className="text-sm font-bold text-slate-800">{cInfo.code}</p>
                                                                    <p className="text-xs text-slate-500 font-medium line-clamp-1" title={cInfo.title}>{cInfo.title}</p>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-2 text-slate-600">
                                                                <Users size={14} className="text-slate-400 shrink-0" />
                                                                <p className="text-xs font-semibold truncate" title={tName}>{tName}</p>
                                                            </div>
                                                        </div>
                                                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 backdrop-blur-sm rounded-lg shadow-sm border border-slate-100 flex items-center p-0.5">
                                                            <button onClick={() => openView(tc)} className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-md transition-colors" title="View"><Eye size={14} /></button>
                                                            {!isFaculty && <button onClick={() => openEdit(tc)} className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-md transition-colors" title="Edit"><Edit2 size={14} /></button>}
                                                            {!isFaculty && <button onClick={() => openDelete(tc)} className="p-1.5 text-slate-400 hover:text-red-600 rounded-md transition-colors" title="Delete"><Trash2 size={14} /></button>}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        {filtered.length === 0 && (
                            <div className="py-20 text-center">
                                <LayoutGrid size={48} className="mx-auto text-slate-200 mb-4" />
                                <p className="text-slate-400 font-semibold text-lg">No classes to display in Grid View</p>
                                <p className="text-sm text-slate-400 mt-1">Try selecting a specific Level or Day in the filters.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Add/Edit Modal */}
            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Teaching Assignment' : 'New Teaching Assignment'}>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        {!editing && (
                            <>
                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Semester</label>
                                    <select value={form.semester_id} onChange={e => setForm({ ...form, semester_id: parseInt(e.target.value) || 0 })}
                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-indigo-500 outline-none">
                                        <option value={0}>Select semester...</option>
                                        {semesters.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Instructor <span className="text-red-500">*</span></label>
                                    <select value={form.teacher_id} onChange={e => { setForm({ ...form, teacher_id: parseInt(e.target.value) || 0 }); clearError('teacher_id'); }}
                                        className={inputClass('teacher_id', 'w-full px-3 py-2 border rounded-lg text-sm bg-white focus:ring-1 outline-none transition-all')}>
                                        <option value={0}>Select instructor...</option>
                                        {teachers.map(t => <option key={t.id} value={t.id}>{getTeacherName(t.id)}</option>)}
                                    </select>
                                    {errors.teacher_id && <p className="text-xs text-red-500 mt-1">{errors.teacher_id}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Course <span className="text-red-500">*</span></label>
                                    <select value={form.course_id} onChange={e => { setForm({ ...form, course_id: parseInt(e.target.value) || 0 }); clearError('course_id'); }}
                                        className={inputClass('course_id', 'w-full px-3 py-2 border rounded-lg text-sm bg-white focus:ring-1 outline-none transition-all')}>
                                        <option value={0}>Select course...</option>
                                        {[1,2,3,4].map(l => {
                                            const levelCourses = courses.filter(c => {
                                                if (!c.programs || c.programs.length === 0) return l === 1;
                                                return c.programs.some(p => p.level === l);
                                            });
                                            if (levelCourses.length === 0) return null;
                                            return (
                                                <optgroup key={l} label={`Level ${l}`}>
                                                    {levelCourses.map(c => <option key={c.id} value={c.id}>{c.code} - {c.title}</option>)}
                                                </optgroup>
                                            );
                                        })}
                                    </select>
                                    {errors.course_id && <p className="text-xs text-red-500 mt-1">{errors.course_id}</p>}
                                </div>
                            </>
                        )}
                        {editing && (
                            <div className="col-span-2 p-3 bg-slate-50 rounded-lg border border-slate-200">
                                <label className="block text-sm font-medium text-slate-700 mb-1 mt-2">Semester</label>
                                <select value={form.semester_id} onChange={e => setForm({ ...form, semester_id: parseInt(e.target.value) || 0 })}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:border-indigo-500 outline-none mb-3">
                                    <option value={0}>Select semester...</option>
                                    {semesters.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                </select>
                                <p className="text-sm font-medium text-slate-700">Course: {getCourseInfo(editing.course_id).code}</p>
                                <p className="text-xs text-slate-500 mt-1">Instructor: {getTeacherName(editing.teacher_id)}</p>
                            </div>
                        )}
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Room <span className="text-red-500">*</span></label>
                            <input type="text" value={form.room} onChange={e => { setForm({ ...form, room: e.target.value }); clearError('room'); }} placeholder="A"
                                className={inputClass('room', 'w-full px-3 py-2 border rounded-lg text-sm focus:ring-1 outline-none transition-all')} />
                            {errors.room && <p className="text-xs text-red-500 mt-1">{errors.room}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Section</label>
                            <input type="text" value={form.section} onChange={e => setForm({ ...form, section: e.target.value })} placeholder="1"
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Session Type</label>
                            <select value={form.session_type} onChange={e => setForm({ ...form, session_type: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-indigo-500 outline-none">
                                {SESSION_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Day</label>
                            <select value={form.day} onChange={e => setForm({ ...form, day: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-indigo-500 outline-none">
                                {DAYS.map(d => <option key={d}>{d}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Time</label>
                            <input type="time" value={form.schedule} onChange={e => setForm({ ...form, schedule: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Duration (mins)</label>
                            <input type="number" min="30" max="360" step="30" value={form.duration} onChange={e => setForm({ ...form, duration: parseInt(e.target.value) || 120 })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Capacity <span className="text-red-500">*</span></label>
                        <input type="number" min="1" value={form.capacity} onChange={e => { setForm({ ...form, capacity: parseInt(e.target.value) || 0 }); clearError('capacity'); }}
                            className={inputClass('capacity')} />
                        {errors.capacity && <p className="text-xs text-red-500 mt-1">{errors.capacity}</p>}
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                        <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                        <button onClick={handleSave} disabled={saving} className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-medium rounded-lg hover:shadow-lg hover:shadow-indigo-200 transition-all disabled:opacity-50">
                            {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Assignment'}
                        </button>
                    </div>
                </div>
            </Modal>

            <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete}
                title="Remove Assignment?" message={`Are you sure you want to remove this assignment?`} />

            <ConfirmDialog 
                isOpen={conflictOpen} 
                onClose={() => setConflictOpen(false)} 
                onConfirm={executeSave}
                title="Schedule Conflict Warning" 
                message={conflictInfo ? `Dr. ${conflictInfo.teacherName} is already assigned to teach ${conflictInfo.courseCode} on ${conflictInfo.day} at ${conflictInfo.time}. Do you want to proceed with this assignment anyway?` : ''} 
                confirmLabel="Proceed Anyway"
                variant="warning"
            />
        </div>
    );
}
