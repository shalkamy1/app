import { useState, useEffect } from 'react';
import { Search, Plus, Eye, Edit2, Trash2, MapPin, Monitor, Wifi } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataPagination } from '@/components/ui/DataPagination';
import { useFormValidation } from '@/hooks/useFormValidation';

interface Room { id: string; name: string; building: string; floor: string; type: string; capacity: number; equipment: string[]; status: string; }

const INITIAL: Room[] = [
    { id: 'RM-001', name: 'SCI-201', building: 'Science Building', floor: '2nd Floor', type: 'Lecture Hall', capacity: 120, equipment: ['Projector', 'Whiteboard', 'Mic'], status: 'Available' },
    { id: 'RM-002', name: 'SCI-305', building: 'Science Building', floor: '3rd Floor', type: 'Classroom', capacity: 45, equipment: ['Projector', 'Whiteboard'], status: 'Occupied' },
    { id: 'RM-003', name: 'CS-LAB1', building: 'CS Building', floor: '1st Floor', type: 'Computer Lab', capacity: 30, equipment: ['Computers', 'Projector', 'Whiteboard'], status: 'Available' },
    { id: 'RM-004', name: 'MATH-101', building: 'Math Building', floor: '1st Floor', type: 'Classroom', capacity: 40, equipment: ['Projector', 'Whiteboard'], status: 'Available' },
    { id: 'RM-005', name: 'BIO-201', building: 'Bio Building', floor: '2nd Floor', type: 'Lab', capacity: 35, equipment: ['Lab Equipment', 'Projector', 'Fume Hood'], status: 'Maintenance' },
    { id: 'RM-006', name: 'SCI-410', building: 'Science Building', floor: '4th Floor', type: 'Seminar Room', capacity: 25, equipment: ['Projector', 'Whiteboard', 'Video Conf'], status: 'Available' },
];

const empty: Room = { id: '', name: '', building: '', floor: '', type: 'Classroom', capacity: 0, equipment: [], status: 'Available' };

export function RoomManagement() {
    const [data, setData] = useState<Room[]>(INITIAL);
    const [searchTerm, setSearchTerm] = useState('');
    const [modalOpen, setModalOpen] = useState(false);
    const [viewOpen, setViewOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [editing, setEditing] = useState<Room | null>(null);
    const [viewing, setViewing] = useState<Room | null>(null);
    const [deleting, setDeleting] = useState<Room | null>(null);
    const [form, setForm] = useState<Room>(empty);
    const [equipInput, setEquipInput] = useState('');

    const { errors, validate, clearError, resetErrors, inputClass } = useFormValidation<Room>({
        name: [{ type: 'required', message: 'Room name is required' }],
        building: [{ type: 'required', message: 'Building is required' }],
        floor: [{ type: 'required', message: 'Floor is required' }],
        capacity: [
            { type: 'required' },
            { type: 'min', value: 1, message: 'Capacity must be greater than 0' }
        ]
    });

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    const filtered = data.filter(r => [r.name, r.building, r.type, r.status].some(f => f.toLowerCase().includes(searchTerm.toLowerCase())));

    useEffect(() => { setCurrentPage(1); }, [searchTerm]);

    const openAdd = () => { setEditing(null); setForm({ ...empty, id: `RM-${String(data.length + 1).padStart(3, '0')}` }); setEquipInput(''); resetErrors(); setModalOpen(true); };
    const openEdit = (r: Room) => { setEditing(r); setForm({ ...r }); setEquipInput(r.equipment.join(', ')); resetErrors(); setModalOpen(true); };
    const openView = (r: Room) => { setViewing(r); setViewOpen(true); };
    const openDelete = (r: Room) => { setDeleting(r); setDeleteOpen(true); };
    const handleSave = () => { 
        if (!validate(form)) return;
        const updated = { ...form, equipment: equipInput.split(',').map(e => e.trim()).filter(Boolean) }; 
        if (editing) { setData(p => p.map(r => r.id === editing.id ? updated : r)); } else { setData(p => [...p, updated]); } 
        setModalOpen(false); 
    };
    const handleDelete = () => { if (deleting) setData(p => p.filter(r => r.id !== deleting.id)); setDeleteOpen(false); };

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div><h1 className="text-2xl font-bold text-slate-800 tracking-tight">Room Management</h1><p className="text-slate-500 text-sm mt-1">Manage rooms, equipment, and availability across buildings.</p></div>
                <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 w-fit"><Plus size={16} /> Add Room</button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex items-center gap-3"><div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center"><MapPin size={20} className="text-indigo-600" /></div><div><div className="text-2xl font-bold text-slate-800">{data.length}</div><div className="text-xs text-slate-500">Total Rooms</div></div></div>
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex items-center gap-3"><div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center"><Monitor size={20} className="text-emerald-600" /></div><div><div className="text-2xl font-bold text-slate-800">{data.filter(r => r.status === 'Available').length}</div><div className="text-xs text-slate-500">Available</div></div></div>
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 flex items-center gap-3"><div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center"><Wifi size={20} className="text-amber-600" /></div><div><div className="text-2xl font-bold text-slate-800">{data.filter(r => r.status === 'Maintenance').length}</div><div className="text-xs text-slate-500">Maintenance</div></div></div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4"><div className="relative w-full sm:max-w-md"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><input type="text" placeholder="Search rooms..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none" /></div></div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/50 text-slate-500 font-medium border-b border-slate-200"><tr><th className="px-6 py-4">Room</th><th className="px-6 py-4">Building</th><th className="px-6 py-4">Type</th><th className="px-6 py-4">Capacity</th><th className="px-6 py-4">Equipment</th><th className="px-6 py-4">Status</th><th className="px-6 py-4 text-right">Actions</th></tr></thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((r) => (
                                <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4"><div className="font-medium text-slate-800">{r.name}</div><div className="text-slate-400 text-xs">{r.floor}</div></td>
                                    <td className="px-6 py-4 text-slate-700">{r.building}</td>
                                    <td className="px-6 py-4"><span className={`bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-xs font-medium`}>{r.type}</span></td>
                                    <td className="px-6 py-4 font-medium">{r.capacity}</td>
                                    <td className="px-6 py-4"><div className="flex flex-wrap gap-1">{r.equipment.map(e => (<span key={e} className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-xs">{e}</span>))}</div></td>
                                    <td className="px-6 py-4"><span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${r.status === 'Available' ? 'bg-emerald-100 text-emerald-700' : r.status === 'Occupied' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>{r.status}</span></td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button onClick={() => openView(r)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Eye size={16} /></button>
                                            <button onClick={() => openEdit(r)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"><Edit2 size={16} /></button>
                                            <button onClick={() => openDelete(r)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-400">No rooms found.</td></tr>}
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

            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Room' : 'Add Room'}>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Room Name <span className="text-red-500">*</span></label>
                            <input type="text" value={form.name} onChange={e => { setForm({ ...form, name: e.target.value }); clearError('name'); }} className={inputClass('name', 'w-full px-3 py-2 border rounded-lg text-sm focus:ring-1 outline-none transition-all')} />
                            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                        </div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Type</label><select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-indigo-500 outline-none"><option>Classroom</option><option>Lecture Hall</option><option>Computer Lab</option><option>Lab</option><option>Seminar Room</option></select></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Building <span className="text-red-500">*</span></label>
                            <input type="text" value={form.building} onChange={e => { setForm({ ...form, building: e.target.value }); clearError('building'); }} className={inputClass('building', 'w-full px-3 py-2 border rounded-lg text-sm focus:ring-1 outline-none transition-all')} />
                            {errors.building && <p className="text-xs text-red-500 mt-1">{errors.building}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Floor <span className="text-red-500">*</span></label>
                            <input type="text" value={form.floor} onChange={e => { setForm({ ...form, floor: e.target.value }); clearError('floor'); }} className={inputClass('floor', 'w-full px-3 py-2 border rounded-lg text-sm focus:ring-1 outline-none transition-all')} />
                            {errors.floor && <p className="text-xs text-red-500 mt-1">{errors.floor}</p>}
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Capacity <span className="text-red-500">*</span></label>
                            <input type="number" value={form.capacity} onChange={e => { setForm({ ...form, capacity: parseInt(e.target.value) || 0 }); clearError('capacity'); }} className={inputClass('capacity')} />
                            {errors.capacity && <p className="text-xs text-red-500 mt-1">{errors.capacity}</p>}
                        </div>
                        <div><label className="block text-sm font-medium text-slate-700 mb-1">Status</label><select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:border-indigo-500 outline-none"><option>Available</option><option>Occupied</option><option>Maintenance</option></select></div>
                    </div>
                    <div><label className="block text-sm font-medium text-slate-700 mb-1">Equipment (comma-separated)</label><input type="text" value={equipInput} onChange={e => setEquipInput(e.target.value)} placeholder="Projector, Whiteboard, Mic" className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 outline-none" /></div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                        <button onClick={() => setModalOpen(false)} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-50">Cancel</button>
                        <button onClick={handleSave} className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 shadow-sm shadow-indigo-200">{editing ? 'Save Changes' : 'Add Room'}</button>
                    </div>
                </div>
            </Modal>

            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="Room Details">
                {viewing && <div className="space-y-3">{Object.entries({ ID: viewing.id, 'Room Name': viewing.name, Building: viewing.building, Floor: viewing.floor, Type: viewing.type, Capacity: viewing.capacity, Equipment: viewing.equipment.join(', '), Status: viewing.status }).map(([k, v]) => (<div key={k} className="flex justify-between py-2 border-b border-slate-100 last:border-0"><span className="text-sm text-slate-500">{k}</span><span className="text-sm font-medium text-slate-800">{v}</span></div>))}</div>}
            </Modal>

            <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete} title="Delete Room?" message={`Remove room "${deleting?.name}" from the system?`} />
        </div>
    );
}
