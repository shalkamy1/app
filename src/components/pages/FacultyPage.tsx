import { useState } from 'react';
import { Search, Plus, Mail, MoreVertical, Building2, Briefcase, GraduationCap, Users } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { facultyMembers, getUserById } from '@/data/mockData';

export function FacultyPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // Get unique departments
  const departments = Array.from(new Set(facultyMembers.map(f => f.department)));

  // Filter faculty
  const filteredFaculty = facultyMembers.filter(faculty => {
    const user = getUserById(faculty.user_id);
    const matchesSearch = !searchQuery || 
      user?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faculty.department.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesDepartment = departmentFilter === 'all' || faculty.department === departmentFilter;
    const matchesType = typeFilter === 'all' || faculty.employment_type === typeFilter;
    
    return matchesSearch && matchesDepartment && matchesType;
  });

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      full_time: 'bg-green-50 text-green-600 border-green-200',
      part_time: 'bg-amber-50 text-amber-600 border-amber-200',
      contract: 'bg-blue-50 text-blue-600 border-blue-200',
    };
    return colors[type] || 'bg-gray-50 text-gray-600 border-gray-200';
  };

  const getTypeLabel = (type: string) => {
    return type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Faculty Management</h1>
          <p className="text-gray-500">Manage faculty members and departments</p>
        </div>
        <Button className="bg-red-500 hover:bg-red-600 text-white gap-2">
          <Plus className="w-4 h-4" />
          Add Faculty
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
            <Users className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{facultyMembers.length}</p>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Total Faculty</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
            <Briefcase className="w-6 h-6 text-green-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">
              {facultyMembers.filter(f => f.employment_type === 'full_time').length}
            </p>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Full-time</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">
              {facultyMembers.filter(f => f.employment_type === 'part_time').length}
            </p>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Part-time</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center">
            <Building2 className="w-6 h-6 text-purple-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{departments.length}</p>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Departments</p>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input 
                type="text"
                placeholder="Search faculty..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="All Departments" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              {departments.map(dept => (
                <SelectItem key={dept} value={dept}>{dept}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="full_time">Full-time</SelectItem>
              <SelectItem value="part_time">Part-time</SelectItem>
              <SelectItem value="contract">Contract</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Faculty Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredFaculty.map((faculty) => {
          const user = getUserById(faculty.user_id);
          return (
            <Card key={faculty.id} className="p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="w-14 h-14 bg-gradient-to-br from-red-400 to-red-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                  {user?.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="w-8 h-8 rounded-full hover:bg-gray-100">
                      <MoreVertical className="w-4 h-4 text-gray-400" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>View Profile</DropdownMenuItem>
                    <DropdownMenuItem>Edit Details</DropdownMenuItem>
                    <DropdownMenuItem>View Courses</DropdownMenuItem>
                    <DropdownMenuItem className="text-red-500">Deactivate</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              
              <div className="mb-4">
                <h3 className="font-semibold text-gray-900">{user?.name}</h3>
                <p className="text-sm text-gray-500">{user?.email}</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Building2 className="w-4 h-4 text-gray-400" />
                  <span>{faculty.department}</span>
                </div>
                <div className="flex items-center justify-between">
                  <Badge 
                    variant="outline" 
                    className={`text-xs capitalize ${getTypeBadge(faculty.employment_type)}`}
                  >
                    {getTypeLabel(faculty.employment_type)}
                  </Badge>
                  <Button variant="ghost" size="icon" className="w-8 h-8 rounded-full hover:bg-gray-100">
                    <Mail className="w-4 h-4 text-gray-500" />
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {filteredFaculty.length === 0 && (
        <div className="py-12 text-center">
          <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No faculty members found</p>
        </div>
      )}
    </div>
  );
}
