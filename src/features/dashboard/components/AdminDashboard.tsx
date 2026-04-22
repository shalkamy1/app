import { useState, useEffect } from 'react';
import {
    Users,
    BookOpen,
    TrendingUp,
    AlertCircle,
    Clock,
    CheckCircle2,
    XCircle,
    GraduationCap,
    Building2,
    BarChart3,
    Activity,
    Loader2
} from 'lucide-react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell
} from 'recharts';
import studentService from '@/services/studentService';
import courseService from '@/services/courseService';
import facultyService from '@/services/facultyService';
import studentAffairsService from '@/services/studentAffairsService';
import semesterService from '@/services/semesterService';
import type { Student, Course, FacultyMember, StudentRequest, Semester } from '@/types/database';

// Colors for pie chart
const DEPARTMENT_COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe', '#ede9fe', '#e0e7ff', '#c7d2fe'];

export function AdminDashboard() {
    const [students, setStudents] = useState<Student[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [faculty, setFaculty] = useState<FacultyMember[]>([]);
    const [requests, setRequests] = useState<StudentRequest[]>([]);
    const [semesters, setSemesters] = useState<Semester[]>([]);
    const [selectedSemester, setSelectedSemester] = useState<number | ''>('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            setLoading(true);
            try {
                const [studentsData, coursesData, facultyData, requestsData, semestersData] = await Promise.all([
                    studentService.getAll(),
                    courseService.getAll(),
                    facultyService.getAll(),
                    studentAffairsService.getRequests(),
                    semesterService.getAll(),
                ]);
                setStudents(studentsData);
                setCourses(coursesData);
                setFaculty(facultyData);
                setRequests(requestsData);
                setSemesters(semestersData);
                
                const active = semestersData.find((s: Semester) => s.is_active);
                if (active) {
                    setSelectedSemester(active.id);
                } else if (semestersData.length > 0) {
                    setSelectedSemester(semestersData[0].id);
                }
            } catch (err) {
                console.error('Failed to load dashboard data:', err);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    // ── Derived Stats ──
    const totalStudents = students.length;
    const totalCourses = courses.length;
    const totalFaculty = faculty.length;

    // Group students by program for pie chart
    const programMap: Record<string, number> = {};
    students.forEach((s) => {
        let key = 'Unknown';
        if (typeof s.program === 'object' && s.program !== null) {
            key = (s.program as any).name || 'Unknown';
        } else if (typeof s.program === 'string') {
            key = s.program || 'Unknown';
        }
        programMap[key] = (programMap[key] || 0) + 1;
    });
    const programData = Object.entries(programMap).map(([name, value], idx) => ({
        name,
        value,
        color: DEPARTMENT_COLORS[idx % DEPARTMENT_COLORS.length],
    }));

    // Group students by level for bar chart
    const levelMap: Record<string, number> = {};
    students.forEach((s) => {
        const key = `Level ${s.level}`;
        levelMap[key] = (levelMap[key] || 0) + 1;
    });
    const levelData = Object.entries(levelMap)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([range, count]) => ({ range, count }));

    // Request stats
    const pendingRequests = requests.filter((r) => r.status === 'pending').length;
    const approvedRequests = requests.filter((r) => r.status === 'approved').length;
    const rejectedRequests = requests.filter((r) => r.status === 'rejected').length;

    // Recent requests as activity feed
    const recentActivity = requests
        .sort((a, b) => new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime())
        .slice(0, 5)
        .map((r) => ({
            id: r.id,
            action: `${r.request_type} Request`,
            target: r.student?.user?.name || `Student #${r.student_id}`,
            time: r.created_at ? new Date(r.created_at).toLocaleDateString() : '',
            type: r.status === 'approved' ? 'success' : r.status === 'rejected' ? 'error' : 'info',
        }));

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <Loader2 size={40} className="animate-spin text-indigo-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">

            {/* Header Area */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">University Overview</h1>
                    <p className="text-slate-500 text-sm mt-1">Live data from the academic platform.</p>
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
                   
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

                <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-sm border top-border-accent border-slate-200/60 p-6 flex flex-col relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-violet-500"></div>
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-slate-500 text-sm font-medium">Total Students</span>
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                            <Users size={20} />
                        </div>
                    </div>
                    <span className="text-3xl font-bold text-slate-800">{totalStudents.toLocaleString()}</span>
                    <span className="text-slate-400 text-xs font-medium mt-2">Enrolled students</span>
                </div>

                <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-sm border border-slate-200/60 p-6 flex flex-col relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-slate-500 text-sm font-medium">Courses</span>
                        <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                            <BookOpen size={20} />
                        </div>
                    </div>
                    <span className="text-3xl font-bold text-slate-800">{totalCourses}</span>
                    <span className="text-slate-400 text-xs font-medium mt-2">In course catalog</span>
                </div>

                <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-sm border border-slate-200/60 p-6 flex flex-col relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-cyan-500"></div>
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-slate-500 text-sm font-medium">Faculty Members</span>
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-600 group-hover:text-white transition-colors">
                            <GraduationCap size={20} />
                        </div>
                    </div>
                    <span className="text-3xl font-bold text-slate-800">{totalFaculty}</span>
                    <span className="text-slate-400 text-xs font-medium mt-2">Active instructors</span>
                </div>

                <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-sm border border-slate-200/60 p-6 flex flex-col relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-violet-500 to-purple-500"></div>
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-slate-500 text-sm font-medium">Pending Requests</span>
                        <div className="p-2 bg-violet-50 text-violet-600 rounded-lg group-hover:bg-violet-600 group-hover:text-white transition-colors">
                            <AlertCircle size={20} />
                        </div>
                    </div>
                    <span className="text-3xl font-bold text-slate-800">{pendingRequests}</span>
                    <span className="text-amber-500 text-xs font-medium mt-2">
                        {approvedRequests} approved · {rejectedRequests} rejected
                    </span>
                </div>

            </div>

            {/* Charts & Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Main Chart Area */}
                <div className="lg:col-span-2 space-y-6">

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                            <h3 className="text-base font-semibold text-slate-800 mb-6">Students by Level</h3>
                            <div className="h-56 w-full">
                                {levelData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={levelData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }} barSize={40}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                            <XAxis dataKey="range" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dx={-10} />
                                            <Tooltip
                                                cursor={{ fill: '#f8fafc' }}
                                                contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                            />
                                            <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="flex items-center justify-center h-full text-slate-400 text-sm">No student data</div>
                                )}
                            </div>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                            <h3 className="text-base font-semibold text-slate-800 mb-6">Students by Program</h3>
                            <div className="h-56 w-full flex items-center">
                                {programData.length > 0 ? (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={programData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={50}
                                                outerRadius={80}
                                                paddingAngle={3}
                                                dataKey="value"
                                            >
                                                {programData.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                ) : (
                                    <div className="flex items-center justify-center w-full text-slate-400 text-sm">No program data</div>
                                )}
                            </div>
                            {/* Legend */}
                            {programData.length > 0 && (
                                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
                                    {programData.map((p) => (
                                        <span key={p.name} className="flex items-center gap-1.5 text-[11px] text-slate-600">
                                            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: p.color }}></span>
                                            {p.name} ({p.value})
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Request status breakdown */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                        <h3 className="text-base font-semibold text-slate-800 mb-6">Request Status Overview</h3>
                        <div className="grid grid-cols-3 gap-4">
                            <div className="text-center p-4 bg-amber-50 rounded-xl">
                                <p className="text-2xl font-bold text-amber-700">{pendingRequests}</p>
                                <p className="text-xs text-amber-600 mt-1 font-medium">Pending</p>
                            </div>
                            <div className="text-center p-4 bg-emerald-50 rounded-xl">
                                <p className="text-2xl font-bold text-emerald-700">{approvedRequests}</p>
                                <p className="text-xs text-emerald-600 mt-1 font-medium">Approved</p>
                            </div>
                            <div className="text-center p-4 bg-rose-50 rounded-xl">
                                <p className="text-2xl font-bold text-rose-700">{rejectedRequests}</p>
                                <p className="text-xs text-rose-600 mt-1 font-medium">Rejected</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar / Feed Area */}
                <div className="space-y-6">

                    {/* Quick Stats */}
                    <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-6 shadow-sm text-white">
                        <div className="flex items-center gap-2 mb-4">
                            <BarChart3 size={20} />
                            <h3 className="font-semibold text-base">Platform Overview</h3>
                        </div>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center">
                                <span className="text-indigo-100 text-sm">Total Requests</span>
                                <span className="font-bold text-lg">{requests.length}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-indigo-100 text-sm">Programs</span>
                                <span className="font-bold text-lg">{Object.keys(programMap).length}</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-indigo-100 text-sm">Student Levels</span>
                                <span className="font-bold text-lg">{Object.keys(levelMap).length}</span>
                            </div>
                            {requests.length > 0 && (
                                <>
                                    <div className="flex justify-between items-center">
                                        <span className="text-indigo-100 text-sm">Approval Rate</span>
                                        <span className="font-bold text-lg">
                                            {requests.length > 0
                                                ? Math.round((approvedRequests / requests.length) * 100)
                                                : 0}%
                                        </span>
                                    </div>
                                    <div className="w-full h-1.5 bg-white/20 rounded-full">
                                        <div
                                            className="h-full bg-white rounded-full"
                                            style={{ width: `${requests.length > 0 ? Math.round((approvedRequests / requests.length) * 100) : 0}%` }}
                                        ></div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Activity Feed */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-2">
                                <Activity size={18} className="text-indigo-600" />
                                <h3 className="text-base font-semibold text-slate-800">Recent Requests</h3>
                            </div>
                        </div>

                        {recentActivity.length === 0 ? (
                            <p className="text-sm text-slate-400 text-center py-4">No recent requests</p>
                        ) : (
                            <div className="space-y-6">
                                {recentActivity.map((activity, idx) => (
                                    <div key={activity.id} className="relative flex gap-4">
                                        {idx !== recentActivity.length - 1 && (
                                            <div className="absolute top-8 left-4 bottom-[-24px] w-px bg-slate-200"></div>
                                        )}
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 
                                            ${activity.type === 'success' ? 'bg-emerald-100 text-emerald-600' :
                                                activity.type === 'error' ? 'bg-red-100 text-red-600' :
                                                    'bg-indigo-100 text-indigo-600'}`}
                                        >
                                            {activity.type === 'success' && <CheckCircle2 size={16} />}
                                            {activity.type === 'error' && <XCircle size={16} />}
                                            {activity.type === 'info' && <Clock size={16} />}
                                        </div>
                                        <div className="pt-1 flex-1">
                                            <p className="text-sm font-medium text-slate-800">{activity.action}</p>
                                            <p className="text-xs text-slate-500 mt-0.5">{activity.target}</p>
                                            <p className="text-[11px] text-slate-400 mt-1 font-medium">{activity.time}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                </div>
            </div>

        </div>
    );
}
