import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
    ArrowLeft, Users, Settings, BookOpen, Clock, 
    Save, Plus, Trash2, Edit2, AlertCircle, Loader2,
    Upload, FileText, File, Image, Film, Download, X, Paperclip,
    QrCode, Eye, CalendarDays, Timer, CheckCircle2
} from 'lucide-react';
import QRCode from 'react-qr-code';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { toast } from 'sonner';
import teacherCourseService from '@/services/teacherCourseService';
import courseMaterialService from '@/services/courseMaterialService';
import attendanceService from '@/services/attendanceService';
import type { AttendanceSession, AttendanceRecord } from '@/services/attendanceService';
import type { TeacherCourse, GradeComponent, StudentCourse, CourseMaterial } from '@/types/database';

// ─── Helpers ────────────────────────────────────────────
function formatBytes(bytes: number) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

function getFileIcon(mime: string) {
    if (mime.startsWith('image/')) return <Image size={20} className="text-pink-500" />;
    if (mime.startsWith('video/')) return <Film size={20} className="text-violet-500" />;
    if (mime.includes('pdf')) return <FileText size={20} className="text-red-500" />;
    if (mime.includes('word') || mime.includes('document')) return <FileText size={20} className="text-blue-500" />;
    if (mime.includes('sheet') || mime.includes('excel')) return <FileText size={20} className="text-emerald-500" />;
    if (mime.includes('presentation') || mime.includes('powerpoint')) return <FileText size={20} className="text-amber-500" />;
    return <File size={20} className="text-slate-400" />;
}

function getFileColor(mime: string) {
    if (mime.startsWith('image/')) return 'from-pink-50 to-rose-50 border-pink-200';
    if (mime.startsWith('video/')) return 'from-violet-50 to-purple-50 border-violet-200';
    if (mime.includes('pdf')) return 'from-red-50 to-rose-50 border-red-200';
    if (mime.includes('word') || mime.includes('document')) return 'from-blue-50 to-indigo-50 border-blue-200';
    if (mime.includes('sheet') || mime.includes('excel')) return 'from-emerald-50 to-teal-50 border-emerald-200';
    if (mime.includes('presentation') || mime.includes('powerpoint')) return 'from-amber-50 to-yellow-50 border-amber-200';
    return 'from-slate-50 to-gray-50 border-slate-200';
}

function parseBackendDate(dateStr: string | Date | undefined | null): Date {
    if (!dateStr) return new Date();
    if (dateStr instanceof Date) return dateStr;
    const str = String(dateStr);
    if (str.includes(' ') && !str.includes('T')) {
        return new Date(str.replace(' ', 'T') + 'Z');
    }
    if (str.includes('T') && !str.endsWith('Z')) {
        return new Date(str + 'Z');
    }
    return new Date(str);
}

// ─── Component ──────────────────────────────────────────
export function TeacherCourseDetail() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [finalizing, setFinalizing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [course, setCourse] = useState<TeacherCourse | null>(null);
    const [gradeComponents, setGradeComponents] = useState<GradeComponent[]>([]);
    const [students, setStudents] = useState<StudentCourse[]>([]);
    const [materials, setMaterials] = useState<CourseMaterial[]>([]);

    const [activeTab, setActiveTab] = useState<'students' | 'components' | 'materials' | 'attendance'>('students');

    // Attendance UI
    const [attendanceSessions, setAttendanceSessions] = useState<AttendanceSession[]>([]);
    const [activeQR, setActiveQR] = useState<AttendanceSession | null>(null);
    const [generatingQR, setGeneratingQR] = useState(false);
    const [qrDuration, setQrDuration] = useState(120); // minutes
    const [viewingSession, setViewingSession] = useState<AttendanceSession | null>(null);
    const [sessionRecords, setSessionRecords] = useState<AttendanceRecord[]>([]);
    const [loadingRecords, setLoadingRecords] = useState(false);
    const [qrCountdown, setQrCountdown] = useState(120); // seconds until next refresh

    // Grade components UI
    const [componentModalOpen, setComponentModalOpen] = useState(false);
    const [editingComponent, setEditingComponent] = useState<GradeComponent | null>(null);
    const [componentForm, setComponentForm] = useState<Partial<GradeComponent>>({
        name: '', type: 'midterm', max_score: 100, weight_percentage: 20
    });
    const [deleteComponentOpen, setDeleteComponentOpen] = useState<GradeComponent | null>(null);

    // Grade edits
    const [gradeEdits, setGradeEdits] = useState<Record<string, number>>({});

    // Materials UI
    const [uploadModalOpen, setUploadModalOpen] = useState(false);
    const [materialName, setMaterialName] = useState('');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [dragOver, setDragOver] = useState(false);
    const [deletingMaterial, setDeletingMaterial] = useState<CourseMaterial | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // ─── Data fetching ──────────────────────────────────
    const fetchCourseData = async () => {
        if (!id) return;
        try {
            setLoading(true);
            const data = await teacherCourseService.getById(Number(id));
            setCourse(data);
            // Laravel defaults to snake_case for relationships in JSON
            setGradeComponents(data.gradeComponents || (data as any).grade_components || []);
            setStudents(data.studentCourses || (data as any).student_courses || []);
        } catch (err: unknown) {
            const axErr = err as { response?: { data?: { message?: string } } };
            setError(axErr.response?.data?.message || 'Failed to load course details.');
            toast.error('Failed to load course details.');
        } finally {
            setLoading(false);
        }
    };

    const fetchMaterials = async () => {
        if (!course?.course_id) return;
        try {
            const data = await courseMaterialService.getAll({ course_id: course.course_id });
            setMaterials(data);
        } catch {
            toast.error('Failed to load course materials.');
        }
    };

    const fetchAttendanceSessions = async () => {
        if (!id) return;
        try {
            const sessions = await attendanceService.getSessions(Number(id));
            setAttendanceSessions(sessions);
        } catch {
            toast.error('Failed to load attendance sessions');
        }
    };

    const handleGenerateQR = async () => {
        if (!id) return;
        try {
            setGeneratingQR(true);
            const session = await attendanceService.generateSession(Number(id), {
                date: new Date().toISOString().split('T')[0],
                expires_in_minutes: qrDuration,
            });
            setActiveQR(session);
            setAttendanceSessions(prev => [session, ...prev]);
            toast.success('QR code generated! Show it to your students.');
        } catch (err: unknown) {
            const axErr = err as { response?: { data?: { message?: string } } };
            toast.error(axErr.response?.data?.message || 'Failed to generate QR code');
        } finally {
            setGeneratingQR(false);
        }
    };

    const handleViewSessionDetails = async (session: AttendanceSession) => {
        try {
            setLoadingRecords(true);
            setViewingSession(session);
            const details = await attendanceService.getSessionDetails(session.id);
            setSessionRecords(details.attendances || []);
        } catch {
            toast.error('Failed to load session details');
        } finally {
            setLoadingRecords(false);
        }
    };

    useEffect(() => { fetchCourseData(); }, [id]);
    useEffect(() => { if (course && activeTab === 'materials') fetchMaterials(); }, [course, activeTab]);
    useEffect(() => { if (course && activeTab === 'attendance') fetchAttendanceSessions(); }, [course, activeTab]);

    // Auto-refresh QR token every 2 minutes
    useEffect(() => {
        if (!activeQR) return;
        setQrCountdown(120);
        const interval = setInterval(async () => {
            try {
                const refreshed = await attendanceService.refreshToken(activeQR.id);
                setActiveQR(refreshed);
                setQrCountdown(120);
            } catch {
                // Session might have expired
                setActiveQR(null);
                toast.error('QR session expired or failed to refresh.');
            }
        }, 120_000); // 2 minutes
        return () => clearInterval(interval);
    }, [activeQR?.id]);

    // Countdown timer (ticks every second)
    useEffect(() => {
        if (!activeQR) return;
        const tick = setInterval(() => {
            setQrCountdown(prev => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        return () => clearInterval(tick);
    }, [activeQR?.id]);

    // ─── Grade component handlers ───────────────────────
    const handleComponentSave = async () => {
        // Frontend validation
        if (componentForm.type === 'final_exam' && componentForm.weight_percentage !== 50) {
            toast.error('Final exam weight must be exactly 50%.');
            return;
        }

        try {
            setSaving(true);
            if (editingComponent) {
                const updated = await teacherCourseService.updateGradeComponent(editingComponent.id, componentForm);
                setGradeComponents(prev => prev.map(gc => gc.id === editingComponent.id ? updated : gc));
                toast.success('Grade component updated');
            } else {
                const payload = componentForm as { name: string; type: string; max_score: number; weight_percentage: number; is_active: boolean };
                const created = await teacherCourseService.createGradeComponent(Number(id), { ...payload, is_active: true });
                setGradeComponents(prev => [...prev, created]);
                toast.success('Grade component added');
            }
            setComponentModalOpen(false);
        } catch (err: unknown) {
            const axErr = err as { response?: { data?: { message?: string } } };
            toast.error(axErr.response?.data?.message || 'Failed to save component');
        } finally {
            setSaving(false);
        }
    };

    const handleComponentDelete = async () => {
        if (!deleteComponentOpen) return;
        try {
            setSaving(true);
            await teacherCourseService.deleteGradeComponent(deleteComponentOpen.id);
            setGradeComponents(prev => prev.filter(gc => gc.id !== deleteComponentOpen.id));
            toast.success('Component removed');
        } catch (err: unknown) {
            const axErr = err as { response?: { data?: { message?: string } } };
            toast.error(axErr.response?.data?.message || 'Failed to delete component');
        } finally {
            setDeleteComponentOpen(null);
            setSaving(false);
        }
    };

    // ─── Grade input handlers ───────────────────────────
    const handleGradeInput = (scId: number, compId: number, val: string) => {
        const comp = gradeComponents.find(c => c.id === compId);
        const maxScore = comp ? comp.max_score : 100;
        const key = `${scId}_${compId}`;

        if (val === '') {
            setGradeEdits(prev => { const next = { ...prev }; delete next[key]; return next; });
            return;
        }

        const num = parseFloat(val);
        if (!isNaN(num)) {
            if (num > maxScore) {
                toast.error(`Score cannot exceed max score of ${maxScore} for "${comp?.name || 'this component'}".`);
                return;
            }
            if (num < 0) {
                toast.error('Score cannot be negative.');
                return;
            }
            setGradeEdits(prev => ({ ...prev, [key]: num }));
        }
    };

    const handleSaveGrades = async () => {
        // Validation check before saving
        for (const [key, score] of Object.entries(gradeEdits)) {
            const [_, compId] = key.split('_').map(Number);
            const comp = gradeComponents.find(c => c.id === compId);
            if (comp && score > comp.max_score) {
                toast.error(`Some grades exceed the maximum score (${comp.max_score}) for component "${comp.name}".`);
                return;
            }
            if (score < 0) {
                toast.error(`Grades cannot be negative.`);
                return;
            }
        }

        try {
            setSaving(true);
            const groupedEdits: Record<number, Array<{ student_course_id: number; score: number }>> = {};
            
            for (const [key, score] of Object.entries(gradeEdits)) {
                const [scId, compId] = key.split('_').map(Number);
                if (!groupedEdits[compId]) groupedEdits[compId] = [];
                groupedEdits[compId].push({ student_course_id: scId, score });
            }

            for (const [compId, scores] of Object.entries(groupedEdits)) {
                await teacherCourseService.bulkEnterGrades({ grade_component_id: Number(compId), scores });
            }

            toast.success('Grades saved successfully');
            setGradeEdits({});
            fetchCourseData();
        } catch (err: unknown) {
            const axErr = err as { response?: { data?: { message?: string } } };
            toast.error(axErr.response?.data?.message || 'Failed to save grades');
        } finally {
            setSaving(false);
        }
    };

    const handleFinalizeGrades = async () => {
        if (!window.confirm('Are you sure you want to finalize all grades for this course? This action computes final points and assesses student standing permanently.')) return;
        try {
            setFinalizing(true);
            await teacherCourseService.finalizeCourse(Number(id));
            toast.success('Course grades finalized successfully!');
            fetchCourseData();
        } catch (err: unknown) {
            const axErr = err as { response?: { data?: { message?: string } } };
            toast.error(axErr.response?.data?.message || 'Failed to finalize grades');
        } finally {
            setFinalizing(false);
        }
    };

    const getExistingGrade = (sc: StudentCourse, compId: number) => {
        const grades = (sc as unknown as { grades?: { grade_component_id: number; score: number }[] }).grades || [];
        const entry = grades.find(g => g.grade_component_id === compId);
        return entry ? entry.score : '';
    };

    // ─── Material handlers ──────────────────────────────
    const handleFileSelect = (file: File) => {
        setSelectedFile(file);
        if (!materialName) setMaterialName(file.name.replace(/\.[^/.]+$/, ''));
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFileSelect(file);
    };

    const handleUpload = async () => {
        if (!selectedFile || !materialName.trim() || !course) return;
        try {
            setUploading(true);
            console.log('[Upload] Starting upload:', {
                course_id: course.course_id,
                material_name: materialName.trim(),
                file_name: selectedFile.name,
                file_size: selectedFile.size,
                file_type: selectedFile.type,
            });
            const created = await courseMaterialService.create({
                course_id: course.course_id,
                material_name: materialName.trim(),
                file: selectedFile,
            });
            console.log('[Upload] Success:', created);
            setMaterials(prev => [created, ...prev]);
            toast.success('Material uploaded successfully');
            setUploadModalOpen(false);
            setMaterialName('');
            setSelectedFile(null);
        } catch (err: unknown) {
            console.error('[Upload] Failed:', err);
            const axErr = err as { response?: { data?: { message?: string; errors?: Record<string, string[]> }; status?: number } };
            console.error('[Upload] Response status:', axErr.response?.status);
            console.error('[Upload] Response data:', axErr.response?.data);
            const errorMsg = axErr.response?.data?.message || 'Upload failed';
            const validationErrors = axErr.response?.data?.errors;
            if (validationErrors) {
                const details = Object.values(validationErrors).flat().join(', ');
                toast.error(`${errorMsg}: ${details}`);
            } else {
                toast.error(errorMsg);
            }
        } finally {
            setUploading(false);
        }
    };

    const handleDeleteMaterial = async () => {
        if (!deletingMaterial) return;
        try {
            await courseMaterialService.delete(deletingMaterial.id);
            setMaterials(prev => prev.filter(m => m.id !== deletingMaterial.id));
            toast.success('Material deleted');
        } catch {
            toast.error('Failed to delete material');
        } finally {
            setDeletingMaterial(null);
        }
    };

    // ─── Loading / Error states ─────────────────────────
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-96 space-y-4">
                <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
                <p className="text-slate-500 font-medium">Loading course workspace...</p>
            </div>
        );
    }

    if (error || !course) {
        return (
            <div className="flex flex-col items-center justify-center h-96 space-y-4">
                <AlertCircle className="w-16 h-16 text-red-500" />
                <p className="text-xl font-bold text-slate-800">{error || 'Course not found'}</p>
                <button onClick={() => navigate('/teacher-courses')} className="text-indigo-600 hover:underline">Back to Assignments</button>
            </div>
        );
    }

    const totalWeight = gradeComponents.reduce((sum, c) => sum + Number(c.weight_percentage), 0);

    // ─── Render ─────────────────────────────────────────
    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button onClick={() => navigate(-1)} className="p-2 bg-white rounded-xl shadow-sm border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-200 transition-all">
                    <ArrowLeft size={18} />
                </button>
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Course Workspace</h1>
                    <p className="text-sm text-slate-500 font-medium">Manage students, grades, components, and materials.</p>
                </div>
            </div>

            {/* Course Summary Card */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                            <BookOpen size={24} />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">{course.course?.code} - {course.course?.title}</h2>
                            <p className="text-slate-500 text-sm mt-1">{course.semester?.name} • Room {course.room || 'TBD'} • {course.session_type}</p>
                        </div>
                    </div>
                    <div className="flex gap-6 divide-x divide-slate-100">
                        <div className="px-4">
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Enrolled</p>
                            <p className="text-xl font-extrabold text-slate-800 flex items-center gap-2 mt-1">
                                <Users size={18} className="text-indigo-500" /> {students.length}/{course.capacity}
                            </p>
                        </div>
                        <div className="px-4">
                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Schedule</p>
                            <p className="text-sm font-bold text-slate-800 flex items-center gap-2 mt-1.5">
                                <Clock size={16} className="text-amber-500" /> {course.day}s, {course.schedule}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* ═══════════════ TABS ═══════════════ */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="flex border-b border-slate-100 px-6 pt-2">
                    {(['students', 'components', 'materials', 'attendance'] as const).map(tab => (
                        <button key={tab} onClick={() => setActiveTab(tab)}
                            className={`px-6 py-4 text-sm font-bold border-b-2 transition-colors capitalize ${activeTab === tab ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
                            {tab === 'students' ? 'Students & Grades' : tab === 'components' ? 'Grade Components' : tab === 'materials' ? 'Course Materials' : 'Attendance'}
                        </button>
                    ))}
                </div>

                {/* ─── Students & Grades Tab ─── */}
                {activeTab === 'students' && (
                    <div className="p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h3 className="text-lg font-bold text-slate-800">Grade Entry</h3>
                                <p className="text-sm text-slate-500">Enter scores for each component. Changes are auto-tracked until saved.</p>
                            </div>
                            <div className="flex gap-2">
                                {Object.keys(gradeEdits).length > 0 && (
                                    <button onClick={handleSaveGrades} disabled={saving || finalizing} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold rounded-xl shadow-lg shadow-emerald-200 hover:-translate-y-0.5 transition-all disabled:opacity-50">
                                        {(saving && !finalizing) ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save Changes ({Object.keys(gradeEdits).length})
                                    </button>
                                )}
                                {students.length > 0 && gradeComponents.length > 0 && (
                                    <button onClick={handleFinalizeGrades} disabled={saving || finalizing || Object.keys(gradeEdits).length > 0} title={Object.keys(gradeEdits).length > 0 ? "Save changes before finalizing" : "Compute and finalize final grades"} className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white font-bold rounded-xl shadow-lg hover:-translate-y-0.5 transition-all disabled:opacity-50">
                                        {finalizing ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />} Finalize Grades
                                    </button>
                                )}
                            </div>
                        </div>
                        {gradeComponents.length === 0 ? (
                            <div className="py-12 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                                <Settings size={32} className="mx-auto text-slate-400 mb-3" />
                                <p className="text-slate-600 font-medium">No grade components defined yet.</p>
                                <button onClick={() => setActiveTab('components')} className="mt-2 text-indigo-600 font-bold hover:underline">Go to Grade Components to set them up</button>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead>
                                        <tr className="bg-slate-50 border-y border-slate-200">
                                            <th className="px-4 py-3 font-bold text-slate-700 w-64">Student</th>
                                            {gradeComponents.map(gc => (
                                                <th key={gc.id} className="px-4 py-3 font-bold text-slate-700 text-center min-w-[120px]">
                                                    <div className="flex flex-col items-center">
                                                        <span>{gc.name}</span>
                                                        <span className="text-[10px] text-slate-400 font-normal">Max: {gc.max_score} ({gc.weight_percentage}%)</span>
                                                    </div>
                                                </th>
                                            ))}
                                            <th className="px-4 py-3 font-bold text-slate-700 text-center">Total</th>
                                            <th className="px-4 py-3 font-bold text-slate-700 text-center">Grade</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {students.map(sc => (
                                            <tr key={sc.id} className="hover:bg-slate-50 transition-colors">
                                                <td className="px-4 py-3">
                                                    <p className="font-bold text-slate-800">{sc.student?.user?.name}</p>
                                                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">Code: {sc.student?.code || 'N/A'}</p>
                                                </td>
                                                {gradeComponents.map(gc => {
                                                    const key = `${sc.id}_${gc.id}`;
                                                    const isEdit = gradeEdits[key] !== undefined;
                                                    const val = isEdit ? gradeEdits[key] : getExistingGrade(sc, gc.id);
                                                    return (
                                                        <td key={gc.id} className="px-4 py-3 text-center">
                                                            <input type="number" min="0" max={gc.max_score} value={val}
                                                                onChange={e => handleGradeInput(sc.id, gc.id, e.target.value)}
                                                                className={`w-20 text-center px-2 py-1.5 rounded-lg border text-sm font-medium focus:outline-none focus:ring-2 ${isEdit ? 'border-amber-400 focus:ring-amber-200 bg-amber-50' : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'}`} />
                                                        </td>
                                                    );
                                                })}
                                                <td className="px-4 py-3 text-center"><span className="font-bold text-slate-800">{sc.total_score || '-'}</span></td>
                                                <td className="px-4 py-3 text-center">
                                                    <span className={`inline-flex items-center justify-center w-8 h-8 rounded-lg font-extrabold ${
                                                        !sc.letter_grade ? 'bg-slate-100 text-slate-400' :
                                                        sc.letter_grade.startsWith('A') ? 'bg-emerald-100 text-emerald-700' :
                                                        sc.letter_grade.startsWith('B') ? 'bg-blue-100 text-blue-700' :
                                                        sc.letter_grade.startsWith('C') ? 'bg-amber-100 text-amber-700' :
                                                        'bg-red-100 text-red-700'
                                                    }`}>{sc.letter_grade || '-'}</span>
                                                </td>
                                            </tr>
                                        ))}
                                        {students.length === 0 && (
                                            <tr><td colSpan={gradeComponents.length + 3} className="text-center py-12 text-slate-500 font-medium">No students enrolled in this course section yet.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* ─── Grade Components Tab ─── */}
                {activeTab === 'components' && (
                    <div className="p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 className="text-lg font-bold text-slate-800">Assigned Components</h3>
                                <p className="text-sm text-slate-500">Define how the final grade is calculated. Total weight must equal 100%.</p>
                            </div>
                            <button onClick={() => { setEditingComponent(null); setComponentForm({ name: '', type: 'midterm', max_score: 100, weight_percentage: 20 }); setComponentModalOpen(true); }}
                                className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-slate-800 transition-colors">
                                <Plus size={16} /> Add Component
                            </button>
                        </div>
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mb-6">
                            {gradeComponents.map(gc => (
                                <div key={gc.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:shadow-md transition-all group relative">
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <h4 className="font-bold text-slate-800">{gc.name}</h4>
                                            <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase tracking-wider border border-indigo-100">{gc.type.replace('_', ' ')}</span>
                                        </div>
                                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => { setEditingComponent(gc); setComponentForm({ ...gc }); setComponentModalOpen(true); }} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"><Edit2 size={14} /></button>
                                            <button onClick={() => setDeleteComponentOpen(gc)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={14} /></button>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-end mt-4">
                                        <div><p className="text-xs text-slate-400 font-medium">Max Score</p><p className="font-bold text-slate-700">{gc.max_score}</p></div>
                                        <div className="text-right"><p className="text-xs text-slate-400 font-medium">Weight</p><p className="font-bold text-indigo-600 text-lg">{gc.weight_percentage}%</p></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className={`p-4 rounded-xl flex items-center justify-between border ${totalWeight === 100 ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-amber-50 border-amber-200 text-amber-800'}`}>
                            <div className="flex items-center gap-3">
                                <AlertCircle size={20} className={totalWeight === 100 ? 'text-emerald-500' : 'text-amber-500'} />
                                <div>
                                    <p className="font-bold">Total Grading Weight</p>
                                    <p className="text-xs opacity-80">{totalWeight === 100 ? 'Weights are perfectly balanced.' : 'Total weights should sum up to exactly 100%.'}</p>
                                </div>
                            </div>
                            <span className="text-2xl font-black">{totalWeight}%</span>
                        </div>
                    </div>
                )}

                {/* ─── Course Materials Tab ─── */}
                {activeTab === 'materials' && (
                    <div className="p-6">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h3 className="text-lg font-bold text-slate-800">Course Materials</h3>
                                <p className="text-sm text-slate-500">Upload lectures, assignments, notes, and other resources for your students.</p>
                            </div>
                            <button onClick={() => { setMaterialName(''); setSelectedFile(null); setUploadModalOpen(true); }}
                                className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all hover:-translate-y-0.5">
                                <Upload size={16} /> Upload Material
                            </button>
                        </div>

                        {materials.length === 0 ? (
                            <div className="py-16 text-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/50">
                                <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center mx-auto mb-4">
                                    <Paperclip size={28} className="text-indigo-400" />
                                </div>
                                <p className="text-slate-600 font-semibold text-lg">No materials uploaded yet</p>
                                <p className="text-slate-400 text-sm mt-1 max-w-md mx-auto">Upload lecture slides, assignments, lab manuals, and other resources.</p>
                                <button onClick={() => { setMaterialName(''); setSelectedFile(null); setUploadModalOpen(true); }}
                                    className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors text-sm">
                                    <Upload size={16} /> Upload First Material
                                </button>
                            </div>
                        ) : (
                            <div className="grid gap-3">
                                {materials.map(mat => {
                                    const media = mat.media?.[0];
                                    const mime = media?.mime_type || 'application/octet-stream';
                                    return (
                                        <div key={mat.id} className={`group flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r border hover:shadow-md transition-all ${getFileColor(mime)}`}>
                                            <div className="w-12 h-12 rounded-xl bg-white flex items-center justify-center shadow-sm shrink-0">
                                                {getFileIcon(mime)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-bold text-slate-800 truncate">{mat.material_name}</p>
                                                <div className="flex items-center gap-3 mt-1">
                                                    {media && (
                                                        <>
                                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{media.file_name.split('.').pop()}</span>
                                                            <span className="w-1 h-1 rounded-full bg-slate-300" />
                                                            <span className="text-[10px] font-medium text-slate-400">{formatBytes(media.size)}</span>
                                                        </>
                                                    )}
                                                    <span className="w-1 h-1 rounded-full bg-slate-300" />
                                                    <span className="text-[10px] font-medium text-slate-400">
                                                        {mat.created_at ? parseBackendDate(mat.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                {media?.original_url && (
                                                    <a href={media.original_url} target="_blank" rel="noopener noreferrer" className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-lg transition-colors" title="Download">
                                                        <Download size={16} />
                                                    </a>
                                                )}
                                                <button onClick={() => setDeletingMaterial(mat)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-white rounded-lg transition-colors" title="Delete">
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* ─── Attendance Tab ─── */}
                {activeTab === 'attendance' && (
                    <div className="p-6 space-y-8">
                        {/* Generate QR Section */}
                        <div className="bg-gradient-to-br from-indigo-50 via-violet-50 to-purple-50 rounded-2xl border border-indigo-100 p-6">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                                        <QrCode size={22} />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-800">QR Code Attendance</h3>
                                        <p className="text-sm text-slate-500">Generate a QR code for students to scan and record attendance.</p>
                                    </div>
                                </div>
                                {!activeQR && (
                                    <div className="flex items-center gap-3">
                                        <div className="flex items-center gap-2 bg-white rounded-xl px-3 py-2 border border-slate-200">
                                            <Timer size={16} className="text-slate-400" />
                                            <select value={qrDuration} onChange={e => setQrDuration(Number(e.target.value))}
                                                className="bg-transparent text-sm font-medium text-slate-700 outline-none cursor-pointer">
                                                <option value={30}>30 min</option>
                                                <option value={60}>1 hour</option>
                                                <option value={120}>2 hours</option>
                                                <option value={180}>3 hours</option>
                                                <option value={240}>4 hours</option>
                                            </select>
                                        </div>
                                        <button onClick={handleGenerateQR} disabled={generatingQR}
                                            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white text-sm font-bold rounded-xl hover:shadow-lg hover:shadow-indigo-200 transition-all hover:-translate-y-0.5 disabled:opacity-50">
                                            {generatingQR ? <Loader2 size={16} className="animate-spin" /> : <QrCode size={16} />}
                                            {generatingQR ? 'Generating...' : 'Start Session'}
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Active QR Display */}
                            {activeQR && (
                                <div className="flex flex-col items-center gap-6 py-4">
                                    <div className="bg-white p-6 rounded-3xl shadow-xl shadow-indigo-100 border border-indigo-100">
                                        <QRCode value={activeQR.token} size={280} level="H" />
                                    </div>
                                    <div className="text-center space-y-2">
                                        <p className="text-slate-800 font-bold text-lg">Show this QR code to your students</p>
                                        <p className="text-sm text-slate-500 flex items-center justify-center gap-2">
                                            <CalendarDays size={14} className="text-indigo-500" />
                                            {parseBackendDate(activeQR.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                                        </p>
                                        <p className="text-sm text-slate-500 flex items-center justify-center gap-2">
                                            <Timer size={14} className="text-amber-500" />
                                            Expires at {parseBackendDate(activeQR.expires_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-100 text-indigo-700 text-sm font-bold mt-2">
                                            <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                                            QR refreshes in {Math.floor(qrCountdown / 60)}:{String(qrCountdown % 60).padStart(2, '0')}
                                        </div>
                                        <p className="text-xs text-slate-400">Code rotates every 2 minutes for security</p>
                                    </div>
                                    <button onClick={() => setActiveQR(null)}
                                        className="px-5 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-white font-medium text-sm transition-colors">
                                        Close QR Code
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Session History */}
                        <div>
                            <h3 className="text-lg font-bold text-slate-800 mb-1">Session History</h3>
                            <p className="text-sm text-slate-500 mb-4">View past attendance sessions and who attended.</p>

                            {attendanceSessions.length === 0 ? (
                                <div className="py-12 text-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50">
                                    <QrCode size={32} className="mx-auto text-slate-300 mb-3" />
                                    <p className="text-slate-500 font-medium">No attendance sessions yet.</p>
                                    <p className="text-sm text-slate-400 mt-1">Generate your first QR code above to start tracking.</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="bg-slate-50 border-y border-slate-200">
                                                <th className="px-4 py-3 font-bold text-slate-700">Date</th>
                                                <th className="px-4 py-3 font-bold text-slate-700 text-center">Students Attended</th>
                                                <th className="px-4 py-3 font-bold text-slate-700">Expires At</th>
                                                <th className="px-4 py-3 font-bold text-slate-700 text-center">Status</th>
                                                <th className="px-4 py-3 font-bold text-slate-700 text-center">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {attendanceSessions.map(session => {
                                                const expired = session.expires_at && parseBackendDate(session.expires_at) < new Date();
                                                return (
                                                    <tr key={session.id} className="hover:bg-slate-50 transition-colors">
                                                        <td className="px-4 py-3 font-medium text-slate-800">
                                                            {parseBackendDate(session.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                                                        </td>
                                                        <td className="px-4 py-3 text-center">
                                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 font-bold text-xs">
                                                                <Users size={12} /> {session.attendances_count ?? '—'}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 text-slate-500 text-xs">
                                                            {session.expires_at ? parseBackendDate(session.expires_at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}
                                                        </td>
                                                        <td className="px-4 py-3 text-center">
                                                            {expired ? (
                                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 text-xs font-bold">Expired</span>
                                                            ) : (
                                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                                                                    <CheckCircle2 size={12} /> Active
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="px-4 py-3 text-center">
                                                            <div className="flex items-center justify-center gap-1">
                                                                <button onClick={() => handleViewSessionDetails(session)}
                                                                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" title="View Details">
                                                                    <Eye size={16} />
                                                                </button>
                                                                {!expired && (
                                                                    <button onClick={() => setActiveQR(session)}
                                                                        className="p-2 text-slate-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors" title="Show QR">
                                                                        <QrCode size={16} />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* ═══════════════ MODALS ═══════════════ */}

            {/* Grade Component Modal */}
            <Modal isOpen={componentModalOpen} onClose={() => setComponentModalOpen(false)} title={editingComponent ? 'Edit Grade Component' : 'New Grade Component'}>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Component Name</label>
                        <input type="text" value={componentForm.name || ''} onChange={e => setComponentForm({ ...componentForm, name: e.target.value })}
                            placeholder="e.g. Midterm 1" className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                        <select value={componentForm.type || 'midterm'} onChange={e => setComponentForm({ ...componentForm, type: e.target.value as GradeComponent['type'] })}
                            className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500">
                            <option value="final_exam">Final Exam</option>
                            <option value="midterm">Midterm</option>
                            <option value="quiz">Quiz</option>
                            <option value="assignment">Assignment</option>
                            <option value="participation">Participation</option>
                            <option value="lab_exam">Lab Exam</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Max Score</label>
                            <input type="number" value={componentForm.max_score || ''} onChange={e => setComponentForm({ ...componentForm, max_score: Number(e.target.value) })}
                                className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Weight (%)</label>
                            <input type="number" value={componentForm.weight_percentage || ''} onChange={e => setComponentForm({ ...componentForm, weight_percentage: Number(e.target.value) })}
                                className="w-full px-3 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500" />
                        </div>
                    </div>
                    <div className="pt-4 flex justify-end gap-3 border-t">
                        <button onClick={() => setComponentModalOpen(false)} className="px-4 py-2 border text-slate-600 rounded-lg hover:bg-slate-50 font-medium text-sm">Cancel</button>
                        <button onClick={handleComponentSave} disabled={saving} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium text-sm transition-colors disabled:opacity-50">
                            {saving ? 'Saving...' : 'Save Component'}
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Upload Material Modal */}
            <Modal isOpen={uploadModalOpen} onClose={() => setUploadModalOpen(false)} title="Upload Course Material">
                <div className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Material Name</label>
                        <input type="text" value={materialName} onChange={e => setMaterialName(e.target.value)}
                            placeholder="e.g. Lecture 5 - Data Structures" className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">File</label>
                        <div
                            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                            onDragLeave={() => setDragOver(false)}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                            className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
                                dragOver ? 'border-indigo-400 bg-indigo-50 scale-[1.01]' : selectedFile ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 bg-slate-50/50 hover:border-indigo-300 hover:bg-indigo-50/30'
                            }`}
                        >
                            <input ref={fileInputRef} type="file" className="hidden"
                                onChange={e => { if (e.target.files?.[0]) handleFileSelect(e.target.files[0]); }} />

                            {selectedFile ? (
                                <div className="flex flex-col items-center gap-2">
                                    <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center">
                                        {getFileIcon(selectedFile.type)}
                                    </div>
                                    <p className="font-bold text-slate-800 text-sm">{selectedFile.name}</p>
                                    <p className="text-xs text-slate-400">{formatBytes(selectedFile.size)}</p>
                                    <button onClick={e => { e.stopPropagation(); setSelectedFile(null); }} className="mt-1 text-xs text-red-500 hover:text-red-700 font-semibold flex items-center gap-1">
                                        <X size={12} /> Remove
                                    </button>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-3">
                                    <div className="w-14 h-14 rounded-2xl bg-indigo-100 flex items-center justify-center">
                                        <Upload size={24} className="text-indigo-500" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-slate-700 text-sm">Drag & drop your file here</p>
                                        <p className="text-xs text-slate-400 mt-1">or <span className="text-indigo-600 font-semibold">browse</span> to choose a file</p>
                                    </div>
                                    <p className="text-[10px] text-slate-400 mt-1">PDF, DOCX, PPTX, Images, Videos — up to 50MB</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                        <button onClick={() => setUploadModalOpen(false)} className="px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 font-medium text-sm">Cancel</button>
                        <button onClick={handleUpload} disabled={uploading || !selectedFile || !materialName.trim()}
                            className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 text-white rounded-xl font-semibold text-sm hover:shadow-lg hover:shadow-indigo-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
                            {uploading ? (
                                <><Loader2 size={16} className="animate-spin" /> Uploading...</>
                            ) : (
                                <><Upload size={16} /> Upload Material</>
                            )}
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Confirm Dialogs */}
            <ConfirmDialog isOpen={!!deleteComponentOpen} onClose={() => setDeleteComponentOpen(null)} onConfirm={handleComponentDelete}
                title="Delete Grade Component" message={`Are you sure you want to delete '${deleteComponentOpen?.name}'? This may orphan associated grades.`} />

            <ConfirmDialog isOpen={!!deletingMaterial} onClose={() => setDeletingMaterial(null)} onConfirm={handleDeleteMaterial}
                title="Delete Material" message={`Are you sure you want to delete '${deletingMaterial?.material_name}'? The file will be permanently removed.`} />

            {/* Attendance Session Details Modal */}
            <Modal isOpen={!!viewingSession} onClose={() => { setViewingSession(null); setSessionRecords([]); }} title={`Attendance — ${viewingSession ? new Date(viewingSession.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : ''}`}>
                <div className="space-y-4">
                    {loadingRecords ? (
                        <div className="flex items-center justify-center py-8">
                            <Loader2 size={24} className="animate-spin text-indigo-500" />
                        </div>
                    ) : sessionRecords.length === 0 ? (
                        <div className="py-8 text-center text-slate-500 font-medium">
                            No students have scanned this QR code yet.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="bg-slate-50 border-y border-slate-200">
                                        <th className="px-4 py-3 font-bold text-slate-700">#</th>
                                        <th className="px-4 py-3 font-bold text-slate-700">Student Name</th>
                                        <th className="px-4 py-3 font-bold text-slate-700 text-center">Status</th>
                                        <th className="px-4 py-3 font-bold text-slate-700">Time</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {sessionRecords.map((rec, i) => (
                                        <tr key={rec.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-4 py-3 text-slate-500 font-medium">{i + 1}</td>
                                            <td className="px-4 py-3">
                                                <p className="font-bold text-slate-800">{rec.student?.user?.name || `Student`}</p>
                                                <p className="text-[10px] text-slate-400 font-mono mt-0.5">Code: {rec.student?.code || 'N/A'}</p>
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                                                    rec.status === 'present' ? 'bg-emerald-50 text-emerald-700' :
                                                    rec.status === 'late' ? 'bg-amber-50 text-amber-700' :
                                                    rec.status === 'excused' ? 'bg-blue-50 text-blue-700' :
                                                    'bg-red-50 text-red-700'
                                                }`}>
                                                    {rec.status === 'present' && <CheckCircle2 size={12} />}
                                                    {rec.status.charAt(0).toUpperCase() + rec.status.slice(1)}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-slate-500 text-xs">
                                                {rec.created_at ? new Date(rec.created_at).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '—'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <div className="pt-3 border-t flex items-center justify-between">
                        <p className="text-sm text-slate-500 font-medium">Total: <span className="font-bold text-slate-800">{sessionRecords.length}</span> students</p>
                        <button onClick={() => { setViewingSession(null); setSessionRecords([]); }}
                            className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 font-medium text-sm">Close</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
