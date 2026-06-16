import { useState } from 'react';
import { Search, Filter, Download, Plus, Eye, Edit2, Trash2, Mail, Phone } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataPagination } from '@/components/ui/DataPagination';
import { useFormValidation } from '@/hooks/useFormValidation';

interface Instructor { id: string; name: string; email: string; phone: string; department: string; courses: number; status: string; employment_type: string; }

const INITIAL: Instructor[] = [
    { id: 'INS001', name: 'Dr. Sarah Williams', email: 'sarah.w@edu.com', phone: '+1 (555) 234-5678', department: 'Computer Science', courses: 4, status: 'Active', employment_type: 'professor' },
    { id: 'INS002', name: 'Prof. James Anderson', email: 'james.a@edu.com', phone: '+1 (555) 345-6789', department: 'Mathematics', courses: 3, status: 'Active', employment_type: 'professor' },
    { id: 'INS003', name: 'Dr. Maria Garcia', email: 'maria.g@edu.com', phone: '+1 (555) 456-7890', department: 'Physics', courses: 2, status: 'On Leave', employment_type: 'teaching assistant' },
    { id: 'INS004', name: 'Prof. Robert Chen', email: 'robert.c@edu.com', phone: '+1 (555) 567-8901', department: 'Biology', courses: 5, status: 'Active', employment_type: 'professor' },
    { id: 'INS005', name: 'Dr. Emily Thompson', email: 'emily.t@edu.com', phone: '+1 (555) 678-9012', department: 'Chemistry', courses: 3, status: 'Active', employment_type: 'professor' },
    { id: 'INS006', name: 'Dr. Ahmed Hassan', email: 'ahmed.h@edu.com', phone: '+1 (555) 789-0123', department: 'Computer Science', courses: 4, status: 'Active', employment_type: 'teaching assistant' },
    { id: 'INS007', name: 'Prof. Lisa Park', email: 'lisa.p@edu.com', phone: '+1 (555) 890-1234', department: 'Engineering', courses: 2, status: 'Sabbatical', employment_type: 'professor' },
];

const empty: Instructor = { id: '', name: '', email: '', phone: '', department: '', courses: 0, status: 'Active', employment_type: '' };

export function InstructorsList() {
    const [data, setData] = useState<Instructor[]>(INITIAL);
    const [searchTerm, setSearchTerm] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [editing, setEditing] = useState<Instructor | null>(null);
    const [viewing, setViewing] = useState<Instructor | null>(null);
    const [deleting, setDeleting] = useState<Instructor | null>(null);
    const [form, setForm] = useState<Instructor>(empty);

    const { errors, validate, clearError, resetErrors, inputClass } = useFormValidation<Instructor>({
        name: [{ type: 'required', message: 'Name is required' }],
        email: [{ type: 'required', message: 'Email is required' }, { type: 'email', message: 'Valid email is required' }],
        phone: [{ type: 'required', message: 'Phone is required' }],
        department: [{ type: 'required', message: 'Department is required' }],
        employment_type: [{ type: 'required', message: 'Employment type is required' }]
    });

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    const filtered = data.filter(i => [i.name, i.id, i.email, i.department, i.employment_type].some(f => f.toLowerCase().includes(searchTerm.toLowerCase())));

    const openAdd = () => { setEditing(null); setForm({ ...empty, id: `INS${String(data.length + 1).padStart(3, '0')}` }); resetErrors(); setModalOpen(true); };
    const openEdit = (i: Instructor) => { setEditing(i); setForm({ ...i }); resetErrors(); setModalOpen(true); };
    const openView = (i: Instructor) => { setViewing(i); setViewOpen(true); };
    const openDelete = (i: Instructor) => { setDeleting(i); setDeleteOpen(true); };
    const handleSave = () => { if (!validate(form)) return; if (editing) { setData(p => p.map(i => i.id === editing.id ? form : i)); } else { setData(p => [...p, form]); } setModalOpen(false); };
    const handleDelete = () => { if (deleting) setData(p => p.filter(i => i.id !== deleting.id)); setDeleteOpen(false); };

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Instructors</h1>
                    <p className="text-slate-500 text-sm mt-1">Manage faculty members, assignments, and teaching loads.</p>
                </div>
                <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 w-fit">
                    <Plus size={16} /> Add Instructor
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex flex-col sm:flex-row gap-4 justify-between items-center">
                <div className="relative w-full sm:max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="text" placeholder="Search by name, department..." value={searchTerm} onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                        className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none" />
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 shadow-sm w-full sm:w-auto"><Filter size={16} /> Filters</button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50 shadow-sm w-full sm:w-auto"><Download size={16} /> Export</button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/50 text-slate-500 font-medium border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4"><input type="checkbox" className="rounded border-slate-300 text-indigo-600" /></th>
                                <th className="px-6 py-4">ID</th>
                                <th className="px-6 py-4">Instructor</th>
                                <th className="px-6 py-4">Employment Type</th>
                                <th className="px-6 py-4">Department</th>
                                <th className="px-6 py-4">Courses</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((ins) => (
                                <tr key={ins.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4"><input type="checkbox" className="rounded border-slate-300 text-indigo-600" /></td>
                                    <td className="px-6 py-4 font-medium text-slate-700">{ins.id}</td>
                                    <td className="px-6 py-4">
                                        <div className="text-slate-800 font-medium">{ins.name}</div>
                                        <div className="text-slate-400 text-xs mt-0.5 flex items-center gap-3">
                                            <span className="flex items-center gap-1"><Mail size={10} /> {ins.email}</span>
                                            <span className="flex items-center gap-1"><Phone size={10} /> {ins.phone}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-700 capitalize">{ins.employment_type}</td>
                                    <td className="px-6 py-4 text-slate-700">{ins.department}</td>
                                    <td className="px-6 py-4 font-medium">{ins.courses} courses</td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${ins.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : ins.status === 'On Leave' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>{ins.status}</span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button onClick={() => openView(ins)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors" title="View"><Eye size={16} /></button>
                                            <button onClick={() => openEdit(ins)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors" title="Edit"><Edit2 size={16} /></button>
                                            <button onClick={() => openDelete(ins)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" title="Delete"><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && <tr><td colSpan={8} className="px-6 py-12 text-center text-slate-400">No instructors found.</td></tr>}
                        </tbody>
                    </table>
                </div>
                <DataPagination
                    currentPage={currentPage}
                    totalPages={Math.ceil(filtered.length / itemsPerPage)}
                    totalItems={filtered.length}
                    itemsPerPage={itemsPerPage}
                    onPageChange={setCurrentPage}
                />
            </div>

            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Instructor' : 'Add New Instructor'}>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">ID</label><input type="text" value={form.id} disabled={!!editing} onChange={e => setForm({ ...form, id: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none disabled:bg-slate-50" /></div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Employment Type <span className="text-red-500">*</span></label>
                            <select value={form.employment_type} onChange={e => { setForm({ ...form, employment_type: e.target.value }); clearError('employment_type'); }} className={inputClass('employment_type', 'w-full px-3 py-2 border rounded-lg text-sm bg-white focus:ring-1 outline-none transition-all')}><option value="">Select...</option><option value="professor">Professor</option><option value="teaching assistant">Teaching Assistant</option></select>
                            {errors.employment_type && <p className="text-xs text-red-500 mt-1">{errors.employment_type}</p>}
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Full Name <span className="text-red-500">*</span></label>
                        <input type="text" value={form.name} onChange={e => { setForm({ ...form, name: e.target.value }); clearError('name'); }} className={inputClass('name', 'w-full px-3 py-2 border rounded-lg text-sm focus:ring-1 outline-none transition-all')} />
                        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Email <span className="text-red-500">*</span></label>
                            <input type="email" value={form.email} onChange={e => { setForm({ ...form, email: e.target.value }); clearError('email'); }} className={inputClass('email', 'w-full px-3 py-2 border rounded-lg text-sm focus:ring-1 outline-none transition-all')} />
                            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Phone <span className="text-red-500">*</span></label>
                            <input type="text" value={form.phone} onChange={e => { setForm({ ...form, phone: e.target.value }); clearError('phone'); }} className={inputClass('phone', 'w-full px-3 py-2 border rounded-lg text-sm focus:ring-1 outline-none transition-all')} />
                            {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Department <span className="text-red-500">*</span></label>
                            <select value={form.department} onChange={e => { setForm({ ...form, department: e.target.value }); clearError('department'); }} className={inputClass('department', 'w-full px-3 py-2 border rounded-lg text-sm bg-white focus:ring-1 outline-none transition-all')}><option value="">Select...</option><option>Computer Science</option><option>Mathematics</option><option>Physics</option><option>Biology</option><option>Chemistry</option><option>Engineering</option></select>
                            {errors.department && <p className="text-xs text-red-500 mt-1">{errors.department}</p>}
                        </div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Status</label><select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-indigo-500 outline-none"><option>Active</option><option>On Leave</option><option>Sabbatical</option></select></div>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                        <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                        <button onClick={handleSave} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 shadow-sm shadow-indigo-200">{editing ? 'Save Changes' : 'Add Instructor'}</button>
                    </div>
                </div>
            </Modal>

            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Instructor Details">
                {viewing && <div className="space-y-3">{Object.entries({ ID: viewing.id, Name: viewing.name, Email: viewing.email, Phone: viewing.phone, 'Employment Type': viewing.employment_type, Department: viewing.department, Courses: `${viewing.courses} courses`, Status: viewing.status }).map(([k, v]) => (<div key={k} className="flex justify-between py-2 border-b border-slate-100 last:border-0"><span className="text-sm text-slate-500">{k}</span><span className="text-sm font-medium text-slate-800 capitalize">{v}</span></div>))}</div>}
            </Modal>

            <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete} title="Delete Instructor?" message={`Are you sure you want to remove "${deleting?.name}"?`} />
        </div>
    );
}
