import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, Building2, MapPin, Calendar, Clock, Users, Shield, Star, Edit2, Trash2, Plus, FileText, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
export interface StudentAffairsStaff {
    id: number;
    user_id: number;
    name: string;
    email: string;
    phone: string;
    department: string;
    role: string;
    status: string;
    joined_date: string;
    office: string;
    cases_handled: number;
    pending_requests: number;
}

const STAFF_DATA: StudentAffairsStaff[] = [
    { id: 1, user_id: 201, name: 'Nadia El-Sayed', email: 'nadia.elsayed@edu.com', phone: '+20 (100) 111-2233', department: 'Student Services', role: 'Director', status: 'Active', joined_date: '2017-09-01', office: 'SA-101', cases_handled: 245, pending_requests: 8 },
    { id: 2, user_id: 202, name: 'Hany Mostafa', email: 'hany.mostafa@edu.com', phone: '+20 (112) 222-3344', department: 'Counseling', role: 'Senior Counselor', status: 'Active', joined_date: '2019-02-15', office: 'SA-205', cases_handled: 189, pending_requests: 12 },
    { id: 3, user_id: 203, name: 'Sara Abdel-Rahman', email: 'sara.abdelrahman@edu.com', phone: '+20 (100) 333-4455', department: 'Financial Aid', role: 'Financial Aid Officer', status: 'Active', joined_date: '2020-09-01', office: 'SA-110', cases_handled: 312, pending_requests: 15 },
    { id: 4, user_id: 204, name: 'Kareem Hassan', email: 'kareem.hassan@edu.com', phone: '+20 (128) 444-5566', department: 'Housing', role: 'Housing Coordinator', status: 'On Leave', joined_date: '2018-01-10', office: 'SA-302', cases_handled: 156, pending_requests: 3 },
    { id: 5, user_id: 205, name: 'Dalia Fahmy', email: 'dalia.fahmy@edu.com', phone: '+20 (155) 555-6677', department: 'Student Services', role: 'Academic Advisor', status: 'Active', joined_date: '2021-09-01', office: 'SA-108', cases_handled: 98, pending_requests: 6 },
    { id: 6, user_id: 206, name: 'Tarek Ibrahim', email: 'tarek.ibrahim@edu.com', phone: '+20 (100) 666-7788', department: 'Disciplinary Affairs', role: 'Case Manager', status: 'Active', joined_date: '2019-08-20', office: 'SA-215', cases_handled: 167, pending_requests: 4 },
    { id: 7, user_id: 207, name: 'Mariam Soliman', email: 'mariam.soliman@edu.com', phone: '+20 (122) 777-8899', department: 'Counseling', role: 'Counselor', status: 'Active', joined_date: '2022-02-01', office: 'SA-207', cases_handled: 72, pending_requests: 9 },
    { id: 8, user_id: 208, name: 'Youssef Ali', email: 'youssef.ali@edu.com', phone: '+20 (111) 888-9900', department: 'Student Activities', role: 'Activities Coordinator', status: 'Active', joined_date: '2020-01-15', office: 'SA-401', cases_handled: 134, pending_requests: 7 },
];

interface StudentRequest {
    id: number;
    student_name: string;
    student_id: string;
    request_type: string;
    details: string;
    status: 'pending' | 'in_progress' | 'approved' | 'rejected';
    submitted_at: string;
    comment: string;
}

const REQUEST_TYPES = ['Course Override', 'Grade Appeal', 'Leave of Absence', 'Financial Aid', 'Housing', 'Transcript Request', 'Certificate', 'Other'];

const MOCK_REQUESTS: Record<number, StudentRequest[]> = {
    1: [
        { id: 1, student_name: 'Ahmed Mohamed', student_id: 'STU-2024-001', request_type: 'Grade Appeal', details: 'Requesting review of CS301 final exam grade.', status: 'in_progress', submitted_at: '2025-09-15', comment: 'Under review by academic committee.' },
        { id: 2, student_name: 'Fatima Ali', student_id: 'STU-2024-015', request_type: 'Leave of Absence', details: 'Medical leave for Fall 2025 semester.', status: 'approved', submitted_at: '2025-08-20', comment: 'Approved with medical documentation.' },
        { id: 3, student_name: 'Omar Khaled', student_id: 'STU-2024-042', request_type: 'Course Override', details: 'Request to exceed max credit hours for graduation.', status: 'pending', submitted_at: '2025-09-25', comment: '' },
        { id: 4, student_name: 'Mona Ibrahim', student_id: 'STU-2023-108', request_type: 'Transcript Request', details: 'Official transcript for graduate school application.', status: 'approved', submitted_at: '2025-09-10', comment: 'Ready for pickup.' },
        { id: 5, student_name: 'Hassan Youssef', student_id: 'STU-2024-067', request_type: 'Financial Aid', details: 'Application for emergency financial assistance.', status: 'in_progress', submitted_at: '2025-09-22', comment: 'Awaiting documentation.' },
    ],
    2: [
        { id: 6, student_name: 'Layla Hassan', student_id: 'STU-2024-033', request_type: 'Leave of Absence', details: 'Personal reasons for Spring 2026 semester.', status: 'pending', submitted_at: '2025-09-28', comment: '' },
        { id: 7, student_name: 'Yasser Nabil', student_id: 'STU-2023-055', request_type: 'Grade Appeal', details: 'Disputing MA201 midterm score.', status: 'rejected', submitted_at: '2025-09-05', comment: 'Grade verified by instructor.' },
    ],
    6: [
        { id: 8, student_name: 'Tamer Saad', student_id: 'STU-2024-071', request_type: 'Other', details: 'Disciplinary hearing appeal.', status: 'in_progress', submitted_at: '2025-09-18', comment: 'Scheduled for review.' },
    ],
};

function getRequests(staffId: number): StudentRequest[] {
    if (MOCK_REQUESTS[staffId]) return MOCK_REQUESTS[staffId];
    return [
        { id: 100 + staffId, student_name: 'Sample Student', student_id: `STU-2024-0${staffId}0`, request_type: 'Other', details: 'General request.', status: 'pending', submitted_at: '2025-09-01', comment: '' },
    ];
}

export function StudentAffairsDetail() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const staff = STAFF_DATA.find(s => s.id === Number(id));

    const [requests, setRequests] = useState<StudentRequest[]>(() => getRequests(Number(id)));
    const [modalOpen, setModalOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [editing, setEditing] = useState<StudentRequest | null>(null);
    const [deleting, setDeleting] = useState<StudentRequest | null>(null);
    const [form, setForm] = useState<StudentRequest>({ id: 0, student_name: '', student_id: '', request_type: 'Other', details: '', status: 'pending', submitted_at: new Date().toISOString().split('T')[0], comment: '' });
    const [activeTab, setActiveTab] = useState<'requests' | 'activity'>('requests');

    if (!staff) {
        return (
            <div className="flex flex-col items-center justify-center h-96 space-y-4">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                    <Users size={36} className="text-slate-400" />
                </div>
                <p className="text-lg font-semibold text-slate-600">Staff member not found</p>
                <button onClick={() => navigate('/student-affairs')} className="px-5 py-2.5 bg-gradient-to-r from-teal-600 to-emerald-600 text-white text-sm font-medium rounded-xl hover:shadow-lg hover:shadow-teal-200 transition-all">
                    ← Back to Student Affairs
                </button>
            </div>
        );
    }

    const initials = staff.name.split(' ').filter((_, i, a) => i === 0 || i === a.length - 1).map(n => n[0]).join('');
    const yearsActive = new Date().getFullYear() - new Date(staff.joined_date).getFullYear();
    const approvedCount = requests.filter(r => r.status === 'approved').length;
    const pendingCount = requests.filter(r => r.status === 'pending').length;
    const inProgressCount = requests.filter(r => r.status === 'in_progress').length;

    const openAdd = () => { setEditing(null); setForm({ id: Math.max(0, ...requests.map(r => r.id)) + 1, student_name: '', student_id: '', request_type: 'Other', details: '', status: 'pending', submitted_at: new Date().toISOString().split('T')[0], comment: '' }); setModalOpen(true); };
    const openEdit = (r: StudentRequest) => { setEditing(r); setForm({ ...r }); setModalOpen(true); };
    const openDelete = (r: StudentRequest) => { setDeleting(r); setDeleteOpen(true); };
    const handleSave = () => { if (editing) { setRequests(p => p.map(r => r.id === editing.id ? form : r)); } else { setRequests(p => [...p, form]); } setModalOpen(false); };
    const handleDeleteReq = () => { if (deleting) setRequests(p => p.filter(r => r.id !== deleting.id)); setDeleteOpen(false); };

    const statusConfig: Record<string, { bg: string; text: string; dot: string; icon: any }> = {
        pending: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500', icon: Clock },
        in_progress: { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500', icon: AlertCircle },
        approved: { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500', icon: CheckCircle2 },
        rejected: { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500', icon: AlertCircle },
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            {/* Back Button */}
            <button onClick={() => navigate('/student-affairs')}
                className="group flex items-center gap-2 text-sm text-slate-400 hover:text-teal-600 transition-all font-medium">
                <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                Back to Student Affairs
            </button>

            {/* Hero Profile Card */}
            <div className="relative rounded-2xl overflow-hidden shadow-lg shadow-teal-100/50">
                {/* Gradient Banner */}
                <div className="h-52 bg-gradient-to-br from-teal-600 via-emerald-600 to-green-700 relative overflow-hidden">
                    <div className="absolute inset-0 opacity-30">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl" />
                        <div className="absolute bottom-0 left-0 w-72 h-72 bg-teal-400/20 rounded-full translate-y-1/2 -translate-x-1/4 blur-2xl" />
                    </div>
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMS41IiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDgpIi8+PC9zdmc+')] opacity-50" />
                    <div className="absolute top-5 right-6 flex gap-3">
                        <div className="bg-white/10 backdrop-blur-md rounded-xl px-4 py-2 border border-white/10">
                            <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider">Experience</p>
                            <p className="text-white text-lg font-bold">{yearsActive} yrs</p>
                        </div>
                        <div className="bg-white/10 backdrop-blur-md rounded-xl px-4 py-2 border border-white/10">
                            <p className="text-white/60 text-[10px] font-bold uppercase tracking-wider">Rating</p>
                            <div className="flex items-center gap-1">
                                <Star size={14} className="text-amber-400 fill-amber-400" />
                                <p className="text-white text-lg font-bold">4.9</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Profile Content */}
                <div className="bg-white px-8 pb-8">
                    <div className="flex flex-col sm:flex-row gap-6 -mt-14 relative z-10">
                        {/* Avatar */}
                        <div className="relative group">
                            <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-teal-500 via-emerald-500 to-green-600 flex items-center justify-center text-white text-3xl font-bold shadow-xl shadow-teal-300/40 ring-4 ring-white transition-transform group-hover:scale-105">
                                {initials}
                            </div>
                            <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-[3px] border-white shadow-sm ${staff.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                        </div>

                        {/* Info */}
                        <div className="flex-1 pt-4 sm:pt-16">
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                                <div>
                                    <div className="flex items-center gap-3 flex-wrap">
                                        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">{staff.name}</h1>
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ring-1 ring-inset ${staff.status === 'Active' ? 'bg-emerald-500/10 text-emerald-600 ring-emerald-500/20' : 'bg-amber-500/10 text-amber-600 ring-amber-500/20'}`}>
                                            <span className={`w-1.5 h-1.5 rounded-full ${staff.status === 'Active' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                                            {staff.status}
                                        </span>
                                    </div>
                                    <p className="text-slate-500 mt-1.5 font-medium">{staff.role} · <span className="text-teal-600">{staff.department}</span></p>
                                </div>
                                <button onClick={() => navigate('/student-affairs')}
                                    className="flex items-center gap-1.5 text-xs font-semibold text-teal-600 hover:text-teal-800 bg-teal-50 hover:bg-teal-100 px-4 py-2 rounded-lg transition-colors">
                                    <Edit2 size={13} /> Edit Profile
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Contact Info Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-7">
                        {[
                            { icon: Mail, label: 'Email', value: staff.email, color: 'text-teal-500', bgColor: 'bg-teal-50' },
                            { icon: Phone, label: 'Phone', value: staff.phone, color: 'text-emerald-500', bgColor: 'bg-emerald-50' },
                            { icon: Building2, label: 'Department', value: staff.department, color: 'text-blue-500', bgColor: 'bg-blue-50' },
                            { icon: Shield, label: 'Role', value: staff.role, color: 'text-violet-500', bgColor: 'bg-violet-50' },
                            { icon: MapPin, label: 'Office', value: staff.office, color: 'text-amber-500', bgColor: 'bg-amber-50' },
                            { icon: Calendar, label: 'Joined', value: new Date(staff.joined_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }), color: 'text-rose-500', bgColor: 'bg-rose-50' },
                        ].map(item => (
                            <div key={item.label} className="group flex items-start gap-3 p-3.5 rounded-xl bg-slate-50/80 border border-slate-100 hover:border-slate-200 hover:shadow-sm transition-all cursor-default">
                                <div className={`w-8 h-8 rounded-lg ${item.bgColor} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                                    <item.icon size={15} className={item.color} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">{item.label}</p>
                                    <p className="text-sm font-semibold text-slate-700 mt-0.5 truncate">{item.value}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                    { label: 'Total Requests', value: requests.length, icon: FileText, gradient: 'from-teal-500 to-emerald-600', shadow: 'shadow-teal-200/50', ring: 'ring-teal-100' },
                    { label: 'Approved', value: approvedCount, icon: CheckCircle2, gradient: 'from-emerald-500 to-green-600', shadow: 'shadow-emerald-200/50', ring: 'ring-emerald-100' },
                    { label: 'In Progress', value: inProgressCount, icon: Clock, gradient: 'from-blue-500 to-indigo-600', shadow: 'shadow-blue-200/50', ring: 'ring-blue-100' },
                    { label: 'Pending', value: pendingCount, icon: AlertCircle, gradient: 'from-amber-500 to-orange-600', shadow: 'shadow-amber-200/50', ring: 'ring-amber-100' },
                ].map(stat => (
                    <div key={stat.label} className={`bg-white rounded-2xl shadow-sm border border-slate-100 ring-1 ${stat.ring} p-5 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300`}>
                        <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center shadow-lg ${stat.shadow}`}>
                                <stat.icon size={22} className="text-white" />
                            </div>
                            <div>
                                <p className="text-3xl font-extrabold text-slate-800 tracking-tight">{stat.value}</p>
                                <p className="text-xs text-slate-500 font-semibold mt-0.5">{stat.label}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Requests Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-6">
                        <div>
                            <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">Assigned Requests</h2>
                            <p className="text-xs text-slate-400 mt-0.5 font-medium">Student requests handled by this staff member</p>
                        </div>
                        <div className="flex bg-slate-100 rounded-lg p-0.5">
                            <button onClick={() => setActiveTab('requests')}
                                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${activeTab === 'requests' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                                Requests
                            </button>
                            <button onClick={() => setActiveTab('activity')}
                                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${activeTab === 'activity' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                                Activity Log
                            </button>
                        </div>
                    </div>
                    <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-teal-600 to-emerald-600 text-white text-xs font-semibold rounded-xl hover:shadow-lg hover:shadow-teal-200 transition-all hover:-translate-y-0.5">
                        <Plus size={14} /> Add Request
                    </button>
                </div>

                {activeTab === 'requests' && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-slate-600">
                            <thead>
                                <tr className="bg-gradient-to-r from-slate-50 to-slate-50/50 border-b border-slate-100">
                                    <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-wider">Student</th>
                                    <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-wider">Type</th>
                                    <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-wider">Details</th>
                                    <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-wider">Submitted</th>
                                    <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {requests.map(req => {
                                    const sc = statusConfig[req.status] || statusConfig.pending;
                                    return (
                                        <tr key={req.id} className="group hover:bg-teal-50/30 transition-colors">
                                            <td className="px-6 py-4">
                                                <p className="font-bold text-slate-800">{req.student_name}</p>
                                                <p className="text-xs text-slate-400 font-medium">{req.student_id}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                                                    <FileText size={11} /> {req.request_type}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 max-w-xs">
                                                <p className="text-sm text-slate-600 truncate">{req.details}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold capitalize ${sc.bg} ${sc.text}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                                                    {req.status.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-500 font-medium">{new Date(req.submitted_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={() => openEdit(req)} className="p-2 text-slate-400 hover:text-teal-600 hover:bg-teal-50 rounded-lg transition-colors" title="Edit"><Edit2 size={15} /></button>
                                                    <button onClick={() => openDelete(req)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete"><Trash2 size={15} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {requests.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-16 text-center">
                                            <FileText size={32} className="mx-auto text-slate-300 mb-3" />
                                            <p className="text-slate-400 font-medium">No requests assigned</p>
                                            <button onClick={openAdd} className="mt-3 text-sm text-teal-600 font-semibold hover:text-teal-800">+ Add first request</button>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'activity' && (
                    <div className="p-6 space-y-4">
                        {[
                            { action: 'Approved leave of absence', student: 'Fatima Ali', time: '2 hours ago', type: 'approved' },
                            { action: 'Updated request status to in progress', student: 'Ahmed Mohamed', time: '5 hours ago', type: 'in_progress' },
                            { action: 'Added comment on financial aid request', student: 'Hassan Youssef', time: '1 day ago', type: 'in_progress' },
                            { action: 'Received new course override request', student: 'Omar Khaled', time: '2 days ago', type: 'pending' },
                            { action: 'Processed transcript request', student: 'Mona Ibrahim', time: '3 days ago', type: 'approved' },
                        ].map((activity, idx) => {
                            const sc = statusConfig[activity.type] || statusConfig.pending;
                            return (
                                <div key={idx} className="flex items-start gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors">
                                    <div className={`w-10 h-10 rounded-xl ${sc.bg} flex items-center justify-center shrink-0`}>
                                        <sc.icon size={18} className={sc.text} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-semibold text-slate-800">{activity.action}</p>
                                        <p className="text-xs text-slate-500 mt-0.5">Student: <span className="font-semibold text-slate-600">{activity.student}</span></p>
                                    </div>
                                    <span className="text-xs text-slate-400 font-medium shrink-0">{activity.time}</span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Request Modal */}
            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Request' : 'Add Request'}>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Student Name</label>
                            <input type="text" value={form.student_name} onChange={e => setForm({ ...form, student_name: e.target.value })} placeholder="Full name"
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-teal-500 outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Student ID</label>
                            <input type="text" value={form.student_id} onChange={e => setForm({ ...form, student_id: e.target.value })} placeholder="STU-2024-XXX"
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-teal-500 outline-none" />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Request Type</label>
                            <select value={form.request_type} onChange={e => setForm({ ...form, request_type: e.target.value })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-teal-500 outline-none">
                                {REQUEST_TYPES.map(t => <option key={t}>{t}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
                            <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value as StudentRequest['status'] })}
                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-teal-500 outline-none">
                                <option value="pending">Pending</option>
                                <option value="in_progress">In Progress</option>
                                <option value="approved">Approved</option>
                                <option value="rejected">Rejected</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Details</label>
                        <textarea value={form.details} onChange={e => setForm({ ...form, details: e.target.value })} placeholder="Describe the request..." rows={3}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-teal-500 outline-none resize-none" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Comment</label>
                        <textarea value={form.comment} onChange={e => setForm({ ...form, comment: e.target.value })} placeholder="Staff notes..." rows={2}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-teal-500 outline-none resize-none" />
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                        <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                        <button onClick={handleSave} className="px-4 py-2 bg-gradient-to-r from-teal-600 to-emerald-600 text-white text-sm font-medium rounded-lg hover:shadow-lg hover:shadow-teal-200 transition-all">{editing ? 'Save Changes' : 'Add Request'}</button>
                    </div>
                </div>
            </Modal>

            <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDeleteReq}
                title="Remove Request?" message={`Are you sure you want to remove the ${deleting?.request_type} request from ${deleting?.student_name}?`} />
        </div>
    );
}
