import { useState, useEffect } from 'react';
import semesterService from '@/services/semesterService';
import type { Semester } from '@/types/database';
import { Search, Eye, Edit2, Trash2, CheckCircle2, XCircle, Clock, AlertCircle } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

interface Request { id: string; student: string; studentId: string; course: string; type: string; reason: string; submittedDate: string; status: string; }

const INITIAL: Request[] = [
    { id: 'RRQ-001', student: 'Alice Johnson', studentId: 'STU-001', course: 'CS501 - Adv. ML', type: 'Prerequisite Override', reason: 'Completed equivalent at transfer school', submittedDate: 'Mar 1, 2026', status: 'Pending' },
    { id: 'RRQ-002', student: 'Bob Martinez', studentId: 'STU-014', course: 'ENG205 - Thermodynamics', type: 'Credit Overload', reason: 'Graduating this semester, need 21 credits', submittedDate: 'Mar 2, 2026', status: 'Approved' },
    { id: 'RRQ-003', student: 'Carol Davis', studentId: 'STU-023', course: 'BIO305 - Genetics', type: 'Late Registration', reason: 'Was on waitlist, spot opened up', submittedDate: 'Mar 3, 2026', status: 'Pending' },
    { id: 'RRQ-004', student: 'David Lee', studentId: 'STU-007', course: 'MA201 - Linear Algebra', type: 'Section Change', reason: 'Schedule conflict with work', submittedDate: 'Mar 3, 2026', status: 'Denied' },
    { id: 'RRQ-005', student: 'Emma Wilson', studentId: 'STU-041', course: 'CS101 - Intro to CS', type: 'Course Drop', reason: 'Medical leave for the semester', submittedDate: 'Mar 4, 2026', status: 'Approved' },
    { id: 'RRQ-006', student: 'Frank Thompson', studentId: 'STU-055', course: 'PHY301 - Quantum Mech.', type: 'Prerequisite Override', reason: 'Self-studied the material', submittedDate: 'Mar 5, 2026', status: 'Pending' },
];

const empty: Request = { id: '', student: '', studentId: '', course: '', type: 'Late Registration', reason: '', submittedDate: '', status: 'Pending' };

export function RegistrationRequests() {
    const [data, setData] = useState<Request[]>(INITIAL);
    const [searchTerm, setSearchTerm] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [editing, setEditing] = useState<Request | null>(null);
    const [viewing, setViewing] = useState<Request | null>(null);
    const [deleting, setDeleting] = useState<Request | null>(null);
    const [form, setForm] = useState<Request>(empty);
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

    // Filter logic currently ignores selectedSemester as it's mock data, 
    // but the dropdown is ready for integration.
    const filtered = data.filter(r => [r.student, r.studentId, r.course, r.type, r.status].some(f => f.toLowerCase().includes(searchTerm.toLowerCase())));

    const openEdit = (r: Request) => { setEditing(r); setForm({ ...r }); setModalOpen(true); };
    const openView = (r: Request) => { setViewing(r); setViewOpen(true); };
    const openDelete = (r: Request) => { setDeleting(r); setDeleteOpen(true); };
    const handleSave = () => { if (editing) setData(p => p.map(r => r.id === editing.id ? form : r)); setModalOpen(false); };
    const handleDelete = () => { if (deleting) setData(p => p.filter(r => r.id !== deleting.id)); setDeleteOpen(false); };
    const updateStatus = (id: string, status: string) => setData(p => p.map(r => r.id === id ? { ...r, status } : r));

    const pending = data.filter(r => r.status === 'Pending').length;
    const approved = data.filter(r => r.status === 'Approved').length;
    const denied = data.filter(r => r.status === 'Denied').length;

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div><h1 className="text-2xl font-bold text-slate-800 tracking-tight">Registration Requests</h1><p className="text-slate-500 text-sm mt-1">Review and process registration override and exception requests.</p></div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 shadow-sm"><div className="flex items-center gap-2"><Clock size={18} className="text-amber-600" /><span className="text-sm font-medium text-amber-700">Pending</span></div><div className="text-2xl font-bold text-amber-800 mt-1">{pending}</div></div>
                <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 shadow-sm"><div className="flex items-center gap-2"><CheckCircle2 size={18} className="text-emerald-600" /><span className="text-sm font-medium text-emerald-700">Approved</span></div><div className="text-2xl font-bold text-emerald-800 mt-1">{approved}</div></div>
                <div className="bg-red-50 p-4 rounded-xl border border-red-100 shadow-sm"><div className="flex items-center gap-2"><XCircle size={18} className="text-red-600" /><span className="text-sm font-medium text-red-700">Denied</span></div><div className="text-2xl font-bold text-red-800 mt-1">{denied}</div></div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col sm:flex-row gap-4 justify-between items-center">
                <div className="relative w-full sm:max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="text" placeholder="Search requests..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none" />
                </div>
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
                        <thead className="bg-slate-50/50 text-slate-500 font-medium border-b border-slate-200"><tr><th className="px-6 py-4">Student</th><th className="px-6 py-4">Course</th><th className="px-6 py-4">Type</th><th className="px-6 py-4">Date</th><th className="px-6 py-4">Status</th><th className="px-6 py-4 text-right">Actions</th></tr></thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.map((r) => (
                                <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4"><div className="text-slate-800 font-medium">{r.student}</div><div className="text-slate-400 text-xs mt-0.5">{r.studentId}</div></td>
                                    <td className="px-6 py-4 font-medium text-slate-700">{r.course}</td>
                                    <td className="px-6 py-4"><span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-xs font-medium">{r.type}</span></td>
                                    <td className="px-6 py-4 text-slate-500 text-xs">{r.submittedDate}</td>
                                    <td className="px-6 py-4"><span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${r.status === 'Approved' ? 'bg-emerald-100 text-emerald-700' : r.status === 'Denied' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{r.status}</span></td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            {r.status === 'Pending' && <>
                                                <button onClick={() => updateStatus(r.id, 'Approved')} className="p-1.5 text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-md transition-colors" title="Approve"><CheckCircle2 size={16} /></button>
                                                <button onClick={() => updateStatus(r.id, 'Denied')} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" title="Deny"><XCircle size={16} /></button>
                                            </>}
                                            <button onClick={() => openView(r)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Eye size={16} /></button>
                                            <button onClick={() => openEdit(r)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Edit2 size={16} /></button>
                                            <button onClick={() => openDelete(r)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400">No requests found.</td></tr>}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Edit Request">
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Student</label><input type="text" value={form.student} onChange={e => setForm({ ...form, student: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Student ID</label><input type="text" value={form.studentId} onChange={e => setForm({ ...form, studentId: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                    </div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Course</label><input type="text" value={form.course} onChange={e => setForm({ ...form, course: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Type</label><select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-indigo-500 outline-none"><option>Prerequisite Override</option><option>Credit Overload</option><option>Late Registration</option><option>Section Change</option><option>Course Drop</option></select></div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Status</label><select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-indigo-500 outline-none"><option>Pending</option><option>Approved</option><option>Denied</option></select></div>
                    </div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Reason</label><textarea value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} rows={3} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none resize-none" /></div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                        <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                        <button onClick={handleSave} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 shadow-sm shadow-indigo-200">Save Changes</button>
                    </div>
                </div>
            </Modal>

            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Request Details" size="lg">
                {viewing && <div className="space-y-3">
                    {Object.entries({ ID: viewing.id, Student: viewing.student, 'Student ID': viewing.studentId, Course: viewing.course, Type: viewing.type, Status: viewing.status, 'Submitted Date': viewing.submittedDate }).map(([k, v]) => (<div key={k} className="flex justify-between py-2 border-b border-slate-100"><span className="text-sm text-slate-500">{k}</span><span className="text-sm font-medium text-slate-800">{v}</span></div>))}
                    <div className="pt-2"><span className="text-sm text-slate-500">Reason</span><p className="text-sm text-slate-800 mt-1 bg-slate-50 rounded-lg p-3">{viewing.reason}</p></div>
                </div>}
            </Modal>

            <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete} title="Delete Request?" message={`Remove request "${deleting?.id}" from ${deleting?.student}?`} />
        </div>
    );
}
