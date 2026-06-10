import { useState, useEffect } from 'react';
import { Search, Eye, Filter, Download, Loader2, AlertCircle, Calculator } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import courseService from '@/services/courseService';
import studentService from '@/services/studentService';
import teacherCourseService from '@/services/teacherCourseService';
import userService from '@/services/userService';
import semesterService from '@/services/semesterService';
import type { StudentCourse, Student, TeacherCourse, Course, User, Semester } from '@/types/database';
import { DataPagination } from '@/components/ui/DataPagination';

export function GradesManagement() {
    const [enrollments, setEnrollments] = useState<StudentCourse[]>([]);
    const [students, setStudents] = useState<Student[]>([]);
    const [teacherCourses, setTeacherCourses] = useState<TeacherCourse[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [semesters, setSemesters] = useState<Semester[]>([]);
    const [selectedSemester, setSelectedSemester] = useState<number | ''>('');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const [viewOpen, setViewOpen] = useState(false);
    const [viewing, setViewing] = useState<StudentCourse | null>(null);

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const fetchData = async () => {
        try {
            setLoading(true);
            setError('');
            const [scData, stuData, tcData, crsData, usrData, semData] = await Promise.all([
                courseService.getStudentCourses(),
                studentService.getAll(),
                teacherCourseService.getAll(),
                courseService.getAll(),
                userService.getAll(),
                semesterService.getAll()
            ]);
            setEnrollments(scData);
            setStudents(stuData);
            setTeacherCourses(tcData);
            setCourses(crsData);
            setUsers(usrData);
            setSemesters(semData);
            
            const active = semData.find((s: Semester) => s.is_active);
            if (active) {
                setSelectedSemester(active.id);
            } else if (semData.length > 0) {
                setSelectedSemester(semData[0].id);
            }
        } catch (err: unknown) {
            const axiosError = err as { response?: { data?: { message?: string } } };
            setError(axiosError.response?.data?.message || 'Failed to fetch grade records.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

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

    const getCourseInfo = (tcId: number) => {
        const tc = teacherCourses.find(t => t.id === tcId);
        if (!tc) return { code: 'N/A', title: 'Unknown', room: '' };
        const crs = courses.find(c => c.id === tc.course_id);
        return {
            code: crs?.code || `TC#${tcId}`,
            title: crs?.title || 'Unknown Course',
            room: tc.room || ''
        };
    };

    const filtered = enrollments.filter(e => {
        const sName = getStudentName(e.student_id).toLowerCase();
        const sCode = getStudentCode(e.student_id)?.toString().toLowerCase() || '';
        const tc = teacherCourses.find(t => t.id === e.teacher_course_id);
        const cInfo = getCourseInfo(e.teacher_course_id);
        const term = searchTerm.toLowerCase();
        
        const matchSearch = sName.includes(term) || sCode.includes(term) || cInfo.code.toLowerCase().includes(term) || (e.letter_grade || '').toLowerCase().includes(term);
        const matchSemester = selectedSemester === '' || (tc && tc.semester_id === selectedSemester);
        
        return matchSearch && matchSemester;
    });

    const openView = (e: StudentCourse) => { setViewing(e); setViewOpen(true); };

    const getGradeColor = (letter: string) => {
        if (!letter) return 'bg-slate-100 text-slate-700';
        if (letter.startsWith('A')) return 'bg-emerald-100 text-emerald-700';
        if (letter.startsWith('B')) return 'bg-blue-100 text-blue-700';
        if (letter.startsWith('C')) return 'bg-amber-100 text-amber-700';
        return 'bg-red-100 text-red-700';
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                <span className="ml-3 text-slate-500">Loading grades and enrollments...</span>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Final Grades Overview</h1>
                    <p className="text-slate-500 text-sm mt-1">View overall student course performance and finalized grades.</p>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 flex items-center gap-2">
                    <AlertCircle size={16} /> {error}
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col sm:flex-row gap-4 justify-between items-center">
                <div className="relative w-full sm:max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="text" placeholder="Search by student, course, grade..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none" />
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto overflow-x-auto">
                    <div className="relative min-w-[160px]">
                        <select
                            value={selectedSemester}
                            onChange={(e) => setSelectedSemester(e.target.value ? Number(e.target.value) : '')}
                            className="w-full pl-3 pr-8 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none appearance-none cursor-pointer"
                        >
                            <option value="">All Semesters</option>
                            {semesters.map((s) => (
                                <option key={s.id} value={s.id}>{s.name} {s.is_active ? '(Active)' : ''}</option>
                            ))}
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-slate-500">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                        </div>
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 shadow-sm whitespace-nowrap"><Filter size={16} /> Filters</button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 shadow-sm whitespace-nowrap"><Download size={16} /> Export</button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/50 text-slate-500 font-medium border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4">Student</th>
                                <th className="px-6 py-4">Course</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Total Score</th>
                                <th className="px-6 py-4">Letter Grade</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((e) => {
                                const cInfo = getCourseInfo(e.teacher_course_id);
                                return (
                                    <tr key={e.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="text-slate-800 font-medium">{getStudentName(e.student_id)}</div>
                                            <div className="text-slate-400 text-xs mt-0.5">Code: {getStudentCode(e.student_id)}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-xs font-mono">{cInfo.code}</span>
                                            <span className="text-slate-400 text-xs ml-1">Room {cInfo.room || '-'}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${e.status === 'enrolled' ? 'bg-blue-50 text-blue-600' : e.status === 'completed' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                                                {e.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 font-bold text-slate-800">
                                            {e.total_score !== undefined && e.total_score !== null ? Number(e.total_score).toFixed(1) : '—'}
                                        </td>
                                        <td className="px-6 py-4">
                                            {e.letter_grade ? (
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${getGradeColor(e.letter_grade)}`}>
                                                    {e.letter_grade}
                                                </span>
                                            ) : (
                                                <span className="text-slate-400 text-xs font-medium italic">Pending</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button onClick={() => openView(e)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors" title="View Details">
                                                <Eye size={16} />
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                            {filtered.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                                        <Calculator className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                                        <p>No enrollment records found.</p>
                                    </td>
                                </tr>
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

            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Enrollment Details">
                {viewing && (() => {
                    const cInfo = getCourseInfo(viewing.teacher_course_id);
                    return (
                        <div className="space-y-3">
                            {Object.entries({
                                'Student': getStudentName(viewing.student_id),
                                'Student Code': getStudentCode(viewing.student_id),
                                'Course': `${cInfo.code} - ${cInfo.title}`,
                                'Room': cInfo.room || 'N/A',
                                'Status': viewing.status,
                                'Total Score': viewing.total_score !== undefined && viewing.total_score !== null ? `${viewing.total_score}/100` : 'Pending',
                                'Letter Grade': viewing.letter_grade || 'Pending',
                                'Grade Points': viewing.grade_points || 'N/A',
                                'Registered At': new Date(viewing.registered_at).toLocaleDateString()
                            }).map(([k, v]) => (
                                <div key={k} className="flex justify-between py-2 border-b border-slate-100 last:border-0">
                                    <span className="text-sm text-slate-500">{k}</span>
                                    <span className="text-sm font-medium text-slate-800">{v}</span>
                                </div>
                            ))}
                        </div>
                    );
                })()}
            </Modal>
        </div>
    );
}
