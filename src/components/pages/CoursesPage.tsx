import { useState } from 'react';
import { Search, Plus, BookOpen, Clock, MoreVertical, FileText, GraduationCap } from 'lucide-react';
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
import { courses, courseMaterials } from '@/data/mockData';

export function CoursesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [creditFilter, setCreditFilter] = useState('all');

  // Filter courses
  const filteredCourses = courses.filter(course => {
    const matchesSearch = !searchQuery || 
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.code.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCredit = creditFilter === 'all' || course.credit_hours === parseInt(creditFilter);
    
    return matchesSearch && matchesCredit;
  });

  const getCourseMaterialsCount = (courseId: number) => {
    return courseMaterials.filter(m => m.course_id === courseId).length;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Curriculum Management</h1>
          <p className="text-gray-500">Manage courses and academic materials</p>
        </div>
        <Button className="bg-red-500 hover:bg-red-600 text-white gap-2">
          <Plus className="w-4 h-4" />
          Add Course
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <Card className="p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
            <BookOpen className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{courses.length}</p>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Total Courses</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
            <Clock className="w-6 h-6 text-green-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">186</p>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Credit Hours</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center">
            <FileText className="w-6 h-6 text-amber-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{courseMaterials.length}</p>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Materials</p>
          </div>
        </Card>
        <Card className="p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-50 rounded-xl flex items-center justify-center">
            <GraduationCap className="w-6 h-6 text-purple-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">52</p>
            <p className="text-xs text-gray-500 uppercase tracking-wide">Prerequisites</p>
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
                placeholder="Search courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <Select value={creditFilter} onValueChange={setCreditFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Credit Hours" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Credits</SelectItem>
              <SelectItem value="2">2 Credits</SelectItem>
              <SelectItem value="3">3 Credits</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCourses.map((course) => (
          <Card key={course.id} className="p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-red-500" />
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="w-8 h-8 rounded-full hover:bg-gray-100">
                    <MoreVertical className="w-4 h-4 text-gray-400" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>Edit Course</DropdownMenuItem>
                  <DropdownMenuItem>Manage Materials</DropdownMenuItem>
                  <DropdownMenuItem>Set Prerequisites</DropdownMenuItem>
                  <DropdownMenuItem className="text-red-500">Delete</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            
            <div className="mb-4">
              <Badge variant="outline" className="mb-2 text-xs">
                {course.code}
              </Badge>
              <h3 className="font-semibold text-gray-900 line-clamp-2">{course.title}</h3>
              {course.description && (
                <p className="text-sm text-gray-500 mt-1 line-clamp-2">{course.description}</p>
              )}
            </div>

            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4 text-gray-400" />
                <span>{course.credit_hours} hrs</span>
              </div>
              <div className="flex items-center gap-1">
                <FileText className="w-4 h-4 text-gray-400" />
                <span>{getCourseMaterialsCount(course.id)} materials</span>
              </div>
              {course.has_lab && (
                <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200 text-xs">
                  Lab
                </Badge>
              )}
            </div>
          </Card>
        ))}
      </div>

      {filteredCourses.length === 0 && (
        <div className="py-12 text-center">
          <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500">No courses found</p>
        </div>
      )}
    </div>
  );
}
