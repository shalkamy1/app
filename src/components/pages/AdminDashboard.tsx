import { useState } from 'react';
import { FileClock, MessageSquare, Users, Search, Bell } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { StatCards } from '@/components/dashboard/StatCards';
import { RequestsTable } from '@/components/dashboard/RequestsTable';
import { RecentLogs } from '@/components/dashboard/RecentLogs';
import { dashboardStats, recentLogs, studentRequests } from '@/data/mockData';
import type { StudentRequest } from '@/types/database';

type TabValue = 'medical' | 'complaints' | 'students';

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<TabValue>('medical');
  const [requests, setRequests] = useState<StudentRequest[]>(studentRequests);
  const [searchQuery, setSearchQuery] = useState('');

  // Filter requests based on tab and search
  const getFilteredRequests = (type: TabValue): StudentRequest[] => {
    let filtered = requests;
    
    // Filter by type
    if (type === 'medical') {
      filtered = filtered.filter(r => r.request_type === 'leave');
    } else if (type === 'complaints') {
      filtered = filtered.filter(r => r.request_type === 'complaint');
    }
    
    // Filter by search
    if (searchQuery) {
      filtered = filtered.filter(r => {
        return r.details?.toLowerCase().includes(searchQuery.toLowerCase()) ||
               r.request_type.toLowerCase().includes(searchQuery.toLowerCase());
      });
    }
    
    return filtered;
  };

  const handleApprove = (id: number) => {
    setRequests(prev => prev.map(r => 
      r.id === id ? { ...r, status: 'approved' as const } : r
    ));
  };

  const handleReject = (id: number) => {
    setRequests(prev => prev.map(r => 
      r.id === id ? { ...r, status: 'rejected' as const } : r
    ));
  };

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          </div>
          <p className="text-gray-500 ml-10">Manage university services and student requests</p>
        </div>
        
        {/* Search and Notifications */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input 
              type="text"
              placeholder="Search records..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-64 pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-full text-sm focus:ring-2 focus:ring-red-500"
            />
          </div>
          <Button 
            variant="outline" 
            size="icon"
            className="relative rounded-full border-gray-200"
          >
            <Bell className="w-5 h-5 text-gray-600" />
            <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
              1
            </span>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <StatCards stats={dashboardStats} />

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tabs and Table */}
        <div className="lg:col-span-2">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as TabValue)} className="w-full">
            <TabsList className="bg-white border border-gray-200 p-1 rounded-xl mb-4">
              <TabsTrigger 
                value="medical" 
                className="px-4 py-2 rounded-lg data-[state=active]:bg-red-500 data-[state=active]:text-white"
              >
                <FileClock className="w-4 h-4 mr-2" />
                Medical Excuses
              </TabsTrigger>
              <TabsTrigger 
                value="complaints"
                className="px-4 py-2 rounded-lg data-[state=active]:bg-red-500 data-[state=active]:text-white"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                Complaints
              </TabsTrigger>
              <TabsTrigger 
                value="students"
                className="px-4 py-2 rounded-lg data-[state=active]:bg-red-500 data-[state=active]:text-white"
              >
                <Users className="w-4 h-4 mr-2" />
                Students List
              </TabsTrigger>
            </TabsList>

            <TabsContent value="medical" className="mt-0">
              <RequestsTable 
                requests={getFilteredRequests('medical')} 
                type="medical"
                onApprove={handleApprove}
                onReject={handleReject}
              />
            </TabsContent>

            <TabsContent value="complaints" className="mt-0">
              <RequestsTable 
                requests={getFilteredRequests('complaints')} 
                type="complaints"
                onApprove={handleApprove}
                onReject={handleReject}
              />
            </TabsContent>

            <TabsContent value="students" className="mt-0">
              <RequestsTable 
                requests={getFilteredRequests('students')} 
                type="all"
                onApprove={handleApprove}
                onReject={handleReject}
              />
            </TabsContent>
          </Tabs>
        </div>

        {/* Recent Logs */}
        <div className="lg:col-span-1">
          <RecentLogs logs={recentLogs} />
        </div>
      </div>
    </div>
  );
}
