import { useState, useEffect } from 'react';
import semesterService from '@/services/semesterService';
import type { Semester } from '@/types/database';
import { Search, Eye, Edit2, Trash2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

interface Conflict { id: string; student: string; studentId: string; course1: string; course2: string; day: string; time1: string; time2: string; severity: string; status: string; }

const INITIAL: Conflict[] = [
    { id: 'CON-001', student: 'Michael Brown', studentId: 'STU-005', course1: 'CS201 - Data Structures', course2: 'MA201 - Linear Algebra', day: 'Monday', time1: '10:00-10:50 AM', time2: '10:30-11:45 AM', severity: 'High', status: 'Unresolved' },
    { id: 'CON-002', student: 'Grace Kim', studentId: 'STU-032', course1: 'PHY101 - Mechanics', course2: 'CHM101 - Gen Chemistry', day: 'Wednesday', time1: '2:00-3:15 PM', time2: '2:30-3:20 PM', severity: 'High', status: 'Unresolved' },
    { id: 'CON-003', student: 'Henry Park', studentId: 'STU-028', course1: 'BIO105 - General Bio', course2: 'ENG205 - Thermodynamics', day: 'Friday', time1: '9:00-9:50 AM', time2: '9:30-10:45 AM', severity: 'Medium', status: 'Unresolved' },
    { id: 'CON-004', student: 'Alice Johnson', studentId: 'STU-001', course1: 'CS301 - Algorithms', course2: 'CS501 - Adv. ML', day: 'Tuesday', time1: '1:00-2:15 PM', time2: '1:30-2:45 PM', severity: 'Low', status: 'Resolved' },
];

const empty: Conflict = { id: '', student: '', studentId: '', course1: '', course2: '', day: '', time1: '', time2: '', severity: 'Medium', status: 'Unresolved' };

export function ScheduleConflicts() {
    const [data, setData] = useState<Conflict[]>(INITIAL);
    const [searchTerm, setSearchTerm] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [editing, setEditing] = useState<Conflict | null>(null);
    const [viewing, setViewing] = useState<Conflict | null>(null);
    const [deleting, setDeleting] = useState<Conflict | null>(null);
    const [form, setForm] = useState<Conflict>(empty);
    const [semesters, setSemesters] = useState<Semester[]>([]);
    const [selectedSemester, setSelectedSemester] = useState<number | ''>('');

    useEffect(() => {
        semesterService.getAll().then(data => {
            setSemesters(data);
            const active = data.find(s => s.is_active);
            if (active) setSelectedSemester(active.id);
            else if (data.length > 0) setSelectedSemester(data[0].id);
        }).catch(err => console.error('Failed to load semesters:', err));
    }, []);

    const filtered = data.filter(c => [c.student, c.studentId, c.course1, c.course2, c.status].some(f => f.toLowerCase().includes(searchTerm.toLowerCase())));

    const openEdit = (c: Conflict) => { setEditing(c); setForm({ ...c }); setModalOpen(true); };
    const openView = (c: Conflict) => { setViewing(c); setViewOpen(true); };
    const openDelete = (c: Conflict) => { setDeleting(c); setDeleteOpen(true); };
    const handleSave = () => { if (editing) setData(p => p.map(c => c.id === editing.id ? form : c)); setModalOpen(false); };
    const handleDelete = () => { if (deleting) setData(p => p.filter(c => c.id !== deleting.id)); setDeleteOpen(false); };
    const resolve = (id: string) => setData(p => p.map(c => c.id === id ? { ...c, status: 'Resolved' } : c));

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div><h1 className="text-2xl font-bold text-slate-800 tracking-tight">Schedule Conflicts</h1><p className="text-slate-500 text-sm mt-1">Identify and resolve overlapping course registrations.</p></div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-red-50 p-4 rounded-xl border border-red-100 shadow-sm"><div className="flex items-center gap-2"><AlertTriangle size={18} className="text-red-600" /><span className="text-sm font-medium text-red-700">Unresolved</span></div><div className="text-2xl font-bold text-red-800 mt-1">{data.filter(c => c.status === 'Unresolved').length}</div></div>
                <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 shadow-sm"><div className="flex items-center gap-2"><CheckCircle2 size={18} className="text-emerald-600" /><span className="text-sm font-medium text-emerald-700">Resolved</span></div><div className="text-2xl font-bold text-emerald-800 mt-1">{data.filter(c => c.status === 'Resolved').length}</div></div>
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm"><div className="text-sm font-medium text-slate-500">Total Conflicts</div><div className="text-2xl font-bold text-slate-800 mt-1">{data.length}</div></div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col sm:flex-row gap-4 justify-between items-center">
                <div className="relative w-full sm:max-w-md"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><input type="text" placeholder="Search conflicts..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none" /></div>
                <div className="relative w-full sm:w-auto min-w-[160px]">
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
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/50 text-slate-500 font-medium border-b border-slate-200"><tr><th className="px-6 py-4">Student</th><th className="px-6 py-4">Course 1</th><th className="px-6 py-4">Course 2</th><th className="px-6 py-4">Day</th><th className="px-6 py-4">Severity</th><th className="px-6 py-4">Status</th><th className="px-6 py-4 text-right">Actions</th></tr></thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.map((c) => (
                                <tr key={c.id} className={`hover:bg-slate-50/50 transition-colors ${c.status === 'Unresolved' ? 'bg-red-50/30' : ''}`}>
                                    <td className="px-6 py-4"><div className="text-slate-800 font-medium">{c.student}</div><div className="text-slate-400 text-xs">{c.studentId}</div></td>
                                    <td className="px-6 py-4"><div className="font-medium text-slate-800">{c.course1}</div><div className="text-xs text-slate-500">{c.time1}</div></td>
                                    <td className="px-6 py-4"><div className="font-medium text-slate-800">{c.course2}</div><div className="text-xs text-slate-500">{c.time2}</div></td>
                                    <td className="px-6 py-4 text-slate-700">{c.day}</td>
                                    <td className="px-6 py-4"><span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${c.severity === 'High' ? 'bg-red-100 text-red-700' : c.severity === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>{c.severity}</span></td>
                                    <td className="px-6 py-4"><span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${c.status === 'Resolved' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{c.status}</span></td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            {c.status === 'Unresolved' && <button onClick={() => resolve(c.id)} className="p-1.5 text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-md transition-colors" title="Resolve"><CheckCircle2 size={16} /></button>}
                                            <button onClick={() => openView(c)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Eye size={16} /></button>
                                            <button onClick={() => openEdit(c)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Edit2 size={16} /></button>
                                            <button onClick={() => openDelete(c)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-400">No conflicts found.</td></tr>}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Edit Conflict">
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Course 1</label><input type="text" value={form.course1} onChange={e => setForm({ ...form, course1: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Course 2</label><input type="text" value={form.course2} onChange={e => setForm({ ...form, course2: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Severity</label><select value={form.severity} onChange={e => setForm({ ...form, severity: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-indigo-500 outline-none"><option>High</option><option>Medium</option><option>Low</option></select></div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Status</label><select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-indigo-500 outline-none"><option>Unresolved</option><option>Resolved</option></select></div>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                        <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                        <button onClick={handleSave} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 shadow-sm shadow-indigo-200">Save Changes</button>
                    </div>
                </div>
            </Modal>

            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Conflict Details" size="lg">
                {viewing && <div className="space-y-3">{Object.entries({ ID: viewing.id, Student: viewing.student, 'Student ID': viewing.studentId, 'Course 1': `${viewing.course1} (${viewing.time1})`, 'Course 2': `${viewing.course2} (${viewing.time2})`, Day: viewing.day, Severity: viewing.severity, Status: viewing.status }).map(([k, v]) => (<div key={k} className="flex justify-between py-2 border-b border-slate-100 last:border-0"><span className="text-sm text-slate-500">{k}</span><span className="text-sm font-medium text-slate-800">{v}</span></div>))}</div>}
            </Modal>

            <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete} title="Remove Conflict?" message={`Remove conflict "${deleting?.id}" for ${deleting?.student}?`} />
        </div>
    );
}
