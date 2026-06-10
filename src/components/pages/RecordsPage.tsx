import { useState } from 'react';
import { 
  Search, 
  FileText, 
  Download, 
  Filter, 
  GraduationCap, 
  Calendar, 
  CheckCircle2,
  MoreVertical,
  Upload
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { studentCourses, getStudentWithUser, getCourseById, teacherCourses } from '@/data/mockData';

interface EnrollmentWithDetails {
  id: number;
  student_id: number;
  teacher_course_id: number;
  status: 'enrolled' | 'completed' | 'dropped' | 'failed';
  total_score: number | null;
  letter_grade: string | null;
  registered_at: string;
  student?: {
    id: number;
    user_id: number;
    credit_hours: number;
    program: string | { name?: string } | null;
    level: number;
    is_honor_eligible: boolean;
    code?: string | number;
    user?: {
      name: string;
      email: string;
    };
  };
  course?: {
    id: number;
    code: string;
    title: string;
    credit_hours: number;
  };
}

export function RecordsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('enrollments');

  // Get enrollments with student and course info
  const enrollments: EnrollmentWithDetails[] = studentCourses.map((sc) => {
    const student = getStudentWithUser(sc.student_id);
    const teacherCourse = teacherCourses.find((tc) => tc.id === sc.teacher_course_id);
    const course = teacherCourse ? getCourseById(teacherCourse.course_id) : undefined;
    return { ...sc, student, course };
  });

  const filteredEnrollments = enrollments.filter((e) => {
    const matchesSearch = !searchQuery || 
      e.student?.user?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.course?.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.course?.code.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  const statusColors: Record<string, string> = {
    enrolled: 'bg-blue-50 text-blue-600 border-blue-200',
    completed: 'bg-green-50 text-green-600 border-green-200',
    dropped: 'bg-gray-50 text-gray-600 border-gray-200',
    failed: 'bg-red-50 text-red-600 border-red-200',
  };

  const getGradeColor = (grade?: string) => {
    if (!grade) return 'text-gray-500';
    if (grade.startsWith('A')) return 'text-green-600';
    if (grade.startsWith('B')) return 'text-blue-600';
    if (grade.startsWith('C')) return 'text-amber-600';
    if (grade.startsWith('D')) return 'text-orange-600';
    return 'text-red-600';
  };

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Records and Enrollment</h1>
          <p className="text-gray-500">Manage student enrollments and academic records</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Upload className="w-4 h-4" />
            Import
          </Button>
          <Button className="bg-red-500 hover:bg-red-600 text-white gap-2">
            <Download className="w-4 h-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-white border border-gray-200 p-1 rounded-xl">
          <TabsTrigger 
            value="enrollments" 
            className="px-4 py-2 rounded-lg data-[state=active]:bg-red-500 data-[state=active]:text-white"
          >
            <GraduationCap className="w-4 h-4 mr-2" />
            Enrollments
          </TabsTrigger>
          <TabsTrigger 
            value="grades"
            className="px-4 py-2 rounded-lg data-[state=active]:bg-red-500 data-[state=active]:text-white"
          >
            <FileText className="w-4 h-4 mr-2" />
            Grades
          </TabsTrigger>
          <TabsTrigger 
            value="transcripts"
            className="px-4 py-2 rounded-lg data-[state=active]:bg-red-500 data-[state=active]:text-white"
          >
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Transcripts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="enrollments" className="mt-4 space-y-4">
          {/* Filters */}
          <Card className="p-4">
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input 
                    type="text"
                    placeholder="Search enrollments..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Button variant="outline" className="gap-2">
                <Filter className="w-4 h-4" />
                Filters
              </Button>
            </div>
          </Card>

          {/* Enrollments Table */}
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Course
                    </th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Grade
                    </th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Registered
                    </th>
                    <th className="text-left px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredEnrollments.slice(0, 10).map((enrollment) => (
                    <tr key={enrollment.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-red-400 to-red-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                            {enrollment.student?.user?.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{enrollment.student?.user?.name}</p>
                            <p className="text-xs text-gray-500">Code: {enrollment.student?.code || 'N/A'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-gray-900">{enrollment.course?.title}</p>
                          <p className="text-xs text-gray-500">{enrollment.course?.code}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Badge 
                          variant="outline" 
                          className={`text-xs capitalize ${statusColors[enrollment.status]}`}
                        >
                          {enrollment.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        {enrollment.letter_grade ? (
                          <div>
                            <span className={`font-bold ${getGradeColor(enrollment.letter_grade)}`}>
                              {enrollment.letter_grade}
                            </span>
                            <span className="text-sm text-gray-500 ml-2">
                              ({enrollment.total_score}%)
                            </span>
                          </div>
                        ) : (
                          <span className="text-sm text-gray-400">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          {new Date(enrollment.registered_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="w-8 h-8 rounded-full hover:bg-gray-100">
                              <MoreVertical className="w-4 h-4 text-gray-400" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>View Details</DropdownMenuItem>
                            <DropdownMenuItem>Edit Grade</DropdownMenuItem>
                            <DropdownMenuItem>Drop Course</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="grades" className="mt-4">
          <Card className="p-12 text-center">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Grade Management</h3>
            <p className="text-gray-500 mb-4">Select a course to manage grades</p>
            <Button className="bg-red-500 hover:bg-red-600 text-white">
              Select Course
            </Button>
          </Card>
        </TabsContent>

        <TabsContent value="transcripts" className="mt-4">
          <Card className="p-12 text-center">
            <CheckCircle2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Transcript Requests</h3>
            <p className="text-gray-500 mb-4">Manage student transcript requests</p>
            <Button className="bg-red-500 hover:bg-red-600 text-white">
              View Requests
            </Button>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
