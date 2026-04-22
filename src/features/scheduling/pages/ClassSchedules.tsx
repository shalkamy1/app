import { useState, useEffect } from 'react';
import semesterService from '@/services/semesterService';
import type { Semester } from '@/types/database';
import { Search, Plus, Eye, Edit2, Trash2, Filter, Download } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

interface Schedule { id: string; course: string; section: string; instructor: string; day: string; time: string; room: string; type: string; }

const INITIAL: Schedule[] = [
    { id: 'SCH-001', course: 'CS101 - Intro to CS', section: 'A', instructor: 'Dr. Sarah Williams', day: 'Mon, Wed, Fri', time: '9:00 - 9:50 AM', room: 'SCI-201', type: 'Lecture' },
    { id: 'SCH-002', course: 'CS101 - Intro to CS', section: 'B', instructor: 'Dr. Ahmed Hassan', day: 'Tue, Thu', time: '10:30 - 11:45 AM', room: 'SCI-305', type: 'Lecture' },
    { id: 'SCH-003', course: 'MA201 - Linear Algebra', section: 'A', instructor: 'Prof. Lisa Park', day: 'Mon, Wed, Fri', time: '11:00 - 11:50 AM', room: 'MATH-101', type: 'Lecture' },
    { id: 'SCH-004', course: 'PHY301 - Quantum Mech.', section: 'A', instructor: 'Dr. Maria Garcia', day: 'Tue, Thu', time: '2:00 - 3:15 PM', room: 'SCI-410', type: 'Lecture' },
    { id: 'SCH-005', course: 'CS201 - Data Structures', section: 'LAB', instructor: 'TA Mark Johnson', day: 'Friday', time: '3:00 - 4:50 PM', room: 'CS-LAB2', type: 'Lab' },
    { id: 'SCH-006', course: 'BIO105 - General Bio', section: 'A', instructor: 'Prof. Robert Chen', day: 'Mon, Wed, Fri', time: '1:00 - 1:50 PM', room: 'BIO-201', type: 'Lecture' },
];

const empty: Schedule = { id: '', course: '', section: '', instructor: '', day: '', time: '', room: '', type: 'Lecture' };

export function ClassSchedules() {
    const [data, setData] = useState<Schedule[]>(INITIAL);
    const [searchTerm, setSearchTerm] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [editing, setEditing] = useState<Schedule | null>(null);
    const [viewing, setViewing] = useState<Schedule | null>(null);
    const [deleting, setDeleting] = useState<Schedule | null>(null);
    const [form, setForm] = useState<Schedule>(empty);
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

    const filtered = data.filter(s => [s.course, s.instructor, s.room, s.day].some(f => f.toLowerCase().includes(searchTerm.toLowerCase())));

    const openAdd = () => { setEditing(null); setForm({ ...empty, id: `SCH-${String(data.length + 1).padStart(3, '0')}` }); setModalOpen(true); };
    const openEdit = (s: Schedule) => { setEditing(s); setForm({ ...s }); setModalOpen(true); };
    const openView = (s: Schedule) => { setViewing(s); setViewOpen(true); };
    const openDelete = (s: Schedule) => { setDeleting(s); setDeleteOpen(true); };
    const handleSave = () => { if (editing) { setData(p => p.map(s => s.id === editing.id ? form : s)); } else { setData(p => [...p, form]); } setModalOpen(false); };
    const handleDelete = () => { if (deleting) setData(p => p.filter(s => s.id !== deleting.id)); setDeleteOpen(false); };

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div><h1 className="text-2xl font-bold text-slate-800 tracking-tight">Class Schedules</h1><p className="text-slate-500 text-sm mt-1">View and manage all class schedules, times, and room assignments.</p></div>
                <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 w-fit"><Plus size={16} /> Add Schedule</button>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col sm:flex-row gap-4 justify-between items-center">
                <div className="relative w-full sm:max-w-md"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><input type="text" placeholder="Search schedules..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none" /></div>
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
                        <thead className="bg-slate-50/50 text-slate-500 font-medium border-b border-slate-200"><tr><th className="px-6 py-4">Course</th><th className="px-6 py-4">Section</th><th className="px-6 py-4">Instructor</th><th className="px-6 py-4">Day(s)</th><th className="px-6 py-4">Time</th><th className="px-6 py-4">Room</th><th className="px-6 py-4">Type</th><th className="px-6 py-4 text-right">Actions</th></tr></thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.map((s) => (
                                <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4 font-medium text-slate-800">{s.course}</td>
                                    <td className="px-6 py-4"><span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-xs font-bold">{s.section}</span></td>
                                    <td className="px-6 py-4 text-slate-700">{s.instructor}</td>
                                    <td className="px-6 py-4 text-slate-600">{s.day}</td>
                                    <td className="px-6 py-4 font-mono text-xs text-slate-600">{s.time}</td>
                                    <td className="px-6 py-4"><span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-xs font-mono">{s.room}</span></td>
                                    <td className="px-6 py-4"><span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${s.type === 'Lab' ? 'bg-violet-100 text-violet-700' : 'bg-blue-100 text-blue-700'}`}>{s.type}</span></td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button onClick={() => openView(s)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Eye size={16} /></button>
                                            <button onClick={() => openEdit(s)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Edit2 size={16} /></button>
                                            <button onClick={() => openDelete(s)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && <tr><td colSpan={8} className="px-6 py-12 text-center text-slate-400">No schedules found.</td></tr>}
                        </tbody>
                    </table>
                </div>
            </div>
            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Schedule' : 'Add Schedule'}>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Course</label><input type="text" value={form.course} onChange={e => setForm({ ...form, course: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Section</label><input type="text" value={form.section} onChange={e => setForm({ ...form, section: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                    </div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Instructor</label><input type="text" value={form.instructor} onChange={e => setForm({ ...form, instructor: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Day(s)</label><input type="text" value={form.day} onChange={e => setForm({ ...form, day: e.target.value })} placeholder="e.g. Mon, Wed, Fri" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Time</label><input type="text" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} placeholder="e.g. 9:00-9:50 AM" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Room</label><input type="text" value={form.room} onChange={e => setForm({ ...form, room: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Type</label><select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-indigo-500 outline-none"><option>Lecture</option><option>Lab</option><option>Seminar</option><option>Tutorial</option></select></div>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                        <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                        <button onClick={handleSave} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 shadow-sm shadow-indigo-200">{editing ? 'Save Changes' : 'Add Schedule'}</button>
                    </div>
                </div>
            </Modal>
            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Schedule Details">
                {viewing && <div className="space-y-3">{Object.entries({ ID: viewing.id, Course: viewing.course, Section: viewing.section, Instructor: viewing.instructor, 'Day(s)': viewing.day, Time: viewing.time, Room: viewing.room, Type: viewing.type }).map(([k, v]) => (<div key={k} className="flex justify-between py-2 border-b border-slate-100 last:border-0"><span className="text-sm text-slate-500">{k}</span><span className="text-sm font-medium text-slate-800">{v}</span></div>))}</div>}
            </Modal>
            <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete} title="Delete Schedule?" message={`Remove schedule for "${deleting?.course}" (${deleting?.section})?`} />
        </div>
    );
}
