import { useState, useEffect } from 'react';
import {
    Users,
    ClipboardList,
    FileCheck,
    Clock,
    CheckCircle2,
    XCircle,
    AlertCircle,
    TrendingUp,
    TrendingDown,
    Phone,
    Activity,
    ChevronRight,
    BarChart3,
    FileText,
    ArrowUpRight,
    UserPlus,
    Filter,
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
import studentService from '@/services/studentService';
import studentAffairsService from '@/services/studentAffairsService';
import semesterService from '@/services/semesterService';
import type { Student, StudentRequest, Semester } from '@/types/database';

export function StudentAffairsDashboard() {
    const [userName, setUserName] = useState('Staff');
    const [students, setStudents] = useState<Student[]>([]);
    const [requests, setRequests] = useState<StudentRequest[]>([]);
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
                const [studentsData, requestsData, semestersData] = await Promise.all([
                    studentService.getAll(),
                    studentAffairsService.getRequests(),
                    semesterService.getAll(),
                ]);
                setStudents(studentsData);
                setRequests(requestsData);
                setSemesters(semestersData);
                
                const active = semestersData.find((s: Semester) => s.is_active);
                if (active) {
                    setSelectedSemester(active.id);
                } else if (semestersData.length > 0) {
                    setSelectedSemester(semestersData[0].id);
                }
            } catch (err) {
                console.error('Failed to load student affairs dashboard data:', err);
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, []);

    // ── Derived Stats ──
    const filteredRequests = selectedSemester
        ? requests.filter((r: any) => !r.semester_id || r.semester_id === selectedSemester)
        : requests;

    const totalStudents = students.length;
    const pendingRequests = filteredRequests.filter((r) => r.status === 'pending');
    const approvedRequests = filteredRequests.filter((r) => r.status === 'approved');
    const rejectedRequests = filteredRequests.filter((r) => r.status === 'rejected');

    // Requests by type for chart
    const typeMap: Record<string, number> = {};
    filteredRequests.forEach((r) => {
        const key = r.request_type ? r.request_type.charAt(0).toUpperCase() + r.request_type.slice(1) : 'Other';
        typeMap[key] = (typeMap[key] || 0) + 1;
    });
    const requestsByType = Object.entries(typeMap).map(([type, count]) => ({ type, count }));

    // Recent requests sorted by date
    const recentRequests = [...filteredRequests]
        .sort((a, b) => new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime())
        .slice(0, 5);

    // Recent actions (from all requests)
    const recentActions = recentRequests.map((r) => ({
        id: r.id,
        action: `${r.request_type} Request – ${r.status}`,
        target: r.student?.user?.name || `Student #${r.student_id}`,
        time: r.created_at ? new Date(r.created_at).toLocaleDateString() : '',
        type: r.status === 'approved' ? 'success' as const : r.status === 'rejected' ? 'error' as const : 'info' as const,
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

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
                        Student Affairs Dashboard
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">Welcome back, {userName.split(' ')[0]}. Manage registrations, requests, and student records.</p>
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
                        <span className="flex items-center gap-2"><FileText size={16} /> Export Report</span>
                    </button>
                    <button className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200">
                        <span className="flex items-center gap-2"><Filter size={16} /> Process Requests</span>
                    </button>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

                <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-sm border border-slate-200/60 p-6 flex flex-col relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 to-orange-500"></div>
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-slate-500 text-sm font-medium">Pending Requests</span>
                        <div className="p-2 bg-amber-50 text-amber-600 rounded-lg group-hover:bg-amber-600 group-hover:text-white transition-colors">
                            <ClipboardList size={20} />
                        </div>
                    </div>
                    <span className="text-3xl font-bold text-slate-800">{pendingRequests.length}</span>
                    <span className="text-amber-500 text-xs font-medium mt-2">Awaiting review</span>
                </div>

                <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-sm border border-slate-200/60 p-6 flex flex-col relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-500"></div>
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-slate-500 text-sm font-medium">Approved</span>
                        <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                            <FileCheck size={20} />
                        </div>
                    </div>
                    <span className="text-3xl font-bold text-slate-800">{approvedRequests.length}</span>
                    <span className="text-emerald-500 text-xs font-medium mt-2 flex items-center gap-1">
                        {filteredRequests.length > 0 ? (
                            <><TrendingUp size={12} /> {Math.round((approvedRequests.length / filteredRequests.length) * 100)}% approval rate</>
                        ) : 'No requests yet'}
                    </span>
                </div>

                <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-sm border border-slate-200/60 p-6 flex flex-col relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-violet-500"></div>
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-slate-500 text-sm font-medium">Active Students</span>
                        <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                            <Users size={20} />
                        </div>
                    </div>
                    <span className="text-3xl font-bold text-slate-800">{totalStudents.toLocaleString()}</span>
                    <span className="text-slate-400 text-xs font-medium mt-2">Enrolled students</span>
                </div>

                <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-sm border border-slate-200/60 p-6 flex flex-col relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-rose-500 to-pink-500"></div>
                    <div className="flex justify-between items-start mb-4">
                        <span className="text-slate-500 text-sm font-medium">Rejected</span>
                        <div className="p-2 bg-rose-50 text-rose-600 rounded-lg group-hover:bg-rose-600 group-hover:text-white transition-colors">
                            <AlertCircle size={20} />
                        </div>
                    </div>
                    <span className="text-3xl font-bold text-slate-800">{rejectedRequests.length}</span>
                    <span className="text-rose-500 text-xs font-medium mt-2">Rejected requests</span>
                </div>

            </div>

            {/* Main content area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left Column */}
                <div className="lg:col-span-2 space-y-6">

                    {/* Request Status Breakdown */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                        <h3 className="text-base font-semibold text-slate-800 mb-6">Request Status Overview</h3>
                        <div className="grid grid-cols-3 gap-4">
                            <div className="text-center p-4 bg-amber-50 rounded-xl">
                                <p className="text-2xl font-bold text-amber-700">{pendingRequests.length}</p>
                                <p className="text-xs text-amber-600 mt-1 font-medium">Pending</p>
                            </div>
                            <div className="text-center p-4 bg-emerald-50 rounded-xl">
                                <p className="text-2xl font-bold text-emerald-700">{approvedRequests.length}</p>
                                <p className="text-xs text-emerald-600 mt-1 font-medium">Approved</p>
                            </div>
                            <div className="text-center p-4 bg-rose-50 rounded-xl">
                                <p className="text-2xl font-bold text-rose-700">{rejectedRequests.length}</p>
                                <p className="text-xs text-rose-600 mt-1 font-medium">Rejected</p>
                            </div>
                        </div>
                    </div>

                    {/* Pending Requests Table */}
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        <div className="p-6 pb-4 flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-800">Recent Requests</h3>
                            <a href="/student-requests" className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors">
                                View All <ChevronRight size={14} />
                            </a>
                        </div>
                        {recentRequests.length === 0 ? (
                            <div className="px-6 pb-6 text-sm text-slate-400 text-center">No requests found.</div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-t border-slate-100 bg-slate-50/50">
                                            <th className="text-left text-xs font-medium text-slate-500 px-6 py-3">Student</th>
                                            <th className="text-left text-xs font-medium text-slate-500 px-4 py-3">Type</th>
                                            <th className="text-center text-xs font-medium text-slate-500 px-4 py-3">Status</th>
                                            <th className="text-right text-xs font-medium text-slate-500 px-6 py-3">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentRequests.map((req) => (
                                            <tr key={req.id} className="border-t border-slate-100 hover:bg-slate-50/50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white text-xs font-bold">
                                                            {(req.student?.user?.name || 'S')
                                                                .split(' ')
                                                                .map((n: string) => n[0])
                                                                .join('')
                                                                .slice(0, 2)}
                                                        </div>
                                                        <span className="text-sm font-medium text-slate-800">
                                                            {req.student?.user?.name || `Student #${req.student_id}`}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <span className="text-sm text-slate-700">
                                                        {req.request_type ? req.request_type.charAt(0).toUpperCase() + req.request_type.slice(1) : '-'}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-4 text-center">
                                                    <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                                                        req.status === 'pending' ? 'bg-amber-50 text-amber-700' :
                                                        req.status === 'approved' ? 'bg-emerald-50 text-emerald-700' :
                                                        req.status === 'rejected' ? 'bg-rose-50 text-rose-700' :
                                                        'bg-slate-100 text-slate-600'
                                                    }`}>
                                                        {req.status ? req.status.charAt(0).toUpperCase() + req.status.slice(1) : '-'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <span className="text-xs text-slate-400">
                                                        {req.created_at ? new Date(req.created_at).toLocaleDateString() : '-'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column */}
                <div className="space-y-6">

                    {/* Requests by Type */}
                    {requestsByType.length > 0 && (
                        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                            <h3 className="text-base font-semibold text-slate-800 mb-5">Requests by Type</h3>
                            <div className="h-52 w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={requestsByType} layout="vertical" margin={{ top: 0, right: 20, bottom: 0, left: 0 }} barSize={14}>
                                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                                        <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} />
                                        <YAxis type="category" dataKey="type" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11 }} width={80} />
                                        <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0' }} />
                                        <Bar dataKey="count" fill="#6366f1" radius={[0, 6, 6, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}

                    {/* Quick Links */}
                    <div className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-6 shadow-sm text-white">
                        <div className="flex items-center gap-2 mb-4">
                            <BarChart3 size={20} />
                            <h3 className="font-semibold text-base">Quick Actions</h3>
                        </div>
                        <div className="space-y-3">
                            {[
                                { icon: UserPlus, label: 'Manage Students', href: '/students' },
                                { icon: ClipboardList, label: 'Registration Hub', href: '/registration' },
                                { icon: Phone, label: 'Student Phones', href: '/student-phones' },
                                { icon: FileCheck, label: 'Student Requests', href: '/student-requests' },
                            ].map((link) => (
                                <a
                                    key={link.label}
                                    href={link.href}
                                    className="flex items-center justify-between p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
                                >
                                    <div className="flex items-center gap-3">
                                        <link.icon size={16} />
                                        <span className="text-sm font-medium">{link.label}</span>
                                    </div>
                                    <ArrowUpRight size={14} className="text-white/70" />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Activity Feed */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-5">
                            <div className="flex items-center gap-2">
                                <Activity size={18} className="text-indigo-600" />
                                <h3 className="text-base font-semibold text-slate-800">Recent Activity</h3>
                            </div>
                        </div>
                        {recentActions.length === 0 ? (
                            <p className="text-sm text-slate-400 text-center py-4">No recent activity</p>
                        ) : (
                            <div className="space-y-5">
                                {recentActions.map((action, idx) => (
                                    <div key={action.id} className="relative flex gap-3">
                                        {idx !== recentActions.length - 1 && (
                                            <div className="absolute top-8 left-4 bottom-[-20px] w-px bg-slate-200"></div>
                                        )}
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 z-10 ${
                                            action.type === 'success' ? 'bg-emerald-100 text-emerald-600' :
                                            action.type === 'error' ? 'bg-red-100 text-red-600' :
                                            'bg-indigo-100 text-indigo-600'
                                        }`}>
                                            {action.type === 'success' && <CheckCircle2 size={16} />}
                                            {action.type === 'error' && <XCircle size={16} />}
                                            {action.type === 'info' && <Clock size={16} />}
                                        </div>
                                        <div className="pt-1 flex-1">
                                            <p className="text-sm font-medium text-slate-800">{action.action}</p>
                                            <p className="text-xs text-slate-500 mt-0.5">{action.target}</p>
                                            <p className="text-[11px] text-slate-400 mt-1 font-medium">{action.time}</p>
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
