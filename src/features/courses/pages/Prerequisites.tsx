import { useState, useEffect } from 'react';
import { Search, Plus, Eye, Edit2, Trash2, CheckSquare, Square } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataPagination } from '@/components/ui/DataPagination';
import courseService from '@/services/courseService';
import type { Course } from '@/types/database';

interface CoursePrereqRow {
    targetCourseId: number;
    targetCourseCode: string;
    targetCourseTitle: string;
    prerequisites: { id: number; code: string; title: string; }[];
}

export function Prerequisites() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    
    // For the UI table
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    const [editing, setEditing] = useState<CoursePrereqRow | null>(null);
    const [viewing, setViewing] = useState<CoursePrereqRow | null>(null);
    const [deleting, setDeleting] = useState<CoursePrereqRow | null>(null);
    
    // Form state: target course and array of prerequisite course IDs
    const [formTargetCourseId, setFormTargetCourseId] = useState<number | ''>('');
    const [formPrereqCourseIds, setFormPrereqCourseIds] = useState<number[]>([]);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const data = await courseService.getAll();
            setCourses(data);
        } catch (error) {
            console.error('Failed to fetch courses:', error);
        } finally {
            setLoading(false);
        }
    };

    // Group prerequisites by course
    const prerequisiteRows: CoursePrereqRow[] = courses
        .filter(course => course.prerequisites && course.prerequisites.length > 0)
        .map(course => ({
            targetCourseId: course.id,
            targetCourseCode: course.code,
            targetCourseTitle: course.title,
            prerequisites: course.prerequisites || []
        }));

    const filtered = prerequisiteRows.filter(p => 
        p.targetCourseCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.targetCourseTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.prerequisites.some(pr => pr.code.toLowerCase().includes(searchTerm.toLowerCase()) || pr.title.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    useEffect(() => { setCurrentPage(1); }, [searchTerm]);

    const openAdd = () => { 
        setEditing(null); 
        setFormTargetCourseId('');
        setFormPrereqCourseIds([]);
        setModalOpen(true); 
    };

    const openEdit = (p: CoursePrereqRow) => { 
        setEditing(p); 
        setFormTargetCourseId(p.targetCourseId);
        setFormPrereqCourseIds(p.prerequisites.map(pr => pr.id));
        setModalOpen(true); 
    };

    const openView = (p: CoursePrereqRow) => { setViewing(p); setViewOpen(true); };
    const openDelete = (p: CoursePrereqRow) => { setDeleting(p); setDeleteOpen(true); };

    const handleSave = async () => {
        if (!formTargetCourseId) return;
        
        setIsSaving(true);
        try {
            await courseService.update(formTargetCourseId as number, {
                prerequisites: formPrereqCourseIds
            });

            await fetchData();
            setModalOpen(false);
        } catch (error) {
            console.error('Failed to save prerequisites:', error);
            alert('Failed to save prerequisites. Please make sure you are not creating a circular dependency.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async () => { 
        if (!deleting) return;
        
        try {
            await courseService.update(deleting.targetCourseId, {
                prerequisites: [] // Sending empty array clears all prerequisites
            });

            await fetchData();
            setDeleteOpen(false);
        } catch (error) {
            console.error('Failed to clear prerequisites:', error);
            alert('Failed to clear prerequisites.');
        }
    };

    const togglePrerequisite = (courseId: number) => {
        if (formPrereqCourseIds.includes(courseId)) {
            setFormPrereqCourseIds(prev => prev.filter(id => id !== courseId));
        } else {
            setFormPrereqCourseIds(prev => [...prev, courseId]);
        }
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div><h1 className="text-2xl font-bold text-slate-800 tracking-tight">Prerequisites</h1><p className="text-slate-500 text-sm mt-1">Manage course dependencies and requirements.</p></div>
                <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 w-fit"><Plus size={16} /> Add Prerequisite</button>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4"><div className="relative w-full sm:max-w-md"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><input type="text" placeholder="Search prerequisites..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none" /></div></div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/50 text-slate-500 font-medium border-b border-slate-200"><tr><th className="px-6 py-4">Target Course</th><th className="px-6 py-4">Prerequisites</th><th className="px-6 py-4 text-right">Actions</th></tr></thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan={3} className="px-6 py-12 text-center text-slate-400">Loading prerequisites...</td></tr>
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan={3} className="px-6 py-12 text-center text-slate-400">No courses with prerequisites found.</td></tr>
                            ) : (
                                filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((p) => (
                                    <tr key={p.targetCourseId} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-slate-800">{p.targetCourseCode} - {p.targetCourseTitle}</td>
                                        <td className="px-6 py-4 text-indigo-700 font-medium">
                                            <div className="flex flex-wrap gap-1.5">
                                                {p.prerequisites.map(pr => `${pr.code} - ${pr.title}`).join(', ')}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button onClick={() => openView(p)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Eye size={16} /></button>
                                                <button onClick={() => openEdit(p)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Edit2 size={16} /></button>
                                                <button onClick={() => openDelete(p)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"><Trash2 size={16} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                {!loading && filtered.length > 0 && (
                    <DataPagination
                        currentPage={currentPage}
                        totalPages={Math.ceil(filtered.length / itemsPerPage)}
                        totalItems={filtered.length}
                        itemsPerPage={itemsPerPage}
                        onPageChange={setCurrentPage}
                    />
                )}
            </div>
            
            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Prerequisites' : 'Add Prerequisites'}>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Target Course</label>
                        <select 
                            value={formTargetCourseId} 
                            onChange={e => setFormTargetCourseId(Number(e.target.value) || '')} 
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none bg-white disabled:bg-slate-50"
                            disabled={!!editing} // Cannot change target course when editing a specific prerequisite relationship
                        >
                            <option value="">Select Target Course...</option>
                            {courses
                                // If adding, only show courses that do not already have prerequisites defined
                                .filter(c => editing ? c.id === formTargetCourseId : !(c.prerequisites && c.prerequisites.length > 0))
                                .map(c => (
                                    <option key={c.id} value={c.id}>{c.code} - {c.title}</option>
                            ))}
                        </select>
                    </div>
                    
                    {formTargetCourseId && (
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Select Prerequisite Courses</label>
                            <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-lg bg-slate-50 divide-y divide-slate-100">
                                {courses
                                    .filter(c => c.id !== formTargetCourseId) // cannot be a prerequisite for itself
                                    .map(c => (
                                        <label key={c.id} className="flex items-center gap-3 p-3 hover:bg-white cursor-pointer transition-colors">
                                            <div className="relative flex items-center justify-center">
                                                <input 
                                                    type="checkbox" 
                                                    className="peer sr-only"
                                                    checked={formPrereqCourseIds.includes(c.id)}
                                                    onChange={() => togglePrerequisite(c.id)}
                                                />
                                                <div className="text-slate-300 peer-checked:text-indigo-600 transition-colors">
                                                    {formPrereqCourseIds.includes(c.id) ? (
                                                        <CheckSquare size={20} className="fill-indigo-50 text-indigo-600" />
                                                    ) : (
                                                        <Square size={20} />
                                                    )}
                                                </div>
                                            </div>
                                            <span className="text-sm text-slate-700 select-none">
                                                <span className="font-medium text-slate-900 mr-2">{c.code}</span>
                                                {c.title}
                                            </span>
                                        </label>
                                ))}
                            </div>
                            <div className="mt-2 flex justify-between items-center px-1">
                                <span className="text-xs text-slate-500">
                                    {formPrereqCourseIds.length} course(s) selected
                                </span>
                                {formPrereqCourseIds.length > 0 && (
                                    <button 
                                        type="button" 
                                        onClick={() => setFormPrereqCourseIds([])}
                                        className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                                    >
                                        Clear Selection
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                    
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 mt-6">
                        <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 disabled:opacity-50" disabled={isSaving}>Cancel</button>
                        <button onClick={handleSave} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 shadow-sm shadow-indigo-200 disabled:opacity-50 flex items-center gap-2" disabled={isSaving || !formTargetCourseId}>
                            {isSaving ? 'Saving...' : editing ? 'Save Changes' : 'Add Prerequisites'}
                        </button>
                    </div>
                </div>
            </Modal>
            
            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Prerequisite Details">
                {viewing && (
                    <div className="space-y-4">
                        <div className="pb-3 border-b border-slate-100">
                            <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold block mb-1">Target Course</span>
                            <span className="text-base font-medium text-slate-900">{viewing.targetCourseCode} - {viewing.targetCourseTitle}</span>
                        </div>
                        <div>
                            <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold block mb-2">Prerequisite Courses</span>
                            <ul className="space-y-2">
                                {viewing.prerequisites.map(pr => (
                                    <li key={pr.id} className="flex items-center gap-2 py-1.5 px-3 bg-indigo-50/50 text-indigo-800 rounded-md text-sm border border-indigo-100/50">
                                        <span className="font-bold">{pr.code}</span>
                                        <span className="text-slate-400 mx-1">—</span>
                                        <span>{pr.title}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}
            </Modal>
            <ConfirmDialog 
                isOpen={deleteOpen} 
                onClose={() => setDeleteOpen(false)} 
                onConfirm={handleDelete} 
                title="Clear All Prerequisites?" 
                message={`Are you sure you want to remove ALL prerequisites for "${deleting?.targetCourseCode} - ${deleting?.targetCourseTitle}"?`} 
            />
        </div>
    );
}

