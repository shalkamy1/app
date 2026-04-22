import { Clock } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { RecentLog } from '@/types/database';

interface RecentLogsProps {
  logs: RecentLog[];
}

const typeColors = {
  success: 'bg-green-500',
  warning: 'bg-amber-500',
  info: 'bg-blue-500',
};

export function RecentLogs({ logs }: RecentLogsProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className="flex items-center gap-2 mb-5">
        <Clock className="w-5 h-5 text-red-500" />
        <h3 className="font-bold text-gray-900">Recent Logs</h3>
      </div>

      <div className="space-y-4">
        {logs.map((log) => (
          <div key={log.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className={cn(
                'w-2.5 h-2.5 rounded-full',
                typeColors[log.type]
              )} />
              <div className="w-px h-full bg-gray-200 mt-1" />
            </div>
            <div className="flex-1 pb-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  {log.timestamp}
                </span>
              </div>
              <p className="font-semibold text-sm text-gray-900">{log.user}</p>
              <p className="text-sm text-gray-600 mt-0.5">{log.action}</p>
            </div>
          </div>
        ))}
      </div>

      <button className="w-full mt-4 py-2 text-sm text-red-500 font-medium hover:text-red-600 transition-colors">
        View All Logs
      </button>
    </div>
  );
}
