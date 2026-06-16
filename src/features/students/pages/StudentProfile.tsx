import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, GraduationCap, Mail, Phone, Calendar, BookOpen, Clock, Loader2, Award, FileText, Camera } from 'lucide-react';
import studentService from '@/services/studentService';
import studentCourseService from '@/services/studentCourseService';
import userService from '@/services/userService';
import type { Student, StudentCourse, User } from '@/types/database';
import { resolveMediaUrl } from '@/lib/mediaUrl';
import { SafeImage } from '@/components/ui/SafeImage';

export function StudentProfile() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [student, setStudent] = useState<Student | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [courses, setCourses] = useState<StudentCourse[]>([]);
    const [cgpa, setCgpa] = useState<string>('0.00');
    const [honorStatus, setHonorStatus] = useState<boolean>(false);
    const [activeTab, setActiveTab] = useState<'overview' | 'courses' | 'history'>('overview');
    
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [uploadingImage, setUploadingImage] = useState(false);

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !user) return;

        try {
            setUploadingImage(true);
            const response = await userService.uploadProfilePicture(user.id, file);
            setUser({ ...user, profile_picture_url: response.url });
        } catch (err) {
            console.error("Failed to upload image", err);
            alert("Failed to upload image. Please try again.");
        } finally {
            setUploadingImage(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    useEffect(() => {
        if (!id) return;
        
        const fetchData = async () => {
            try {
                setLoading(true);
                const studentId = parseInt(id);
                const sData = await studentService.getById(studentId);
                setStudent(sData);

                if (sData.user_id) {
                    const uData = await userService.getById(sData.user_id);
                    setUser(uData);
                }

                // Fetch extra info
                const [cgpaData, honorData, scData] = await Promise.all([
                    studentService.getCGPA(studentId).catch(() => '0.00'),
                    studentService.getHonorStatus(studentId).catch(() => false),
                    studentCourseService.getAll({ student_id: studentId }).catch(() => [])
                ]);

                setCgpa(typeof cgpaData === 'object' && cgpaData.cgpa ? String(cgpaData.cgpa) : String(cgpaData));
                setHonorStatus(typeof honorData === 'object' && honorData !== null && 'eligible' in honorData ? honorData.eligible : false);
                setCourses(scData);
            } catch (err) {
                console.error("Failed to load student profile:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
                <span className="ml-3 text-slate-500 font-medium">Loading profile...</span>
            </div>
        );
    }

    if (!student) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px]">
                <FileText className="w-12 h-12 text-slate-300 mb-3" />
                <h3 className="text-lg font-bold text-slate-700">Student Not Found</h3>
                <button onClick={() => navigate('/students')} className="mt-4 text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1">
                    <ChevronLeft size={16} /> Back to Directory
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            {/* Header / Nav */}
            <div className="flex items-center gap-4">
                <button onClick={() => navigate('/students')} className="p-2 bg-white border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50 hover:text-slate-800 transition-colors">
                    <ChevronLeft size={20} />
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Student Profile</h1>
                    <p className="text-slate-500 text-sm mt-1">Detailed view of academic records and personal info.</p>
                </div>
            </div>

            {/* Profile Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row gap-6 items-start md:items-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-full -z-0" />
                
                <div className="relative group shrink-0 z-10 w-24 h-24">
                    {user?.profile_picture_url ? (
                        <SafeImage src={resolveMediaUrl(user.profile_picture_url) || ''} alt={user.name} className="w-full h-full object-cover rounded-full shadow-sm bg-white" />
                    ) : (
                        <div className="w-full h-full rounded-full bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center text-indigo-700 text-3xl font-extrabold shadow-sm">
                            {user?.name?.charAt(0) || 'S'}
                        </div>
                    )}
                    
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingImage}
                        className="absolute bottom-0 right-0 bg-indigo-600 text-white p-1.5 rounded-full shadow-md hover:bg-indigo-700 transition-colors disabled:opacity-50"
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
                </div>
                
                <div className="flex-1 z-10 space-y-3 w-full">
                    <div>
                        <h2 className="text-2xl font-extrabold text-slate-800">{user?.name || `Student #${student.code || student.id}`}</h2>
                        <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-slate-600">
                            <span className="flex items-center gap-1.5 font-medium"><Mail size={16} className="text-slate-400" /> {user?.email || 'No email provided'}</span>
                            <span className="flex items-center gap-1.5 font-medium"><Phone size={16} className="text-slate-400" /> +1 (555) 000-0000</span>
                        </div>
                    </div>
                </div>

                <div className="flex gap-4 w-full md:w-auto z-10 border-t md:border-t-0 border-slate-100 pt-4 md:pt-0">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 min-w-[100px] text-center">
                        <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1">CGPA</p>
                        <p className="text-xl font-extrabold text-indigo-700">{cgpa}</p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 min-w-[100px] text-center">
                        <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider mb-1">Credits</p>
                        <p className="text-xl font-extrabold text-slate-800">{student.credit_hours}</p>
                    </div>
                </div>
            </div>

            {/* Tabs & Content */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="flex overflow-x-auto border-b border-slate-100">
                    <button onClick={() => setActiveTab('overview')} className={`px-6 py-4 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${activeTab === 'overview' ? 'border-indigo-600 text-indigo-600 bg-indigo-50/30' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}>
                        <div className="flex items-center gap-2"><FileText size={16} /> Overview</div>
                    </button>
                    <button onClick={() => setActiveTab('courses')} className={`px-6 py-4 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${activeTab === 'courses' ? 'border-indigo-600 text-indigo-600 bg-indigo-50/30' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}>
                        <div className="flex items-center gap-2"><BookOpen size={16} /> Current Courses</div>
                    </button>
                    <button onClick={() => setActiveTab('history')} className={`px-6 py-4 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${activeTab === 'history' ? 'border-indigo-600 text-indigo-600 bg-indigo-50/30' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}>
                        <div className="flex items-center gap-2"><Award size={16} /> Academic History</div>
                    </button>
                </div>

                <div className="p-6">
                    {activeTab === 'overview' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2"><GraduationCap className="text-indigo-500" /> Academic Information</h3>
                                <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                                    <div className="flex justify-between items-center pb-3 border-b border-slate-200/60">
                                        <span className="text-sm font-medium text-slate-500">Program</span>
                                        <span className="text-sm font-bold text-slate-800">{typeof student.program === 'object' && student.program !== null ? (student.program as any).name || 'Not specified' : student.program || 'Not specified'}</span>
                                    </div>
                                    <div className="flex justify-between items-center pb-3 border-b border-slate-200/60">
                                        <span className="text-sm font-medium text-slate-500">Current Level</span>
                                        <span className="text-sm font-bold text-slate-800">Level {student.level || 1}</span>
                                    </div>
                                    <div className="flex justify-between items-center pb-3 border-b border-slate-200/60">
                                        <span className="text-sm font-medium text-slate-500">Honor Eligible</span>
                                        <span className={`text-sm font-bold ${honorStatus ? 'text-emerald-600' : 'text-slate-800'}`}>{honorStatus ? 'Yes' : 'No'}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-medium text-slate-500">Total Credits Earned</span>
                                        <span className="text-sm font-bold text-slate-800">{student.credit_hours} </span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="space-y-4">
                                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2"><Clock className="text-violet-500" /> Enrollment Status</h3>
                                <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                                    <div className="flex justify-between items-center pb-3 border-b border-slate-200/60">
                                        <span className="text-sm font-medium text-slate-500">Student Code</span>
                                        <span className="text-sm font-bold text-slate-800">{student.code || 'N/A'}</span>
                                    </div>
                                    <div className="flex justify-between items-center pb-3 border-b border-slate-200/60">
                                        <span className="text-sm font-medium text-slate-500">Enrolled Since</span>
                                        <span className="text-sm font-bold text-slate-800">{new Date(student.created_at || '').toLocaleDateString() || 'N/A'}</span>
                                    </div>
                                    <div className="flex justify-between items-center">
                                        <span className="text-sm font-medium text-slate-500">Status</span>
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 uppercase tracking-wider">Active</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'courses' && (
                        <div>
                            {courses.filter(c => c.status === 'enrolled').length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm text-slate-600">
                                        <thead>
                                            <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-xs">
                                                <th className="pb-3 pr-4">Course</th>
                                                <th className="pb-3 px-4">Instructor</th>
                                                <th className="pb-3 px-4">Schedule</th>
                                                <th className="pb-3 px-4">Room</th>
                                                <th className="pb-3 px-4">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {courses.filter(c => c.status === 'enrolled').map(c => (
                                                <tr key={c.id} className="hover:bg-slate-50/50">
                                                    <td className="py-4 pr-4">
                                                        <p className="font-bold text-slate-800">{c.teacher_course?.course?.code || 'N/A'}</p>
                                                        <p className="text-xs text-slate-500 truncate max-w-[200px]">{c.teacher_course?.course?.title || 'Unknown Course'}</p>
                                                    </td>
                                                    <td className="py-4 px-4 font-medium text-slate-700">{c.teacher_course?.teacher?.user?.name || 'TBA'}</td>
                                                    <td className="py-4 px-4">
                                                        <p className="font-medium text-slate-700">{c.teacher_course?.day || 'TBA'}</p>
                                                        <p className="text-xs text-slate-500">{c.teacher_course?.schedule || ''}</p>
                                                    </td>
                                                    <td className="py-4 px-4 font-medium text-slate-700">{c.teacher_course?.room || 'TBA'}</td>
                                                    <td className="py-4 px-4">
                                                        <span className="inline-flex items-center px-2 py-1 rounded bg-emerald-50 text-emerald-700 text-xs font-bold uppercase">Enrolled</span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <BookOpen className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                                    <h3 className="text-lg font-bold text-slate-700">No active enrollments</h3>
                                    <p className="text-slate-500 text-sm mt-1">This student is not currently enrolled in any active courses.</p>
                                </div>
                            )}
                        </div>
                    )}

                    {activeTab === 'history' && (
                        <div>
                            {courses.filter(c => ['completed', 'failed', 'dropped'].includes(c.status)).length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm text-slate-600">
                                        <thead>
                                            <tr className="border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-xs">
                                                <th className="pb-3 pr-4">Term</th>
                                                <th className="pb-3 px-4">Course</th>
                                                <th className="pb-3 px-4">Grade</th>
                                                <th className="pb-3 px-4">Score</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {courses.filter(c => ['completed', 'failed', 'dropped'].includes(c.status)).sort((a,b) => (b.id - a.id)).map(c => (
                                                <tr key={c.id} className="hover:bg-slate-50/50">
                                                    <td className="py-4 pr-4 text-slate-700 font-medium flex items-center gap-2">
                                                        <Calendar size={14} className="text-slate-400" />
                                                        {c.teacher_course?.semester?.name || 'Past Term'}
                                                    </td>
                                                    <td className="py-4 px-4">
                                                        <p className="font-bold text-slate-800">{c.teacher_course?.course?.code || 'N/A'}</p>
                                                        <p className="text-xs text-slate-500">{c.teacher_course?.course?.title || 'Unknown Course'}</p>
                                                    </td>
                                                    <td className="py-4 px-4">
                                                        {c.status === 'completed' ? (
                                                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 font-bold shadow-sm">{c.letter_grade || 'P'}</span>
                                                        ) : c.status === 'failed' ? (
                                                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-red-100 text-red-800 font-bold shadow-sm">F</span>
                                                        ) : (
                                                            <span className="inline-flex items-center px-2 py-1 rounded bg-amber-50 text-amber-700 text-xs font-bold uppercase">Dropped</span>
                                                        )}
                                                    </td>
                                                    <td className="py-4 px-4 font-bold text-slate-700">
                                                        {c.total_score !== undefined && c.total_score !== null ? `${c.total_score}%` : '—'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <Award className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                                    <h3 className="text-lg font-bold text-slate-700">No academic history</h3>
                                    <p className="text-slate-500 text-sm mt-1">There are no completed, failed, or dropped courses on record.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
