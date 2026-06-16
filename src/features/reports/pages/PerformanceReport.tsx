import { useState, useEffect } from 'react';
import { Download, TrendingUp, Award, BarChart3, AlertTriangle, Loader2 } from 'lucide-react';
import reportService, { type PerformanceDeptData, type PerformanceSummary } from '@/services/reportService';
import { toast } from 'sonner';

export function PerformanceReport() {
    const [departments, setDepartments] = useState<PerformanceDeptData[]>([]);
    const [summary, setSummary] = useState<PerformanceSummary>({ avgGPA: 0, passRate: 0, failRate: 0, deansListPct: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const response = await reportService.getAcademicPerformance();
            setDepartments(response.departments ?? []);
            setSummary(response.summary ?? { avgGPA: 0, passRate: 0, failRate: 0, deansListPct: 0 });
        } catch (err: any) {
            console.error('Failed to load academic performance:', err);
            toast.error(err.response?.data?.message || err.message || 'Failed to load academic performance data');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Academic Performance Report</h1>
                    <p className="text-slate-500 text-sm mt-1">Cross-departmental analysis of GPAs, pass rates, and academic outcomes.</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 w-fit">
                    <Download size={16} /> Download Report
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl shadow-sm p-5 text-white">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center"><TrendingUp size={20} /></div>
                        <div>
                            <div className="text-3xl font-bold">{Number(summary.avgGPA || 0).toFixed(2)}</div>
                            <div className="text-sm text-emerald-200">University Avg GPA</div>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center"><BarChart3 size={20} className="text-blue-600" /></div>
                        <div>
                            <div className="text-2xl font-bold text-slate-800">{Number(summary.passRate || 0).toFixed(1)}%</div>
                            <div className="text-xs text-slate-500">Avg Pass Rate</div>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-violet-100 rounded-lg flex items-center justify-center"><Award size={20} className="text-violet-600" /></div>
                        <div>
                            <div className="text-2xl font-bold text-slate-800">{Number(summary.deansListPct || 0).toFixed(1)}%</div>
                            <div className="text-xs text-slate-500">Honor Eligibility Rate</div>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center"><AlertTriangle size={20} className="text-red-600" /></div>
                        <div>
                            <div className="text-2xl font-bold text-red-600">{Number(summary.failRate || 0).toFixed(1)}%</div>
                            <div className="text-xs text-slate-500">Avg Fail Rate</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Performance Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200">
                    <h2 className="text-lg font-semibold text-slate-800">Performance by Department</h2>
                    <p className="text-sm text-slate-500">Academic performance metrics derived from finalized grades</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/50 text-slate-500 font-medium border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4">Department</th>
                                <th className="px-6 py-4">Students</th>
                                <th className="px-6 py-4">Avg GPA</th>
                                <th className="px-6 py-4">Pass Rate</th>
                                <th className="px-6 py-4">Honor Eligibility</th>
                                <th className="px-6 py-4">Fail Rate</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center">
                                        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mx-auto mb-3" />
                                        <p className="text-slate-500">Loading performance data...</p>
                                    </td>
                                </tr>
                            ) : departments.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                                        No performance data available yet. Finalize some grades first.
                                    </td>
                                </tr>
                            ) : (
                                departments.map((dept) => (
                                    <tr key={dept.department} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-slate-800">{dept.department}</td>
                                        <td className="px-6 py-4 text-slate-600">{dept.totalStudents}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                <span className={`font-bold ${Number(dept.avgGPA) >= 3.4 ? 'text-emerald-600' : Number(dept.avgGPA) >= 3.0 ? 'text-slate-700' : 'text-amber-600'}`}>
                                                    {Number(dept.avgGPA || 0).toFixed(2)}
                                                </span>
                                                <div className="w-12 bg-slate-100 rounded-full h-1.5">
                                                    <div
                                                        className={`h-1.5 rounded-full ${Number(dept.avgGPA) >= 3.4 ? 'bg-emerald-500' : Number(dept.avgGPA) >= 3.0 ? 'bg-indigo-500' : 'bg-amber-500'}`}
                                                        style={{ width: `${(Number(dept.avgGPA) / 4.0) * 100}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`font-medium ${Number(dept.passRate) >= 90 ? 'text-emerald-600' : Number(dept.passRate) >= 75 ? 'text-slate-700' : 'text-amber-600'}`}>
                                                {Number(dept.passRate || 0).toFixed(1)}%
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-xs font-bold">
                                                {Number(dept.deansListPct || 0).toFixed(1)}%
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`font-medium ${Number(dept.failRate) <= 6 ? 'text-emerald-600' : Number(dept.failRate) <= 10 ? 'text-amber-600' : 'text-red-600'}`}>
                                                {Number(dept.failRate || 0).toFixed(1)}%
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
