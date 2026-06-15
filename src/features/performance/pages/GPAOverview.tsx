import { useState, useEffect } from 'react';
import { Search, Eye, TrendingUp, Award, Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { type GPAOverviewData } from '@/services/gpaService';
import gpaService from '@/services/gpaService';
import { toast } from 'sonner';

export function GPAOverview() {
    const [data, setData] = useState<GPAOverviewData[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [viewOpen, setViewOpen] = useState(false);
    const [viewing, setViewing] = useState<GPAOverviewData | null>(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const response = await gpaService.getOverview();
            console.log('GPA Overview Response:', response);
            setData(response);
        } catch (err: any) {
            console.error('GPA Overview API Error:', err);
            toast.error(err.response?.data?.message || err.message || 'Failed to load GPA overview data');
        } finally {
            setLoading(false);
        }
    };

    const filtered = data.filter(g => 
        [g.student, g.studentId, g.program, g.standing]
            .some(f => f?.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const openView = (g: GPAOverviewData) => { setViewing(g); setViewOpen(true); };

    const avgGPA = data.length > 0 ? (data.reduce((s, g) => s + Number(g.cumGPA || 0), 0) / data.length).toFixed(2) : '0.00';

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div>
                <h1 className="text-2xl font-bold text-slate-800 tracking-tight">GPA Overview</h1>
                <p className="text-slate-500 text-sm mt-1">Analyze cumulative and term GPAs, academic standings, and performance trends.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <div className="text-sm text-slate-500">Total Students</div>
                    <div className="text-2xl font-bold text-slate-800 mt-1">{data.length}</div>
                </div>
                <div className="bg-indigo-50 p-4 rounded-xl border border-indigo-100 shadow-sm">
                    <div className="text-sm text-indigo-700 flex items-center gap-1"><TrendingUp size={14} /> Average GPA</div>
                    <div className="text-2xl font-bold text-indigo-800 mt-1">{avgGPA}</div>
                </div>
                <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 shadow-sm">
                    <div className="text-sm text-emerald-700 flex items-center gap-1"><Award size={14} /> Honor eligibility </div>
                    <div className="text-2xl font-bold text-emerald-800 mt-1">{data.filter(g => g.standing === "Dean's List").length}</div>
                </div>
                <div className="bg-red-50 p-4 rounded-xl border border-red-100 shadow-sm">
                    <div className="text-sm text-red-700">Probation/Warning</div>
                    <div className="text-2xl font-bold text-red-800 mt-1">{data.filter(g => g.standing === 'Probation' || g.standing === 'Academic warning').length}</div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4">
                <div className="relative w-full sm:max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="Search students..." 
                        value={searchTerm} 
                        onChange={(e) => setSearchTerm(e.target.value)} 
                        className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none" 
                    />
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden relative min-h-[400px]">
                {loading ? (
                    <div className="absolute inset-0 z-10 bg-white/50 backdrop-blur-sm flex items-center justify-center">
                        <Loader2 className="animate-spin text-indigo-600" size={32} />
                    </div>
                ) : null}
                
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/50 text-slate-500 font-medium border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4">Student</th>
                                <th className="px-6 py-4">Program</th>
                                <th className="px-6 py-4">Cum. GPA</th>
                                <th className="px-6 py-4">Term GPA</th>
                                <th className="px-6 py-4">Credits</th>
                                <th className="px-6 py-4">Standing</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filtered.map((g) => (
                                <tr key={g.id} className={`hover:bg-slate-50/50 transition-colors ${g.standing === 'Probation' || g.standing === 'Academic warning' ? 'bg-red-50/30' : ''}`}>
                                    <td className="px-6 py-4">
                                        <div className="text-slate-800 font-medium">{g.student}</div>
                                        <div className="text-slate-400 text-xs mt-0.5">{g.studentId}</div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-700">{g.program}</td>
                                    <td className="px-6 py-4">
                                        <span className={`font-bold ${Number(g.cumGPA) >= 3.5 ? 'text-emerald-600' : Number(g.cumGPA) >= 3.0 ? 'text-blue-600' : Number(g.cumGPA) >= 2.5 ? 'text-amber-600' : 'text-red-600'}`}>
                                            {Number(g.cumGPA || 0).toFixed(2)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 font-medium">{Number(g.termGPA || 0).toFixed(2)}</td>
                                    <td className="px-6 py-4 font-medium">{g.credits}</td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                            g.standing === "Dean's List" || g.standing === "Excellent" ? 'bg-emerald-100 text-emerald-700' : 
                                            g.standing === 'Very Good' || g.standing === 'Good' ? 'bg-blue-100 text-blue-700' : 
                                            'bg-red-100 text-red-700'
                                        }`}>
                                            {g.standing === "Dean's List" ? 'Honor eligibility' : g.standing}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button onClick={() => openView(g)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors" title="View details">
                                                <Eye size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {filtered.length === 0 && !loading && (
                                <tr>
                                    <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                                        No GPA records found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Modal isOpen={viewOpen} onClose={() => setViewOpen(false)} title="GPA Details">
                {viewing && (
                    <div className="space-y-3">
                        {Object.entries({ 
                            Student: viewing.student, 
                            'Student ID': viewing.studentId, 
                            Program: viewing.program, 
                            'Cumulative GPA': Number(viewing.cumGPA || 0).toFixed(2), 
                            'Term GPA': Number(viewing.termGPA || 0).toFixed(2), 
                            Credits: viewing.credits, 
                            Standing: viewing.standing === "Dean's List" ? 'Honor eligibility' : viewing.standing 
                        }).map(([k, v]) => (
                            <div key={k} className="flex justify-between py-2 border-b border-slate-100 last:border-0">
                                <span className="text-sm text-slate-500">{k}</span>
                                <span className="text-sm font-medium text-slate-800">{v}</span>
                            </div>
                        ))}
                    </div>
                )}
            </Modal>
        </div>
    );
}
