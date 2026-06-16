import { useState, useEffect, useRef } from 'react';
import { resolveMediaUrl } from '@/lib/mediaUrl';
import { SafeImage } from '@/components/ui/SafeImage';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Building2, Briefcase, Calendar, Clock, BookOpen, Plus, Edit2, Trash2, GraduationCap, ChevronRight, Eye, Camera, Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import authService from '@/services/authService';
import facultyService from '@/services/facultyService';
import teacherCourseService from '@/services/teacherCourseService';
import userService from '@/services/userService';
import type { FacultyMember, TeacherCourse } from '@/types/database';
import { toast } from 'sonner';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Saturday'] as const;
const SESSION_TYPES = ['lecture', 'tutorial', 'seminar', 'lab'] as const;

export function FacultyMemberDetail() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const currentUser = authService.getUser();
    const isFaculty = currentUser?.role === 'faculty_member';
    const isAdmin = currentUser?.role === 'admin';
    const isOwnProfile = isFaculty && currentUser?.faculty_id === Number(id);
    const canEditAssignments = isAdmin || isOwnProfile;

    const [faculty, setFaculty] = useState<FacultyMember | null>(null);
    const [assignments, setAssignments] = useState<TeacherCourse[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [modalOpen, setModalOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [editing, setEditing] = useState<TeacherCourse | null>(null);
    const [deleting, setDeleting] = useState<TeacherCourse | null>(null);
    const [activeTab, setActiveTab] = useState<'courses' | 'schedule'>('courses');

    // Create a robust empty assignment to be safe since we are connecting to backend.
    // In a full implementation, you'd populate form fields from courses/semesters.
    const emptyAssignment = {
        id: 0,
        semester_id: 0,
        teacher_id: Number(id),
        course_id: 0,
        room: 'A',
        schedule: '09:00',
        day: 'Sunday',
        capacity: 40,
        duration: 120, // stored in minutes
        session_type: 'lecture'
    } as Partial<TeacherCourse>;

    const [form, setForm] = useState<Partial<TeacherCourse>>(emptyAssignment);

    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploadingImage, setUploadingImage] = useState(false);

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !faculty?.user) return;

        try {
            setUploadingImage(true);
            const response = await userService.uploadProfilePicture(faculty.user.id, file);
            setFaculty({
                ...faculty,
                user: {
                    ...faculty.user,
                    profile_picture_url: response.url
                }
            });
            if (isOwnProfile) {
                authService.updateStoredUser({ profile_picture_url: response.url });
            }
            toast.success("Profile picture updated successfully");
        } catch (err) {
            console.error("Failed to upload image", err);
            toast.error("Failed to update profile picture");
        } finally {
            setUploadingImage(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    useEffect(() => {
        const fetchFacultyData = async () => {
            if (!id) return;
            try {
                setLoading(true);
                const facultyData = await facultyService.getById(Number(id));
                setFaculty(facultyData);

                // Fetch real teacher courses
                const coursesData = await teacherCourseService.getAll({ teacher_id: id });
                setAssignments(coursesData);
            } catch (err) {
                console.error("Failed to load faculty details", err);
                setError("Failed to load faculty details.");
                toast.error("Failed to load faculty details.");
            } finally {
                setLoading(false);
            }
        };

        fetchFacultyData();
    }, [id]);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-96 space-y-4">
                <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                <p className="text-slate-500 font-medium">Loading faculty details...</p>
            </div>
        );
    }

    if (error || !faculty) {
        return (
            <div className="flex flex-col items-center justify-center h-96 space-y-4">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center">
                    <GraduationCap size={36} className="text-red-400" />
                </div>
                <p className="text-lg font-semibold text-slate-800">{error || 'Faculty member not found'}</p>
                <p className="text-sm text-slate-500">The member you're looking for doesn't exist or there was an error loading the data.</p>
                {!isFaculty && (
                    <button onClick={() => navigate('/instructors')} className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-medium rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all">
                        ← Back to Faculty
                    </button>
                )}
            </div>
        );
    }

    const initials = faculty.user?.name?.split(' ').filter((_: string, i: number, a: string[]) => i === 0 || i === a.length - 1).map((n: string) => n[0]).join('') || 'F';
    const totalHours = assignments.reduce((sum, a) => sum + ((a.duration || 0) / 60), 0);

    const openAdd = () => { setEditing(null); setForm({ ...emptyAssignment, teacher_id: faculty.id }); setModalOpen(true); };
    const openEdit = (a: TeacherCourse) => { setEditing(a); setForm({ ...a }); setModalOpen(true); };
    const openDelete = (a: TeacherCourse) => { setDeleting(a); setDeleteOpen(true); };

    const handleSave = async () => {
        try {
            const assignmentData = form as Omit<TeacherCourse, 'id' | 'created_at' | 'updated_at'>;
            if (editing && editing.id) {
                const updated = await teacherCourseService.update(editing.id, assignmentData);
                setAssignments(p => p.map(a => a.id === editing.id ? updated : a));
                toast.success("Assignment updated successfully");
            } else {
                const created = await teacherCourseService.create(assignmentData);
                setAssignments(p => [...p, created]);
                toast.success("Assignment added successfully");
            }
            setModalOpen(false);
        } catch (err) {
            toast.error("Failed to save assignment");
            console.error(err);
        }
    };

    const handleDeleteAssignment = async () => {
        if (!deleting) return;
        try {
            await teacherCourseService.delete(deleting.id);
            setAssignments(p => p.filter(a => a.id !== deleting.id));
            toast.success("Assignment deleted successfully");
        } catch (err) {
            toast.error("Failed to delete assignment");
            console.error(err);
        } finally {
            setDeleteOpen(false);
        }
    };

    const sessionConfig: Record<string, { bg: string; text: string; dot: string }> = {
        lecture: { bg: 'bg-indigo-50', text: 'text-indigo-700', dot: 'bg-indigo-500' },
        tutorial: { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
        seminar: { bg: 'bg-violet-50', text: 'text-violet-700', dot: 'bg-violet-500' },
        lab: { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' },
    };

    // Group assignments by day for schedule view
    const scheduleByDay = DAYS.reduce((acc, day) => {
        acc[day] = assignments.filter(a => a.day === day).sort((a, b) => (a.schedule || '').localeCompare(b.schedule || ''));
        return acc;
    }, {} as Record<string, TeacherCourse[]>);

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            {isOwnProfile && (
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-indigo-100 flex items-center justify-between mt-4">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
                        <p className="text-sm text-slate-500 mt-1">Manage your account information and view your teaching assignments.</p>
                    </div>
                </div>
            )}

            {/* Back Button */}
            {!isFaculty && (
                <button onClick={() => navigate('/instructors')}
                    className="group flex items-center gap-2 text-sm text-slate-400 hover:text-indigo-600 transition-all font-medium">
                    <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Faculty Members
                </button>
            )}

            {/* Hero Profile Card */}
            <div className="relative rounded-2xl overflow-hidden shadow-lg shadow-indigo-100/50">
                {/* Gradient Banner */}
                <div className="h-52 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700 relative overflow-hidden">
                    {/* Decorative Elements */}
                    <div className="absolute inset-0 opacity-30">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/3 blur-3xl" />
                        <div className="absolute bottom-0 left-0 w-72 h-72 bg-indigo-400/20 rounded-full translate-y-1/2 -translate-x-1/4 blur-2xl" />
                    </div>
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMS41IiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDgpIi8+PC9zdmc+')] opacity-50" />
                    {/* Stats floating on banner */}
                    <div className="absolute top-5 right-6 flex gap-3">
                     
                    </div>
                </div>

                {/* Profile Content */}
                <div className="bg-white px-8 pb-8">
                    <div className="flex flex-col sm:flex-row gap-6 -mt-14 relative z-10">
                        {/* Avatar */}
                        <div className="relative group shrink-0 z-10 w-28 h-28">
                            <div className="w-full h-full rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold shadow-xl shadow-indigo-300/40 ring-4 ring-white transition-transform group-hover:scale-105 overflow-hidden">
                                {faculty.user?.profile_picture_url ? (
                                    <SafeImage src={resolveMediaUrl(faculty.user.profile_picture_url) || ''} className="w-full h-full object-cover bg-white" alt={faculty.user.name || 'Profile'} />
                                ) : (
                                    initials
                                )}
                            </div>
                            
                            {(isAdmin || isOwnProfile) && (
                                <>
                                    <button 
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={uploadingImage}
                                        className="absolute bottom-0 right-0 bg-indigo-600 text-white p-2 rounded-full shadow-md hover:bg-indigo-700 transition-colors disabled:opacity-50 ring-2 ring-white translate-x-2 translate-y-2 z-10"
                                        title="Upload Picture"
                                    >
                                        {uploadingImage ? <Loader2 size={14} className="animate-spin" /> : <Camera size={14} />}
                                    </button>
                                    <input 
                                        type="file" 
                                        ref={fileInputRef} 
                                        className="hidden" 
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                    />
                                </>
                            )}
                        </div>

                        {/* Info */}
                        <div className="flex-1 pt-4 sm:pt-16">
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                                <div>
                                    <div className="flex items-center gap-3 flex-wrap">
                                        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">{faculty.user?.name || 'Unknown User'}</h1>
                                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${faculty.employment_type === 'professor' ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-100' : 'bg-violet-50 text-violet-700 ring-1 ring-violet-100'}`}>
                                            {faculty.employment_type === 'professor' ? '⚡ Professor' : '◐ Teaching Assistant'}
                                        </span>
                                    </div>
                                    <p className="text-slate-500 mt-1.5 font-medium">{faculty.department} · <span className="text-indigo-600">Faculty Member</span></p>
                                </div>
                                {!isFaculty && (
                                    <button onClick={() => navigate('/instructors')}
                                        className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-4 py-2 rounded-lg transition-colors">
                                        <Edit2 size={13} /> Edit Profile
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Contact Info Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-7">
                        {[
                            { icon: Mail, label: 'Email', value: faculty.user?.email || 'N/A', color: 'text-indigo-500', bgColor: 'bg-indigo-50' },
                            { icon: Building2, label: 'Department', value: faculty.department, color: 'text-blue-500', bgColor: 'bg-blue-50' },
                            { icon: Briefcase, label: 'Employment', value: faculty.employment_type === 'professor' ? 'Professor' : 'Teaching Assistant', color: 'text-emerald-500', bgColor: 'bg-emerald-50' },
                            { icon: Calendar, label: 'Joined', value: faculty.created_at ? new Date(faculty.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'N/A', color: 'text-rose-500', bgColor: 'bg-rose-50' },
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
            <div className="grid grid-cols-2 gap-4">
                {[
                    { label: 'Teaching Assignments', value: assignments.length, icon: BookOpen, gradient: 'from-indigo-500 to-indigo-600', shadow: 'shadow-indigo-200/50', ring: 'ring-indigo-100' },
                    { label: 'Weekly Hours', value: totalHours, icon: Clock, gradient: 'from-violet-500 to-purple-600', shadow: 'shadow-violet-200/50', ring: 'ring-violet-100' },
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

            {/* Teaching Assignments Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                {/* Header with Tabs */}
                <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-6">
                        <div>
                            <h2 className="text-xl font-extrabold text-slate-800 tracking-tight">Teaching Assignments</h2>
                            <p className="text-xs text-slate-400 mt-0.5 font-medium">Current semester · {assignments.length} rooms</p>
                        </div>
                        <div className="flex bg-slate-100 rounded-lg p-0.5">
                            <button onClick={() => setActiveTab('courses')}
                                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${activeTab === 'courses' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                                Courses
                            </button>
                            <button onClick={() => setActiveTab('schedule')}
                                className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${activeTab === 'schedule' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                                Schedule
                            </button>
                        </div>
                    </div>
                    {canEditAssignments && (
                        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-xs font-semibold rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all hover:-translate-y-0.5">
                            <Plus size={14} /> Add Assignment
                        </button>
                    )}
                </div>

                {/* Courses Table View */}
                {activeTab === 'courses' && (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-slate-600">
                            <thead>
                                <tr className="bg-gradient-to-r from-slate-50 to-slate-50/50 border-b border-slate-100">
                                    <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-wider">Course</th>
                                    <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-wider">Room</th>
                                    <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-wider">Type</th>
                                    <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-wider">Day & Time</th>
                                    <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-wider">Duration</th>
                                    <th className="px-6 py-3.5 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">{canEditAssignments ? 'Actions' : ''}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {assignments.map(a => {
                                    const sc = sessionConfig[a.session_type] || sessionConfig.lecture;
                                    return (
                                        <tr key={a.id} className="group hover:bg-indigo-50/30 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center">
                                                        <BookOpen size={16} className="text-indigo-600" />
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-slate-800">{a.course?.code || `Course ${a.course_id}`}</p>
                                                        <p className="text-xs text-slate-400 font-medium">{a.course?.title || ''}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-slate-100 text-slate-700 text-sm font-bold">{a.room || '-'}</span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold capitalize ${sc.bg} ${sc.text}`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                                                    {a.session_type}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <p className="font-semibold text-slate-700">{a.day}</p>
                                                <p className="text-xs text-slate-400 font-medium">{a.schedule}</p>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="inline-flex items-center gap-1 text-slate-700 font-semibold">
                                                    <Clock size={13} className="text-slate-400" />
                                                    {((a.duration || 0) / 60)}h
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={() => navigate(`/teaching/${a.id}`)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Workspace"><Eye size={15} /></button>
                                                    {canEditAssignments && (
                                                        <>
                                                            <button onClick={() => openEdit(a)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="Edit"><Edit2 size={15} /></button>
                                                            <button onClick={() => openDelete(a)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete"><Trash2 size={15} /></button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {assignments.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-16 text-center">
                                            <BookOpen size={32} className="mx-auto text-slate-300 mb-3" />
                                            <p className="text-slate-400 font-medium">No teaching assignments yet</p>
                                            {canEditAssignments && (
                                                <button onClick={openAdd} className="mt-3 text-sm text-indigo-600 font-semibold hover:text-indigo-800">+ Add first assignment</button>
                                            )}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Schedule View */}
                {activeTab === 'schedule' && (
                    <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {DAYS.map(day => {
                            const dayAssignments = scheduleByDay[day] || [];
                            if (dayAssignments.length === 0) return null;
                            return (
                                <div key={day} className="rounded-xl border border-slate-100 overflow-hidden hover:shadow-md transition-shadow">
                                    <div className="px-4 py-3 bg-gradient-to-r from-indigo-50 to-violet-50 border-b border-indigo-100/50">
                                        <h3 className="font-bold text-indigo-900 text-sm">{day}</h3>
                                        <p className="text-[10px] text-indigo-500 font-semibold">{dayAssignments.length} session{dayAssignments.length > 1 ? 's' : ''}</p>
                                    </div>
                                    <div className="p-3 space-y-2">
                                        {dayAssignments.map(a => {
                                            const sc = sessionConfig[a.session_type] || sessionConfig.lecture;
                                            return (
                                                <div key={a.id} className={`flex items-center gap-3 p-3 rounded-lg ${sc.bg} hover:scale-[1.02] transition-transform cursor-default`}>
                                                    <div className="text-center shrink-0">
                                                        <p className={`text-lg font-extrabold ${sc.text}`}>{a.schedule}</p>
                                                        <p className="text-[10px] font-bold text-slate-400">{((a.duration || 0) / 60)}h</p>
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="font-bold text-slate-800 text-sm truncate">{a.course?.code || `Course ${a.course_id}`} · Room {a.room}</p>
                                                        <p className="text-xs text-slate-500 truncate">{a.course?.title || ''}</p>
                                                        <span className={`inline-flex items-center gap-1 text-[10px] font-semibold capitalize ${sc.text} mt-1`}>
                                                            <span className={`w-1 h-1 rounded-full ${sc.dot}`} />
                                                            {a.session_type}
                                                        </span>
                                                    </div>
                                                    <ChevronRight size={14} className="text-slate-300 shrink-0 ml-auto" />
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })}
                        {Object.values(scheduleByDay).every(d => d.length === 0) && (
                            <div className="col-span-full text-center py-12 text-slate-400">
                                <Calendar size={32} className="mx-auto mb-3 text-slate-300" />
                                <p className="font-medium">No scheduled sessions</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Assignment Modal */}
            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Teaching Assignment' : 'Add Teaching Assignment'}>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                                                            <label className="block text-sm font-medium text-slate-700 mb-1">Course ID</label>
                                                            <input type="number" min="1" value={form.course_id || ''} onChange={e => setForm({ ...form, course_id: parseInt(e.target.value) || 0 })} placeholder="e.g. 1"
                                                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none" />
                                                        </div>
                                                        <div>
                                                            <label className="block text-sm font-medium text-slate-700 mb-1">Semester ID</label>
                                                            <input type="number" min="1" value={form.semester_id || ''} onChange={e => setForm({ ...form, semester_id: parseInt(e.target.value) || 0 })} placeholder="e.g. 1"
                                                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" />
                                                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                                                            <label className="block text-sm font-medium text-slate-700 mb-1">Room</label>
                                                            <input type="text" value={form.room || ''} onChange={e => setForm({ ...form, room: e.target.value })} placeholder="A"
                                                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" />
                                                        </div>
                                                        <div>
                                                            <label className="block text-sm font-medium text-slate-700 mb-1">Session Type</label>
                                                            <select value={form.session_type || 'lecture'} onChange={e => setForm({ ...form, session_type: e.target.value as typeof form.session_type })}
                                                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-indigo-500 outline-none">
                                                                {SESSION_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                                                            </select>
                                                        </div>
                                                        <div>
                                                            <label className="block text-sm font-medium text-slate-700 mb-1">Section Name</label>
                                                            <input type="text" value={form.section || ''} onChange={e => setForm({ ...form, section: e.target.value })} placeholder="A1"
                                                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" />
                                                        </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <div>
                                                            <label className="block text-sm font-medium text-slate-700 mb-1">Day</label>
                                                            <select value={form.day || 'Sunday'} onChange={e => setForm({ ...form, day: e.target.value as typeof form.day })}
                                                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-indigo-500 outline-none">
                                                                {DAYS.map(d => <option key={d}>{d}</option>)}
                                                            </select>
                                                        </div>
                                                        <div>
                                                            <label className="block text-sm font-medium text-slate-700 mb-1">Time (ex: 14:00)</label>
                                                            <input type="time" value={form.schedule || ''} onChange={e => setForm({ ...form, schedule: e.target.value })}
                                                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" />
                                                        </div>
                                                        <div>
                                                            <label className="block text-sm font-medium text-slate-700 mb-1">Duration (hrs)</label>
                                                            <input type="number" min="1" max="4" step="0.5" value={(form.duration || 120) / 60} onChange={e => setForm({ ...form, duration: (parseFloat(e.target.value) || 2) * 60 })}
                                                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" />
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-4">
                                                        <div>
                                                            <label className="block text-sm font-medium text-slate-700 mb-1">Capacity</label>
                                                            <input type="number" min="1" value={form.capacity || 40} onChange={e => setForm({ ...form, capacity: parseInt(e.target.value) || 0 })}
                                                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" />
                                                        </div>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                        <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                        <button onClick={handleSave} className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-medium rounded-lg hover:shadow-lg hover:shadow-indigo-200 transition-all">{editing ? 'Save Changes' : 'Add Assignment'}</button>
                    </div>
                </div>
            </Modal>

            <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDeleteAssignment}
                title="Remove Teaching Assignment?" message={`Are you sure you want to remove this assignment (Course: ${deleting?.course?.code || deleting?.course_id})?`} />
        </div>
    );
}
