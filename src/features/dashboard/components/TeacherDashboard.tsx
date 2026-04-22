import { useState, useEffect } from 'react';
import {
    BookOpen,
    Users,
    ClipboardCheck,
    Clock,
    CheckCircle2,
    Calendar,
    TrendingUp,
    FileText,
    Star,
    Activity,
    ChevronRight,
    BarChart3,
    Loader2
} from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts';
import authService from '@/services/authService';
import teacherCourseService from '@/services/teacherCourseService';
import semesterService from '@/services/semesterService';
import type { TeacherCourse, Semester } from '@/types/database';

export function TeacherDashboard() {
    const [userName, setUserName] = useState('Professor');
    const [courses, setCourses] = useState<TeacherCourse[]>([]);
    const [semesters, setSemesters] = useState<Semester[]>([]);
    const [selectedSemester, setSelectedSemester] = useState<number | ''>('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const user = authService.getUser();
        if (user?.name) {
            setUserName(user.name);
        }

        async function fetchData() {
            setLoading(true);
            try {
                const [coursesData, semestersData] = await Promise.all([
                    teacherCourseService.getAll(),
                    semesterService.getAll(),
                ]);
                setCourses(coursesData);
                setSemesters(semestersData);
                
                const active = semestersData.find((s: Semester) => s.is_active);
                if (active) {
                    setSelectedSemester(active.id);
                } else if (semestersData.length > 0) {
                    setSelectedSemester(semestersData[0].id);
                }
            } catch (err) {
                console.error('Failed to load teacher dashboard data:', err);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    // ── Derived Stats ──
    const filteredCourses = selectedSemester
        ? courses.filter(c => c.semester_id === selectedSemester)
        : courses;

    const totalCourses = filteredCourses.length;

    // Count total students across all courses (from studentCourses relation if loaded)
    const totalStudents = filteredCourses.reduce((sum, c: any) => {
        const sc = c.student_courses || c.studentCourses || [];
        return sum + (Array.isArray(sc) ? sc.length : (c.capacity || 0));
    }, 0);

    // Build schedule data from courses
    const scheduleItems = filteredCourses
        .filter((c) => c.day && c.schedule)
        .map((c) => ({
            id: c.id,
            course: `${c.course?.code || 'Course'} - ${c.course?.title || ''}`,
            time: c.schedule || '',
            room: c.section ? `Section ${c.section}` : 'TBD',
            day: c.day || '',
            sessionType: c.session_type,
        }));

    // Build session type distribution for bar chart
    const sessionTypeMap: Record<string, number> = {};
    filteredCourses.forEach((c) => {
        const key = c.session_type ? c.session_type.charAt(0).toUpperCase() + c.session_type.slice(1) : 'Other';
        sessionTypeMap[key] = (sessionTypeMap[key] || 0) + 1;
    });
    const sessionTypeData = Object.entries(sessionTypeMap).map(([grade, count]) => ({ grade, count }));

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <Loader2 size={40} className="animate-spin text-indigo-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
                        Welcome back, {userName.split(' ')[0]} 👋
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">Here's what's happening with your courses.</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <div className="relative">
                        <select
                            value={selectedSemester}
                            onChange={(e) => setSelectedSemester(e.target.value ? Number(e.target.value) : '')}
                            className="pl-3 pr-8 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none appearance-none shadow-sm cursor-pointer"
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
                    <button className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors shadow-sm">
                        <span className="flex items-center gap-2"><FileText size={16} /> Export Grades</span>
                    </button>
                    <button className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200">
                        <span className="flex items-center gap-2"><ClipboardCheck size={16} /> Grade Submissions</span>
                    </button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

                <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-sm border border-slate-200/60 p-6 flex flex-col relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-violet-500"></div>
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-slate-500 text-sm font-medium">My Courses</span>
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                            <BookOpen size={20} />
                        </div>
                    </div>
                    <span className="text-3xl font-bold text-slate-800">{totalCourses}</span>
                    <span className="text-slate-400 text-xs font-medium mt-2">Active this semester</span>
                </div>

                <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-sm border border-slate-200/60 p-6 flex flex-col relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-slate-500 text-sm font-medium">Total Capacity</span>
                        <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                            <Users size={20} />
                        </div>
                    </div>
                    <span className="text-3xl font-bold text-slate-800">
                        {totalStudents > 0 ? totalStudents : filteredCourses.reduce((sum, c) => sum + (c.capacity || 0), 0)}
                    </span>
                    <span className="text-slate-400 text-xs font-medium mt-2">Across all sections</span>
                </div>

                <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-sm border border-slate-200/60 p-6 flex flex-col relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 to-orange-500"></div>
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-slate-500 text-sm font-medium">Scheduled Days</span>
                        <div className="p-2 bg-amber-50 text-amber-600 rounded-lg group-hover:bg-amber-600 group-hover:text-white transition-colors">
                            <Calendar size={20} />
                        </div>
                    </div>
                    <span className="text-3xl font-bold text-slate-800">
                        {new Set(filteredCourses.map(c => c.day).filter(Boolean)).size}
                    </span>
                    <span className="text-slate-400 text-xs font-medium mt-2">Days per week</span>
                </div>

                <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-sm border border-slate-200/60 p-6 flex flex-col relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-violet-500 to-purple-500"></div>
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-slate-500 text-sm font-medium">Avg. Duration</span>
                        <div className="p-2 bg-violet-50 text-violet-600 rounded-lg group-hover:bg-violet-600 group-hover:text-white transition-colors">
                            <Clock size={20} />
                        </div>
                    </div>
                    <span className="text-3xl font-bold text-slate-800">
                        {filteredCourses.length > 0 ? Math.round(filteredCourses.reduce((s, c) => s + (c.duration || 0), 0) / filteredCourses.length) : 0}
                    </span>
                    <span className="text-slate-400 text-xs font-medium mt-2">Minutes per session</span>
                </div>

            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">

                    {/* My Courses Table */}
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        <div className="p-6 pb-4 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-800">My Courses</h3>
                            <a href="/teacher-courses" className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors">
                                View All <ChevronRight size={14} />
                            </a>
                        </div>
                        {filteredCourses.length === 0 ? (
                            <div className="px-6 pb-6 text-sm text-slate-400 text-center">No courses assigned yet.</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-t border-slate-100 bg-slate-50/50">
                                            <th className="text-left text-xs font-medium text-slate-500 px-6 py-3">Course</th>
                                            <th className="text-left text-xs font-medium text-slate-500 px-4 py-3">Schedule</th>
                                            <th className="text-center text-xs font-medium text-slate-500 px-4 py-3">Capacity</th>
                                            <th className="text-center text-xs font-medium text-slate-500 px-4 py-3">Type</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {filteredCourses.map((course) => (
                                            <tr key={course.id} className="border-t border-slate-100 hover:bg-slate-50/50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <p className="text-sm font-semibold text-slate-800">
                                                        {course.course?.code || `Course #${course.course_id}`}
                                                    </p>
                                                    <p className="text-xs text-slate-500 mt-0.5">
                                                        {course.course?.title || ''} {course.section ? `(Sec ${course.section})` : ''}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <p className="text-sm text-slate-700">{course.day || 'TBD'}</p>
                                                    <p className="text-xs text-slate-400 mt-0.5">
                                                        {course.schedule || 'No schedule'} · {course.duration}min
                                                    </p>
                                                </td>
                                                <td className="px-4 py-4 text-center">
                                                    <span className="text-sm font-semibold text-slate-800">{course.capacity}</span>
                                                </td>
                                                <td className="px-4 py-4 text-center">
                                                    <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full 
                                                        ${course.session_type === 'lecture' ? 'bg-indigo-50 text-indigo-700' :
                                                            course.session_type === 'lab' ? 'bg-emerald-50 text-emerald-700' :
                                                                course.session_type === 'tutorial' ? 'bg-amber-50 text-amber-700' :
                                                                    'bg-slate-100 text-slate-600'}`}>
                                                        {course.session_type ? course.session_type.charAt(0).toUpperCase() + course.session_type.slice(1) : '-'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Session Type Chart */}
                    {sessionTypeData.length > 0 && (
                        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                            <h3 className="text-base font-semibold text-slate-800 mb-6">Sessions by Type</h3>
                            <div className="h-56 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={sessionTypeData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }} barSize={32}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis dataKey="grade" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dx={-10} />
                                        <Tooltip
                                            cursor={{ fill: '#f8fafc' }}
                                            contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        />
                                        <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column */}
                <div className="space-y-6">

                    {/* Schedule */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                        <div className="flex items-center gap-2 mb-5">
                            <Calendar size={18} className="text-indigo-600" />
                            <h3 className="text-base font-semibold text-slate-800">My Schedule</h3>
                        </div>
                        {scheduleItems.length === 0 ? (
                            <p className="text-sm text-slate-400 text-center py-4">No scheduled sessions</p>
                        ) : (
                            <div className="space-y-4">
                                {scheduleItems.map((cls) => (
                                    <div key={cls.id} className="flex gap-3 items-start p-3 rounded-xl hover:bg-slate-50 transition-colors">
                                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg shrink-0">
                                            <Clock size={16} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-slate-800 truncate">{cls.course}</p>
                                            <p className="text-xs text-slate-500 mt-0.5">{cls.time} · {cls.room}</p>
                                            <span className="text-[11px] font-medium mt-1 inline-block px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                                                {cls.day}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Course Info Panel */}
                    <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-6 shadow-sm text-white">
                        <div className="flex items-center gap-2 mb-4">
                            <BarChart3 size={20} />
                            <h3 className="font-semibold text-base">Course Summary</h3>
                        </div>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-indigo-100 text-sm">Total Sections</span>
                                <span className="font-bold text-lg">{filteredCourses.length}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-indigo-100 text-sm">Total Capacity</span>
                                <span className="font-bold text-lg">{filteredCourses.reduce((s, c) => s + (c.capacity || 0), 0)}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-indigo-100 text-sm">Unique Courses</span>
                                <span className="font-bold text-lg">
                                    {new Set(filteredCourses.map(c => c.course_id)).size}
                                </span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-indigo-100 text-sm">Semester</span>
                                <span className="font-bold text-sm">
                                    {semesters.find(s => s.id === selectedSemester)?.name || 'All'}
                                </span>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
