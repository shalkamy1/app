import { Users, FileClock, MessageSquare, AlertTriangle, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui/card';
import type { DashboardStats } from '@/types/database';

interface StatCardsProps {
  stats: DashboardStats;
}

interface StatCard {
  title: string;
  value: number;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
}

export function StatCards({ stats }: StatCardsProps) {
  const cards: StatCard[] = [
    {
      title: 'TOTAL STUDENTS',
      value: stats.totalStudents,
      icon: Users,
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-500',
    },
    {
      title: 'PENDING EXCUSES',
      value: stats.pendingExcuses,
      icon: FileClock,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-500',
    },
    {
      title: 'NEW COMPLAINTS',
      value: stats.newComplaints,
      icon: MessageSquare,
      iconBg: 'bg-red-50',
      iconColor: 'text-red-500',
    },
    {
      title: 'WARNING ISSUED',
      value: stats.warningsIssued,
      icon: AlertTriangle,
      iconBg: 'bg-purple-50',
      iconColor: 'text-purple-500',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => (
        <Card key={index} className="p-5 border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-start justify-between">
            <div className={`w-12 h-12 ${card.iconBg} rounded-xl flex items-center justify-center`}>
              <card.icon className={`w-6 h-6 ${card.iconColor}`} />
            </div>
            <div className="flex items-center gap-1 text-green-500 text-sm font-medium">
              <TrendingUp className="w-4 h-4" />
              <span>+12%</span>
            </div>
          </div>
          <div className="mt-4">
            <p className="text-xs font-semibold text-gray-500 tracking-wide">{card.title}</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {card.value.toLocaleString()}
            </p>
          </div>
        </Card>
      ))}
    </div>
  );
}
