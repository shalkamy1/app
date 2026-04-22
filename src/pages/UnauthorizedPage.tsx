import { useNavigate } from 'react-router-dom';
import { ShieldOff, ArrowLeft, Home } from 'lucide-react';

export function UnauthorizedPage() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
            <div className="max-w-md w-full text-center">
                {/* Icon */}
                <div className="mx-auto w-20 h-20 bg-gradient-to-br from-red-500 to-rose-600 rounded-2xl flex items-center justify-center shadow-xl shadow-red-200/50 mb-8">
                    <ShieldOff size={36} className="text-white" />
                </div>

                {/* Title */}
                <h1 className="text-3xl font-bold text-slate-800 mb-3 tracking-tight">
                    Access Denied
                </h1>

                {/* Message */}
                <p className="text-slate-500 mb-8 leading-relaxed">
                    You don't have permission to access this page. This area is restricted to authorized personnel only.
                </p>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <button
                        onClick={() => navigate(-1)}
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-white border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm"
                    >
                        <ArrowLeft size={16} />
                        Go Back
                    </button>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-indigo-600 rounded-xl text-sm font-semibold text-white hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
                    >
                        <Home size={16} />
                        Dashboard
                    </button>
                </div>

                {/* Footer */}
                <p className="mt-10 text-xs text-slate-400">
                    If you believe this is an error, contact your system administrator.
                </p>
            </div>
        </div>
    );
}
