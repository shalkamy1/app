import { Download, Users, TrendingUp, BookOpen, GraduationCap, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import reportService, { type EnrollmentTrendData } from '@/services/reportService';
import { toast } from 'sonner';

export function EnrollmentReport() {
    const [data, setData] = useState<EnrollmentTrendData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const response = await reportService.getEnrollmentTrends();
            setData(response);
        } catch (err: any) {
            console.error('Failed to load enrollment trends:', err);
            toast.error(err.response?.data?.message || err.message || 'Failed to load enrollment trends');
        } finally {
            setLoading(false);
        }
    };

    const totalStudents = data.reduce((sum, d) => sum + d.total, 0);
    const totalUndergrad = data.reduce((sum, d) => sum + d.undergrad, 0);
    const totalGrad = data.reduce((sum, d) => sum + d.grad, 0);

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Enrollment Report</h1>
                    <p className="text-slate-500 text-sm mt-1">University-wide enrollment statistics by department, program level, and trends.</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 w-fit">
                    <Download size={16} /> Download Report
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-xl shadow-sm p-5 text-white">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center"><Users size={20} /></div>
                        <div>
                            <div className="text-3xl font-bold">{totalStudents.toLocaleString()}</div>
                            <div className="text-sm text-indigo-200">Total Enrollment</div>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center"><BookOpen size={20} className="text-blue-600" /></div>
                        <div>
                            <div className="text-2xl font-bold text-slate-800">{totalUndergrad.toLocaleString()}</div>
                            <div className="text-xs text-slate-500">Undergraduate</div>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-violet-100 rounded-lg flex items-center justify-center"><GraduationCap size={20} className="text-violet-600" /></div>
                        <div>
                            <div className="text-2xl font-bold text-slate-800">{totalGrad.toLocaleString()}</div>
                            <div className="text-xs text-slate-500">Graduate</div>
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center"><TrendingUp size={20} className="text-emerald-600" /></div>
                        <div>
                            <div className="text-2xl font-bold text-emerald-600">+3.4%</div>
                            <div className="text-xs text-slate-500">YoY Growth</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Enrollment Breakdown Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200">
                    <h2 className="text-lg font-semibold text-slate-800">Enrollment by Department</h2>
                    <p className="text-sm text-slate-500">Spring 2026 semester breakdown with year-over-year change</p>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-slate-600">
                        <thead className="bg-slate-50/50 text-slate-500 font-medium border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-4">Department</th>
                                <th className="px-6 py-4 text-center">Undergraduate</th>
                                <th className="px-6 py-4 text-center">Graduate</th>
                                <th className="px-6 py-4 text-center">Total</th>
                                <th className="px-6 py-4">Distribution</th>
                                <th className="px-6 py-4 text-right">YoY Change</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center">
                                        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin mx-auto mb-3" />
                                        <p className="text-slate-500">Loading enrollment data...</p>
                                    </td>
                                </tr>
                            ) : data.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                                        No enrollment data found.
                                    </td>
                                </tr>
                            ) : (
                                data.map((dept) => (
                                    <tr key={dept.department} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-slate-800">{dept.department}</td>
                                        <td className="px-6 py-4 text-center">{dept.undergrad}</td>
                                        <td className="px-6 py-4 text-center">{dept.grad}</td>
                                        <td className="px-6 py-4 text-center font-bold text-slate-800">{dept.total}</td>
                                        <td className="px-6 py-4">
                                            <div className="w-full bg-slate-100 rounded-full h-2">
                                                <div className="bg-indigo-500 h-2 rounded-full" style={{ width: totalStudents > 0 ? `${(dept.total / totalStudents) * 100}%` : '0%' }}></div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${dept.trend === 'up' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                                {dept.change}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                        <tfoot className="bg-slate-50 border-t-2 border-slate-200">
                            <tr className="font-bold text-slate-800">
                                <td className="px-6 py-4">Total</td>
                                <td className="px-6 py-4 text-center">{totalUndergrad.toLocaleString()}</td>
                                <td className="px-6 py-4 text-center">{totalGrad.toLocaleString()}</td>
                                <td className="px-6 py-4 text-center">{totalStudents.toLocaleString()}</td>
                                <td className="px-6 py-4"></td>
                                <td className="px-6 py-4 text-right"><span className="text-emerald-600">+3.4%</span></td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    );
}
