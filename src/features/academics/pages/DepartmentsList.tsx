import { useState, useEffect } from 'react';
import { Search, Plus, Eye, Edit2, Trash2, Users, BookOpen, GraduationCap } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataPagination } from '@/components/ui/DataPagination';

interface Dept { id: string; name: string; code: string; head: string; faculty: number; students: number; courses: number; established: string; }

const INITIAL: Dept[] = [
    { id: 'DEPT001', name: 'Computer Science', code: 'CS', head: 'Prof. James Anderson', faculty: 18, students: 2450, courses: 64, established: '1985' },
    { id: 'DEPT002', name: 'Mathematics', code: 'MATH', head: 'Prof. Lisa Park', faculty: 14, students: 1200, courses: 42, established: '1960' },
    { id: 'DEPT003', name: 'Physics', code: 'PHY', head: 'Dr. Maria Garcia', faculty: 12, students: 890, courses: 38, established: '1962' },
    { id: 'DEPT004', name: 'Biology', code: 'BIO', head: 'Prof. Robert Chen', faculty: 16, students: 1560, courses: 52, established: '1958' },
    { id: 'DEPT005', name: 'Chemistry', code: 'CHEM', head: 'Dr. Emily Thompson', faculty: 10, students: 720, courses: 30, established: '1965' },
    { id: 'DEPT006', name: 'Engineering', code: 'ENG', head: 'Dr. Ahmed Hassan', faculty: 22, students: 3200, courses: 78, established: '1970' },
    { id: 'DEPT007', name: 'Business Administration', code: 'BA', head: 'Prof. Karen White', faculty: 20, students: 2814, courses: 56, established: '1975' },
];

const empty: Dept = { id: '', name: '', code: '', head: '', faculty: 0, students: 0, courses: 0, established: '' };

export function DepartmentsList() {
    const [data, setData] = useState<Dept[]>(INITIAL);
    const [searchTerm, setSearchTerm] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [editing, setEditing] = useState<Dept | null>(null);
    const [viewing, setViewing] = useState<Dept | null>(null);
    const [deleting, setDeleting] = useState<Dept | null>(null);
    const [form, setForm] = useState<Dept>(empty);

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    const filtered = data.filter(d => [d.name, d.code, d.head].some(f => f.toLowerCase().includes(searchTerm.toLowerCase())));

    useEffect(() => { setCurrentPage(1); }, [searchTerm]);

    const openAdd = () => { setEditing(null); setForm({ ...empty, id: `DEPT${String(data.length + 1).padStart(3, '0')}` }); setModalOpen(true); };
    const openEdit = (d: Dept) => { setEditing(d); setForm({ ...d }); setModalOpen(true); };
    const openView = (d: Dept) => { setViewing(d); setViewOpen(true); };
    const openDelete = (d: Dept) => { setDeleting(d); setDeleteOpen(true); };
    const handleSave = () => { if (editing) { setData(p => p.map(d => d.id === editing.id ? form : d)); } else { setData(p => [...p, form]); } setModalOpen(false); };
    const handleDelete = () => { if (deleting) setData(p => p.filter(d => d.id !== deleting.id)); setDeleteOpen(false); };

    const totalFaculty = data.reduce((s, d) => s + d.faculty, 0);
    const totalCourses = data.reduce((s, d) => s + d.courses, 0);

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Departments</h1>
                    <p className="text-slate-500 text-sm mt-1">Manage academic departments and organizational structure.</p>
                </div>
                <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 w-fit">
                    <Plus size={16} /> Add Department
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm">
                    <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg"><GraduationCap size={24} /></div>
                    <div><p className="text-2xl font-bold text-slate-800">{data.length}</p><p className="text-sm text-slate-500">Total Departments</p></div>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm">
                    <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg"><Users size={24} /></div>
                    <div><p className="text-2xl font-bold text-slate-800">{totalFaculty}</p><p className="text-sm text-slate-500">Total Faculty</p></div>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm">
                    <div className="p-3 bg-violet-50 text-violet-600 rounded-lg"><BookOpen size={24} /></div>
                    <div><p className="text-2xl font-bold text-slate-800">{totalCourses}</p><p className="text-sm text-slate-500">Total Courses</p></div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
                <div className="relative w-full sm:max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="text" placeholder="Search departments..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none" />
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/50 text-slate-500 font-medium border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4">Code</th><th className="px-6 py-4">Department</th><th className="px-6 py-4">Head</th>
                                <th className="px-6 py-4">Faculty</th><th className="px-6 py-4">Students</th><th className="px-6 py-4">Courses</th>
                                <th className="px-6 py-4">Est.</th><th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((dept) => (
                                <tr key={dept.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4"><span className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded text-xs font-bold">{dept.code}</span></td>
                                    <td className="px-6 py-4 font-medium text-slate-800">{dept.name}</td>
                                    <td className="px-6 py-4 text-slate-700">{dept.head}</td>
                                    <td className="px-6 py-4 font-medium">{dept.faculty}</td>
                                    <td className="px-6 py-4 font-medium">{dept.students.toLocaleString()}</td>
                                    <td className="px-6 py-4 font-medium">{dept.courses}</td>
                                    <td className="px-6 py-4 text-slate-500">{dept.established}</td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button onClick={() => openView(dept)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Eye size={16} /></button>
                                            <button onClick={() => openEdit(dept)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Edit2 size={16} /></button>
                                            <button onClick={() => openDelete(dept)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && <tr><td colSpan={8} className="px-6 py-12 text-center text-slate-400">No departments found.</td></tr>}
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

            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Department' : 'Add New Department'}>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Department Code</label><input type="text" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Established</label><input type="text" value={form.established} onChange={e => setForm({ ...form, established: e.target.value })} placeholder="e.g. 1985" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                    </div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Department Name</label><input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Department Head</label><input type="text" value={form.head} onChange={e => setForm({ ...form, head: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                    <div className="grid grid-cols-3 gap-4">
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Faculty</label><input type="number" value={form.faculty} onChange={e => setForm({ ...form, faculty: parseInt(e.target.value) || 0 })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Students</label><input type="number" value={form.students} onChange={e => setForm({ ...form, students: parseInt(e.target.value) || 0 })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Courses</label><input type="number" value={form.courses} onChange={e => setForm({ ...form, courses: parseInt(e.target.value) || 0 })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                        <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                        <button onClick={handleSave} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 shadow-sm shadow-indigo-200">{editing ? 'Save Changes' : 'Add Department'}</button>
                    </div>
                </div>
            </Modal>

            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Department Details">
                {viewing && <div className="space-y-3">{Object.entries({ Code: viewing.code, Name: viewing.name, Head: viewing.head, Faculty: viewing.faculty, Students: viewing.students.toLocaleString(), Courses: viewing.courses, Established: viewing.established }).map(([k, v]) => (<div key={k} className="flex justify-between py-2 border-b border-slate-100 last:border-0"><span className="text-sm text-slate-500">{k}</span><span className="text-sm font-medium text-slate-800">{v}</span></div>))}</div>}
            </Modal>

            <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete} title="Delete Department?" message={`Are you sure you want to remove "${deleting?.name}"?`} />
        </div>
    );
}
