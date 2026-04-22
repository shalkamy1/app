import { useState } from 'react';
import { Save, Globe, Lock, Bell, Moon, Sun, Monitor } from 'lucide-react';

export function SystemSettings() {
    const [activeTab, setActiveTab] = useState('general');

    return (
        <div className="space-y-6 max-w-4xl mx-auto pb-10">
            <div>
                <h1 className="text-2xl font-bold text-slate-800 tracking-tight">System Settings</h1>
                <p className="text-slate-500 text-sm mt-1">Configure university-wide preferences and global application behavior.</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col md:flex-row min-h-[500px]">
                {/* Settings Navigation */}
                <div className="w-full md:w-64 bg-slate-50 border-r border-slate-200 p-4 space-y-1">
                    <button
                        onClick={() => setActiveTab('general')}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${activeTab === 'general' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'}`}
                    >
                        <Globe size={18} /> General Setup
                    </button>
                    <button
                        onClick={() => setActiveTab('appearance')}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${activeTab === 'appearance' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'}`}
                    >
                        <Monitor size={18} /> Appearance
                    </button>
                    <button
                        onClick={() => setActiveTab('security')}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${activeTab === 'security' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'}`}
                    >
                        <Lock size={18} /> Security
                    </button>
                    <button
                        onClick={() => setActiveTab('notifications')}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${activeTab === 'notifications' ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900'}`}
                    >
                        <Bell size={18} /> Notifications
                    </button>
                </div>

                {/* Settings Content Area */}
                <div className="flex-1 p-6 sm:p-8">

                    {activeTab === 'general' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <div>
                                <h2 className="text-lg font-semibold text-slate-800">Institution Details</h2>
                                <p className="text-sm text-slate-500 mb-4">Basic information about the university.</p>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">University Name</label>
                                        <input type="text" defaultValue="EduSphere Technical University" className="w-full sm:max-w-md px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Support Email</label>
                                        <input type="email" defaultValue="support@edusphere.edu" className="w-full sm:max-w-md px-3 py-2 border border-slate-300 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none" />
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-slate-200">
                                <h2 className="text-lg font-semibold text-slate-800">Academic Calendar</h2>
                                <p className="text-sm text-slate-500 mb-4">Configure the current active academic period.</p>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Active Term</label>
                                    <select className="w-full sm:max-w-md px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none">
                                        <option>Fall 2026</option>
                                        <option>Spring 2027</option>
                                        <option>Summer 2027</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'appearance' && (
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
                            <div>
                                <h2 className="text-lg font-semibold text-slate-800">Theme Preferences</h2>
                                <p className="text-sm text-slate-500 mb-6">Choose how the application looks to you.</p>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <button className="flex flex-col items-center gap-3 p-4 border-2 border-indigo-600 bg-indigo-50/50 rounded-xl">
                                        <Sun size={32} className="text-indigo-600" />
                                        <span className="font-medium text-slate-800">Light Mode</span>
                                    </button>
                                    <button className="flex flex-col items-center gap-3 p-4 border-2 border-slate-200 hover:border-slate-300 rounded-xl transition-colors opacity-50 cursor-not-allowed">
                                        <Moon size={32} className="text-slate-400" />
                                        <span className="font-medium text-slate-500">Dark Mode (Coming Soon)</span>
                                    </button>
                                    <button className="flex flex-col items-center gap-3 p-4 border-2 border-slate-200 hover:border-slate-300 rounded-xl transition-colors">
                                        <Monitor size={32} className="text-slate-600" />
                                        <span className="font-medium text-slate-600">System Sync</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Placeholder for others */}
                    {['security', 'notifications'].includes(activeTab) && (
                        <div className="flex flex-col items-center justify-center h-full text-center py-20 animate-in fade-in duration-300">
                            <Lock size={48} className="text-slate-300 mb-4" />
                            <h3 className="text-lg font-medium text-slate-800">Advanced Configuration</h3>
                            <p className="text-sm text-slate-500 max-w-sm mt-1">These settings are managed centrally via the SSO identity provider and campus infrastructure.</p>
                        </div>
                    )}

                </div>
            </div>

            {/* Footer Save Row */}
            <div className="flex justify-end pt-4 border-t border-slate-200">
                <button className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200">
                    <Save size={18} /> Save Settings
                </button>
            </div>

        </div>
    );
}
