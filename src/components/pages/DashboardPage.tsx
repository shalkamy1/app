import { useState } from 'react';
import { 
  Users, 
  BookOpen, 
  GraduationCap, 
  Calendar, 
  TrendingUp, 
  Clock,
  AlertCircle,
  CheckCircle2,
  ChevronRight
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { students, courses, facultyMembers, studentRequests, semesters } from '@/data/mockData';

export function DashboardPage() {
  const [currentSemester] = useState(semesters.find(s => s.is_active) || semesters[0]);

  const stats = [
    { 
      title: 'Total Students', 
      value: students.length, 
      icon: Users, 
      color: 'bg-blue-50', 
      iconColor: 'text-blue-500',
      trend: '+5%' 
    },
    { 
      title: 'Active Courses', 
      value: courses.length, 
      icon: BookOpen, 
      color: 'bg-green-50', 
      iconColor: 'text-green-500',
      trend: '+2%' 
    },
    { 
      title: 'Faculty Members', 
      value: facultyMembers.length, 
      icon: GraduationCap, 
      color: 'bg-amber-50', 
      iconColor: 'text-amber-500',
      trend: '+1%' 
    },
    { 
      title: 'Pending Requests', 
      value: studentRequests.filter(r => r.status === 'pending').length, 
      icon: AlertCircle, 
      color: 'bg-red-50', 
      iconColor: 'text-red-500',
      trend: '-3%' 
    },
  ];

  const quickActions = [
    { label: 'Register Student', icon: Users, color: 'bg-blue-500' },
    { label: 'Add Course', icon: BookOpen, color: 'bg-green-500' },
    { label: 'Generate Report', icon: TrendingUp, color: 'bg-purple-500' },
    { label: 'View Schedule', icon: Calendar, color: 'bg-amber-500' },
  ];

  const recentActivity = [
    { action: 'New student registered', user: 'Admin Sarah', time: '5 min ago', type: 'success' },
    { action: 'Course updated', user: 'Dr. Ahmed', time: '15 min ago', type: 'info' },
    { action: 'Grade submitted', user: 'Dr. Mona', time: '1 hour ago', type: 'success' },
    { action: 'Request approved', user: 'Admin Mike', time: '2 hours ago', type: 'success' },
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Section */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome back, Admin!</h1>
          <p className="text-gray-500 flex items-center gap-2 mt-1">
            <Calendar className="w-4 h-4" />
            Current Semester: <span className="font-medium text-gray-700">{currentSemester?.name}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-green-50 text-green-600 border-green-200">
            <CheckCircle2 className="w-3 h-3 mr-1" />
            System Online
          </Badge>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center`}>
                <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
              </div>
              <div className="flex items-center gap-1 text-green-500 text-sm font-medium">
                <TrendingUp className="w-4 h-4" />
                <span>{stat.trend}</span>
              </div>
            </div>
            <div className="mt-4">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{stat.title}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value.toLocaleString()}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {quickActions.map((action, index) => (
            <Button
              key={index}
              variant="outline"
              className="h-auto py-4 flex flex-col items-center gap-3 border-gray-200 hover:border-red-300 hover:bg-red-50 transition-all"
            >
              <div className={`w-10 h-10 ${action.color} rounded-lg flex items-center justify-center`}>
                <action.icon className="w-5 h-5 text-white" />
              </div>
              <span className="text-sm font-medium text-gray-700">{action.label}</span>
            </Button>
          ))}
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Activity</h2>
            <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600">
              View All
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
          <div className="space-y-4">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className={`w-2 h-2 rounded-full mt-2 ${
                  activity.type === 'success' ? 'bg-green-500' : 'bg-blue-500'
                }`} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                  <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                    <span>{activity.user}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {activity.time}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Upcoming Events */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Upcoming Events</h2>
            <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600">
              View Calendar
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-3 bg-red-50 rounded-xl">
              <div className="w-12 h-12 bg-red-500 rounded-lg flex flex-col items-center justify-center text-white">
                <span className="text-xs font-medium">MAR</span>
                <span className="text-lg font-bold">15</span>
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900">Registration Deadline</p>
                <p className="text-sm text-gray-500">Last day for course registration</p>
              </div>
              <Badge variant="outline" className="bg-red-100 text-red-600 border-red-200">
                Urgent
              </Badge>
            </div>
            <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
              <div className="w-12 h-12 bg-gray-500 rounded-lg flex flex-col items-center justify-center text-white">
                <span className="text-xs font-medium">MAR</span>
                <span className="text-lg font-bold">20</span>
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900">Faculty Meeting</p>
                <p className="text-sm text-gray-500">Monthly department meeting</p>
              </div>
            </div>
            <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
              <div className="w-12 h-12 bg-gray-500 rounded-lg flex flex-col items-center justify-center text-white">
                <span className="text-xs font-medium">MAR</span>
                <span className="text-lg font-bold">25</span>
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900">Midterm Exams Begin</p>
                <p className="text-sm text-gray-500">Spring 2025 midterm period</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
