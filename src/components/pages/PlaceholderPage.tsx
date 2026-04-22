import { useLocation } from 'react-router-dom';
import { Construction } from 'lucide-react';

export function PlaceholderPage() {
    const location = useLocation();
    const pathName = location.pathname.split('/').filter(Boolean).map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' / ');

    return (
        <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mb-4 shadow-sm border border-slate-200">
                <Construction size={32} />
            </div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">{pathName || 'Page'}</h1>
            <p className="text-slate-500 max-w-md">
                This module is currently under construction. Check back soon for updates to the enterprise dashboard.
            </p>
        </div>
    );
}
