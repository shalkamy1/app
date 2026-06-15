// Database Types based on EduSphere Schema

export interface User {
  id: number;
  name: string;
  email: string;
  role?: string;
  email_verified_at?: string;
  profile_picture_url?: string;
  created_at: string;
  updated_at?: string;
}

export interface Program {
  id: number;
  name: string;
  students_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Student {
  id: number;
  user_id: number;
  user?: User;
  credit_hours: number;
  program_id?: number;
  program: Program | string;
  level: number;
  is_honor_eligible: boolean;
  code?: string | number;
  created_at?: string;
  updated_at?: string;
}

export interface StudentPhone {
  id: number;
  student_id: number;
  phone: string;
  created_at?: string;
  updated_at?: string;
}

export interface FacultyMember {
  id: number;
  user_id: number;
  user?: User;
  department: string;
  employment_type: 'professor' | 'teacher_assistant' | 'teaching assistant' | 'full_time' | 'part_time';
  status?: string;
  created_at?: string;
  updated_at?: string;
}

export interface StudentAffair {
  id: number;
  user_id: number;
  user?: User;
  department: string;
  created_at?: string;
  updated_at?: string;
}

export interface CourseProgram {
  id: number;
  program_id: number;
  program_name: string | null;
  level: number;
}

export interface Course {
  id: number;
  credit_hours: number;
  code: string;
  description?: string;
  has_lab: boolean;
  exam_duration_override?: number;
  programs?: CourseProgram[];
  title: string;
  prerequisites?: { id: number; code: string; title: string; }[];
  created_at?: string;
  updated_at?: string;
}

export interface SpatieMedia {
  id: number;
  model_type: string;
  model_id: number;
  uuid?: string;
  collection_name: string;
  name: string;
  file_name: string;
  mime_type: string;
  disk: string;
  size: number;
  original_url: string;
  preview_url?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CourseMaterial {
  id: number;
  course_id: number;
  course?: Course;
  material_name: string;
  media?: SpatieMedia[];
  created_at?: string;
  updated_at?: string;
}

export interface CoursePrerequisite {
  id: number;
  course_id: number;
  prerequisite_course_id: number;
  created_at?: string;
  updated_at?: string;
}

export interface Semester {
  id: number;
  name: string;
  type: 'fall' | 'spring' | 'summer';
  academic_year: string;
  start_date: string;
  end_date: string;
  registration_start_date: string | null;
  registration_end_date: string | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface TeacherCourse {
  id: number;
  semester_id: number;
  semester?: Semester;
  teacher_id: number;
  teacher?: FacultyMember;
  course_id: number;
  course?: Course;
  schedule?: string;
  day?: 'Saturday' | 'Sunday' | 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday';
  capacity: number;
  duration: number;
  session_type: 'lecture' | 'lab' | 'tutorial' | 'seminar';
  room?: string;
  section?: string;
  studentCourses?: StudentCourse[];
  gradeComponents?: GradeComponent[];
  created_at?: string;
  updated_at?: string;
}

export interface StudentCourse {
  id: number;
  student_id: number;
  student?: Student;
  teacher_course_id: number;
  teacher_course?: TeacherCourse;
  status: 'enrolled' | 'completed' | 'dropped' | 'failed';
  total_score?: number;
  letter_grade?: string;
  grade_points?: number;
  registered_at: string;
  created_at?: string;
  updated_at?: string;
}

export interface GradeComponent {
  id: number;
  teacher_course_id: number;
  name: string;
  type: 'final_exam' | 'midterm' | 'quiz' | 'assignment' | 'participation' | 'lab_exam' | 'other';
  max_score: number;
  weight_percentage: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Grade {
  id: number;
  student_course_id: number;
  grade_component_id: number;
  score: number;
  remarks?: string;
  created_at?: string;
  updated_at?: string;
}

export interface StudentRequest {
  id: number;
  student_id: number;
  student?: Student;
  student_affair_id?: number;
  student_affair?: StudentAffair;
  request_type: 'transcript' | 'certificate' | 'leave' | 'complaint' | 'other';
  details?: string;
  status: 'pending' | 'approved' | 'rejected' | 'in_progress';
  comment?: string;
  attachment_url?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Role {
  id: number;
  name: string;
  guard_name: string;
  created_at?: string;
  updated_at?: string;
}

export interface Permission {
  id: number;
  name: string;
  guard_name: string;
  created_at?: string;
  updated_at?: string;
}

// Extended types for UI
export interface DashboardStats {
  totalStudents: number;
  pendingExcuses: number;
  newComplaints: number;
  warningsIssued: number;
}

export interface RecentLog {
  id: number;
  user: string;
  action: string;
  timestamp: string;
  type: 'success' | 'warning' | 'info';
}

export interface NavItem {
  label: string;
  icon: string;
  href: string;
  active?: boolean;
  badge?: number;
}
