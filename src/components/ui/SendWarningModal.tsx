import { useState } from 'react';
import { AlertTriangle, X, Send } from 'lucide-react';
import warningService from '@/services/warningService';
import type { SendWarningPayload } from '@/services/warningService';

interface SendWarningModalProps {
    student: { id: number; name: string };
    onClose: () => void;
    onSuccess: (studentName: string) => void;
}

const WARNING_TYPES = [
    {
        value: 'academic_warning' as const,
        label: '🎓 Academic Warning',
        description: 'Low GPA / academic probation',
        color: '#dc2626',
    },
    {
        value: 'attendance_warning' as const,
        label: '⏰ Attendance Warning',
        description: 'Low attendance rate',
        color: '#ea580c',
    },
    {
        value: 'at_risk_alert' as const,
        label: '⚠️ At-Risk Alert',
        description: 'Student is at academic risk',
        color: '#d97706',
    },
];

const DEFAULT_MESSAGES: Record<string, string> = {
    academic_warning:
        'Your current GPA has fallen below the minimum required threshold. Please meet with your academic advisor as soon as possible to discuss an improvement plan.',
    attendance_warning:
        'Your attendance rate has dropped below the required minimum. Continued absences may affect your academic standing and course completion.',
    at_risk_alert:
        'You have been identified as an at-risk student based on your recent academic performance. Please reach out to your advisor for support and guidance.',
};

export function SendWarningModal({ student, onClose, onSuccess }: SendWarningModalProps) {
    const [selectedType, setSelectedType] = useState<SendWarningPayload['type']>('academic_warning');
    const [title, setTitle] = useState('Academic Warning — Action Required');
    const [message, setMessage] = useState(DEFAULT_MESSAGES['academic_warning']);
    const [sending, setSending] = useState(false);
    const [error, setError] = useState('');

    const handleTypeChange = (type: SendWarningPayload['type']) => {
        setSelectedType(type);
        const t = WARNING_TYPES.find(w => w.value === type);
        setTitle(t ? t.label.replace(/^[^ ]+ /, '') + ' — Action Required' : 'Warning — Action Required');
        setMessage(DEFAULT_MESSAGES[type] || '');
        setError('');
    };

    const handleSend = async () => {
        if (!title.trim() || !message.trim()) {
            setError('Title and message are required.');
            return;
        }
        setSending(true);
        setError('');
        try {
            await warningService.sendWarning(student.id, {
                type: selectedType,
                title: title.trim(),
                message: message.trim(),
            });
            onSuccess(student.name);
            onClose();
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { message?: string } } };
            setError(axiosErr.response?.data?.message || 'Failed to send warning. Please try again.');
        } finally {
            setSending(false);
        }
    };

    const selectedTypeCfg = WARNING_TYPES.find(w => w.value === selectedType)!;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

            {/* Modal */}
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-in fade-in zoom-in-95 duration-200">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                            <AlertTriangle className="w-5 h-5 text-amber-500" />
                        </div>
                        <div>
                            <h2 className="text-base font-bold text-slate-800">Send Warning</h2>
                            <p className="text-xs text-slate-500">to {student.name}</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 transition-colors"
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Body */}
                <div className="px-6 py-5 space-y-4">
                    {/* Warning Type */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Warning Type</label>
                        <div className="grid grid-cols-1 gap-2">
                            {WARNING_TYPES.map(type => (
                                <label
                                    key={type.value}
                                    className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${
                                        selectedType === type.value
                                            ? 'border-current bg-opacity-5'
                                            : 'border-slate-200 hover:border-slate-300'
                                    }`}
                                    style={
                                        selectedType === type.value
                                            ? { borderColor: type.color, backgroundColor: type.color + '10' }
                                            : {}
                                    }
                                >
                                    <input
                                        type="radio"
                                        name="warning_type"
                                        value={type.value}
                                        checked={selectedType === type.value}
                                        onChange={() => handleTypeChange(type.value)}
                                        className="sr-only"
                                    />
                                    <div className="flex-1">
                                        <div className="text-sm font-semibold text-slate-800">{type.label}</div>
                                        <div className="text-xs text-slate-500">{type.description}</div>
                                    </div>
                                    {selectedType === type.value && (
                                        <div
                                            className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold"
                                            style={{ backgroundColor: type.color }}
                                        >
                                            ✓
                                        </div>
                                    )}
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Title */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Notification Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none"
                            placeholder="Warning title..."
                        />
                    </div>

                    {/* Message */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Message</label>
                        <textarea
                            value={message}
                            onChange={e => setMessage(e.target.value)}
                            rows={4}
                            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none resize-none"
                            placeholder="Warning message..."
                        />
                        <p className="text-xs text-slate-400 mt-1">{message.length}/1000 characters</p>
                    </div>

                    {/* Preview chip */}
                    <div
                        className="flex items-start gap-3 p-3 rounded-xl text-sm"
                        style={{ backgroundColor: selectedTypeCfg.color + '10', borderLeft: `3px solid ${selectedTypeCfg.color}` }}
                    >
                        <span className="text-lg leading-none mt-0.5">🔔</span>
                        <div>
                            <div className="font-semibold" style={{ color: selectedTypeCfg.color }}>{title || 'Warning Title'}</div>
                            <div className="text-slate-600 text-xs mt-0.5 line-clamp-2">{message || 'Warning message will appear here...'}</div>
                        </div>
                    </div>

                    {/* Error */}
                    {error && (
                        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                            {error}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSend}
                        disabled={sending}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        style={{ backgroundColor: selectedTypeCfg.color }}
                    >
                        {sending ? (
                            <>
                                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Sending...
                            </>
                        ) : (
                            <>
                                <Send size={14} />
                                Send Warning
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
