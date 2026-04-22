import { useState } from 'react';
import { Search, Plus, Eye, Edit2, Trash2, Calendar } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

interface CalEvent { id: string; title: string; startDate: string; endDate: string; type: string; description: string; status: string; }

const INITIAL: CalEvent[] = [
    { id: 'EVT-001', title: 'Fall Semester Begins', startDate: 'Aug 25, 2026', endDate: 'Aug 25, 2026', type: 'Academic', description: 'First day of fall semester classes', status: 'Upcoming' },
    { id: 'EVT-002', title: 'Add/Drop Deadline', startDate: 'Sep 5, 2026', endDate: 'Sep 5, 2026', type: 'Registration', description: 'Last day to add or drop courses without penalty', status: 'Upcoming' },
    { id: 'EVT-003', title: 'Midterm Exams', startDate: 'Oct 12, 2026', endDate: 'Oct 16, 2026', type: 'Examination', description: 'Midterm examination week', status: 'Upcoming' },
    { id: 'EVT-004', title: 'Thanksgiving Break', startDate: 'Nov 26, 2026', endDate: 'Nov 28, 2026', type: 'Holiday', description: 'Campus closed for Thanksgiving', status: 'Upcoming' },
    { id: 'EVT-005', title: 'Final Exams', startDate: 'Dec 14, 2026', endDate: 'Dec 19, 2026', type: 'Examination', description: 'Final examination period', status: 'Upcoming' },
    { id: 'EVT-006', title: 'Spring Registration Opens', startDate: 'Nov 1, 2026', endDate: 'Dec 1, 2026', type: 'Registration', description: 'Registration window for spring semester', status: 'Upcoming' },
    { id: 'EVT-007', title: 'Winter Break', startDate: 'Dec 20, 2026', endDate: 'Jan 14, 2027', type: 'Holiday', description: 'Winter break — campus closed', status: 'Upcoming' },
];

const empty: CalEvent = { id: '', title: '', startDate: '', endDate: '', type: 'Academic', description: '', status: 'Upcoming' };

export function AcademicCalendar() {
    const [data, setData] = useState<CalEvent[]>(INITIAL);
    const [searchTerm, setSearchTerm] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [editing, setEditing] = useState<CalEvent | null>(null);
    const [viewing, setViewing] = useState<CalEvent | null>(null);
    const [deleting, setDeleting] = useState<CalEvent | null>(null);
    const [form, setForm] = useState<CalEvent>(empty);

    const filtered = data.filter(e => [e.title, e.type, e.description].some(f => f.toLowerCase().includes(searchTerm.toLowerCase())));

    const openAdd = () => { setEditing(null); setForm({ ...empty, id: `EVT-${String(data.length + 1).padStart(3, '0')}` }); setModalOpen(true); };
    const openEdit = (e: CalEvent) => { setEditing(e); setForm({ ...e }); setModalOpen(true); };
    const openView = (e: CalEvent) => { setViewing(e); setViewOpen(true); };
    const openDelete = (e: CalEvent) => { setDeleting(e); setDeleteOpen(true); };
    const handleSave = () => { if (editing) { setData(p => p.map(e => e.id === editing.id ? form : e)); } else { setData(p => [...p, form]); } setModalOpen(false); };
    const handleDelete = () => { if (deleting) setData(p => p.filter(e => e.id !== deleting.id)); setDeleteOpen(false); };

    const typeColor: Record<string, string> = { Academic: 'bg-indigo-100 text-indigo-700', Registration: 'bg-blue-100 text-blue-700', Examination: 'bg-red-100 text-red-700', Holiday: 'bg-emerald-100 text-emerald-700' };

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div><h1 className="text-2xl font-bold text-slate-800 tracking-tight">Academic Calendar</h1><p className="text-slate-500 text-sm mt-1">Manage key academic dates, deadlines, and events.</p></div>
                <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 w-fit"><Plus size={16} /> Add Event</button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4"><div className="relative w-full sm:max-w-md"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><input type="text" placeholder="Search events..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none" /></div></div>

            <div className="space-y-3">
                {filtered.map((event) => (
                    <div key={event.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between">
                            <div className="flex items-start gap-4">
                                <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg mt-0.5"><Calendar size={20} /></div>
                                <div>
                                    <h3 className="text-base font-semibold text-slate-800">{event.title}</h3>
                                    <p className="text-sm text-slate-500 mt-1">{event.description}</p>
                                    <div className="flex items-center gap-3 mt-2">
                                        <span className="text-xs text-slate-500">{event.startDate}{event.endDate !== event.startDate ? ` — ${event.endDate}` : ''}</span>
                                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${typeColor[event.type] || 'bg-slate-100 text-slate-700'}`}>{event.type}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button onClick={() => openView(event)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Eye size={16} /></button>
                                <button onClick={() => openEdit(event)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Edit2 size={16} /></button>
                                <button onClick={() => openDelete(event)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"><Trash2 size={16} /></button>
                            </div>
                        </div>
                    </div>
                ))}
                {filtered.length === 0 && <div className="text-center text-slate-400 py-12">No events found.</div>}
            </div>

            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Event' : 'Add Event'}>
                <div className="space-y-4">
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Event Title</label><input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label><input type="text" value={form.startDate} onChange={e => setForm({ ...form, startDate: e.target.value })} placeholder="e.g. Aug 25, 2026" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">End Date</label><input type="text" value={form.endDate} onChange={e => setForm({ ...form, endDate: e.target.value })} placeholder="e.g. Aug 25, 2026" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Type</label><select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-indigo-500 outline-none"><option>Academic</option><option>Registration</option><option>Examination</option><option>Holiday</option></select></div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Status</label><select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-indigo-500 outline-none"><option>Upcoming</option><option>Active</option><option>Completed</option></select></div>
                    </div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Description</label><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none resize-none" /></div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                        <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                        <button onClick={handleSave} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 shadow-sm shadow-indigo-200">{editing ? 'Save Changes' : 'Add Event'}</button>
                    </div>
                </div>
            </Modal>

            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Event Details">
                {viewing && <div className="space-y-3">{Object.entries({ ID: viewing.id, Title: viewing.title, 'Start Date': viewing.startDate, 'End Date': viewing.endDate, Type: viewing.type, Status: viewing.status, Description: viewing.description }).map(([k, v]) => (<div key={k} className="flex justify-between py-2 border-b border-slate-100 last:border-0"><span className="text-sm text-slate-500">{k}</span><span className="text-sm font-medium text-slate-800">{v}</span></div>))}</div>}
            </Modal>

            <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete} title="Delete Event?" message={`Remove "${deleting?.title}" from the calendar?`} />
        </div>
    );
}
