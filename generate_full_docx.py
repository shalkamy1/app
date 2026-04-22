import os
import glob
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

img_dir = r"C:\Users\DAR-F\.gemini\antigravity\brain\b8436daf-f3e5-4bdd-89b5-22717f5c8b42"
output_path = r"d:\ERU\lev4 sem1\graduiton project\edusphere fronend\admin kimi\app\EduSphere_Full_Documentation.docx"

doc = Document()
style = doc.styles['Normal']
style.font.name = 'Times New Roman'
style.font.size = Pt(12)

fig_counter = [1]  # mutable counter

def find_img(pattern):
    """Find the newest image matching pattern."""
    files = glob.glob(os.path.join(img_dir, pattern))
    if not files:
        return None
    # Sort by modification time, newest first
    files.sort(key=os.path.getmtime, reverse=True)
    return files[0]

def add_page(pattern, title, description, fig_prefix="4"):
    """Add a page section with screenshot and description."""
    img_path = find_img(pattern)
    if not img_path:
        print(f"  WARNING: No image found for pattern '{pattern}' - skipping {title}")
        return
    
    doc.add_heading(title, level=3)
    try:
        doc.add_picture(img_path, width=Inches(6.0))
        last_para = doc.paragraphs[-1]
        last_para.alignment = WD_ALIGN_PARAGRAPH.CENTER
    except Exception as e:
        doc.add_paragraph(f"[Image error: {e}]")
    
    # Figure caption
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(f"Figure {fig_prefix}.{fig_counter[0]} – {title}")
    run.italic = True
    run.font.size = Pt(10)
    fig_counter[0] += 1
    
    # Description
    p_desc = doc.add_paragraph(description)
    p_desc.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    doc.add_paragraph()  # spacer


# ═══════════════════════════════════════════════
#  TITLE PAGE
# ═══════════════════════════════════════════════
for _ in range(6):
    doc.add_paragraph()

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = p.add_run("EduSphere Admin Panel")
run.bold = True
run.font.size = Pt(28)
run.font.color.rgb = RGBColor(0x4F, 0x46, 0xE5)

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = p.add_run("Comprehensive System Documentation")
run.font.size = Pt(18)
run.font.color.rgb = RGBColor(0x64, 0x74, 0x8B)

doc.add_paragraph()
p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = p.add_run("All Roles: Administrator • Instructor • Student Affairs")
run.font.size = Pt(14)
run.font.color.rgb = RGBColor(0x94, 0xA3, 0xB8)

doc.add_page_break()

# ═══════════════════════════════════════════════
#  TABLE OF CONTENTS (manual)
# ═══════════════════════════════════════════════
doc.add_heading("Table of Contents", level=1)
toc_items = [
    "1. Authentication",
    "2. Administrator Role",
    "   2.1 Admin Dashboard",
    "   2.2 Student Management",
    "   2.3 Faculty Management",
    "   2.4 Course Management",
    "   2.5 Registration & Operations",
    "   2.6 Student Affairs Module",
    "   2.7 Scheduling",
    "   2.8 Academic Performance",
    "   2.9 Reports & Analytics",
    "   2.10 System Administration",
    "3. Instructor Role",
    "   3.1 Instructor Dashboard",
    "   3.2 Profile",
    "   3.3 My Courses",
    "   3.4 Grade Management",
    "   3.5 Reports",
    "4. Student Affairs Staff Role",
    "   4.1 Student Affairs Dashboard",
    "   4.2 Student Management",
    "   4.3 Student Affairs Operations",
    "   4.4 Registration Management",
    "   4.5 Reports",
]
for item in toc_items:
    p = doc.add_paragraph(item)
    p.paragraph_format.space_after = Pt(2)
    p.paragraph_format.space_before = Pt(2)

doc.add_page_break()

# ═══════════════════════════════════════════════
#  1. AUTHENTICATION
# ═══════════════════════════════════════════════
doc.add_heading("1. Authentication", level=1)
doc.add_paragraph(
    "The EduSphere Admin Panel requires authentication for all users. "
    "The system supports three distinct roles: Administrator, Instructor (Faculty Member), "
    "and Student Affairs Staff. Each role has access to specific modules and features "
    "tailored to their responsibilities within the institution."
)

add_page("login_page_*.png", "Login Page",
    "This is the Login page of the EduSphere Admin Panel. It features a modern split-screen design with "
    "institutional branding on the left side and a secure authentication form on the right. Users must "
    "enter their registered email address and password to access the system. The interface supports "
    "role-based access control, automatically redirecting users to their appropriate dashboard upon "
    "successful authentication. The login form includes input validation, error messaging for failed "
    "attempts, and a clean, professional design consistent with the platform's visual identity.")

doc.add_page_break()

# ═══════════════════════════════════════════════
#  2. ADMINISTRATOR ROLE
# ═══════════════════════════════════════════════
doc.add_heading("2. Administrator Role", level=1)
doc.add_paragraph(
    "The Administrator has full access to all system modules. This includes managing students, "
    "faculty members, courses, registrations, scheduling, academic performance tracking, "
    "reports generation, and system administration. The admin dashboard provides a comprehensive "
    "overview of the entire institution's operations."
)

# 2.1 Dashboard
doc.add_heading("2.1 Admin Dashboard", level=2)

add_page("dashboard_overview_*.png", "Admin Dashboard – Overview",
    "This is the main Admin Dashboard, titled 'University Overview'. It presents a comprehensive "
    "summary of the institution's current state through four key performance indicator (KPI) cards: "
    "Total Students, Courses, Faculty Members, and Pending Requests. Each card displays real-time "
    "data fetched from the backend. The dashboard also includes a semester selector dropdown and "
    "action buttons for 'Export Report' and 'Run Conflict Scan'. Below the KPIs, interactive "
    "charts visualize student distribution by level (bar chart) and by program (donut chart), "
    "along with a Request Status Overview showing pending, approved, and rejected requests. "
    "A 'Recent Requests' activity feed on the right sidebar displays the latest student requests "
    "with color-coded status indicators. A 'Platform Overview' widget shows aggregated statistics "
    "including total requests, programs, student levels, and approval rate with a progress bar.")

doc.add_page_break()

# 2.2 Student Management
doc.add_heading("2.2 Student Management", level=2)

add_page("students_list_page_*.png", "Students List Page",
    "This is the Students Management page, providing a centralized interface for managing all "
    "enrolled students. The page features a searchable data table with columns for Student ID, "
    "Name (with email), Program, Level, and Credit Hours. A search bar allows filtering by name, "
    "ID, or program, while dedicated 'Filters' and 'Export' buttons provide advanced filtering "
    "options and data export capabilities. Each row includes action icons for viewing student "
    "details (eye icon), editing student records (pencil icon), and deleting students (trash icon). "
    "The prominent '+ Add Student' button in the top-right corner opens the student creation modal.")

add_page("add_student_modal_*.png", "Add New Student Modal",
    "This modal dialog is used to register a new student in the system. The form contains four fields: "
    "a 'User' dropdown to link an existing user account to the student record, a 'Program' dropdown "
    "to assign the student's academic program, a 'Level' numeric field to set the student's current "
    "academic level (defaulting to 1), and a 'Credit Hours' field to specify accumulated credit hours "
    "(defaulting to 0). The modal includes 'Cancel' and 'Add Student' action buttons at the bottom. "
    "This design pattern separates user account creation from student profile assignment, allowing "
    "flexible account management.")

add_page("v2_edit_faculty_modal_*.png", "Edit Student Modal",
    "The Edit Student modal allows administrators to modify an existing student's academic information. "
    "It pre-populates fields with the student's current data, including their assigned program, "
    "academic level, and credit hours. The administrator can update any of these fields and save "
    "changes using the 'Save Changes' button, or discard modifications using 'Cancel'.")

add_page("v2_delete_faculty_dialog_*.png", "Delete Student Confirmation",
    "When an administrator clicks the delete icon on a student record, this confirmation dialog appears. "
    "It warns the admin about the permanent nature of the deletion and asks for explicit confirmation "
    "before proceeding. This two-step deletion process prevents accidental data loss. The dialog offers "
    "'Cancel' to abort the action and 'Delete' to confirm permanent removal of the student record.")

add_page("student_affairs_detail_*.png", "Student Profile Page",
    "This is the detailed Student Profile page accessed by clicking the view icon on any student record. "
    "It provides comprehensive information about an individual student, including their personal details, "
    "academic information (program, level, credit hours), enrollment status, and academic performance "
    "history. This page serves as the single source of truth for all student-related data and may "
    "include tabs or sections for grades, enrolled courses, and administrative notes.")

doc.add_page_break()

# 2.3 Faculty Management
doc.add_heading("2.3 Faculty Management", level=2)

add_page("v2_faculty_list_*.png", "Faculty Members List",
    "This is the Faculty Members management page. Unlike the table-based student list, faculty members "
    "are displayed in a visually rich card-based layout. The page header includes four summary statistic "
    "cards showing Total Faculty count, Full-Time members, Part-Time members, and total Departments. "
    "Below, a search bar with filter and export options allows the admin to find specific faculty members. "
    "Each faculty card displays the member's initials avatar (color-coded), full name with title (Dr.), "
    "employee ID, employment type badge (Full-Time/Part-Time), department, and email address. "
    "Hovering over a card reveals action buttons for viewing, editing, and deleting the faculty record.")

add_page("v2_add_faculty_modal_*.png", "Add Faculty Member Modal",
    "This modal is used to register a new faculty member. It contains three key fields: "
    "a 'User' dropdown to link an existing user account, a 'Department' dropdown to assign the "
    "faculty member to a specific academic department, and an 'Employment Type' dropdown to set "
    "their status as either Full-Time or Part-Time. The clean form design ensures quick and "
    "accurate faculty registration with proper departmental assignment.")

add_page("v2_edit_faculty_modal_*.png", "Edit Faculty Member Modal",
    "The Edit Faculty Member modal allows administrators to modify an existing faculty member's "
    "department assignment and employment type. The form pre-fills with current values, and changes "
    "can be saved or cancelled. This is useful for handling department transfers or employment "
    "status changes within the institution.")

add_page("v2_delete_faculty_dialog_*.png", "Delete Faculty Member Confirmation",
    "This confirmation dialog appears when attempting to remove a faculty member from the system. "
    "It provides a clear warning about the consequences of deletion and requires explicit confirmation. "
    "The two-button design ('Cancel' and 'Delete') ensures no accidental removals occur.")

add_page("v2_faculty_detail_*.png", "Faculty Member Detail Page",
    "This is the detailed Faculty Member profile page. It displays comprehensive information including "
    "the faculty member's personal details, academic credentials, department affiliation, employment "
    "type, teaching schedule, and assigned courses. This page provides a complete overview of a "
    "faculty member's involvement within the institution.")

doc.add_page_break()

# 2.4 Course Management
doc.add_heading("2.4 Course Management", level=2)

add_page("v2_semesters_page_*.png", "Semesters Management",
    "The Semesters Management page allows administrators to configure academic terms. Each semester "
    "entry includes a name (e.g., 'Fall 2025'), start and end dates, and an active/inactive status "
    "toggle. Administrators can create new semesters, edit existing ones, and activate or deactivate "
    "registration periods. The active semester determines which courses and sections are currently "
    "available for enrollment, making this a critical administrative function.")

add_page("v2_courses_page_*.png", "Course Catalog",
    "This is the Course Catalog page, displaying all courses offered by the institution. The table "
    "includes columns for course code, course title, credit hours, and the associated department. "
    "Administrators can search for specific courses, add new courses to the catalog, edit existing "
    "course details, or remove outdated courses. This serves as the master course registry from "
    "which sections are created each semester.")

add_page("v2_sections_page_*.png", "Sections Management",
    "The Sections page manages individual course offerings for a specific semester. Each section "
    "represents a scheduled instance of a course, with an assigned instructor, student capacity "
    "limit, meeting time, and room assignment. Administrators can create new sections, modify "
    "capacity limits, reassign instructors, and manage the overall course offerings for each "
    "academic term.")

add_page("v2_prerequisites_page_*.png", "Prerequisites Configuration",
    "This page manages course prerequisites and dependency chains. Administrators can define which "
    "courses must be completed before a student can enroll in advanced courses. The prerequisite "
    "system ensures academic integrity by enforcing completion requirements during the registration "
    "process. The interface allows adding, editing, and removing prerequisite relationships.")

doc.add_page_break()

# 2.5 Registration & Operations
doc.add_heading("2.5 Registration & Operations", level=2)

add_page("registration_hub_*.png", "Registration Hub",
    "The Registration Hub serves as the central control panel for the course enrollment process. "
    "It provides an overview of the current registration period, including important dates, enrollment "
    "limits, and active-status indicators. Administrators can monitor enrollment progress, handle "
    "registration conflicts, and manage override requests from this centralized interface. Quick "
    "action buttons provide access to manual enrollment tools and conflict resolution features.")

add_page("registration_requests_*.png", "Registration Requests",
    "This page lists all course registration requests submitted by students. Each request shows "
    "the student's name, requested course, section details, submission date, and current status "
    "(pending, approved, or rejected). Administrators can review requests against prerequisite "
    "requirements and section capacity, then approve or deny enrollment. Batch processing options "
    "allow efficient handling of multiple requests simultaneously.")

doc.add_page_break()

# 2.6 Student Affairs Module
doc.add_heading("2.6 Student Affairs Module", level=2)

add_page("student_affairs_list_*.png", "Student Affairs Staff List",
    "This page displays all student affairs personnel within the institution. It provides an "
    "overview of staff members, their assignments, contact information, and operational status. "
    "Administrators can manage staff assignments and monitor workload distribution across the "
    "student affairs department.")

add_page("student_requests_*.png", "Student Requests Management",
    "The Student Requests page centralizes all non-registration requests from students, including "
    "document issuance, academic appeals, leave requests, and complaints. Each request displays "
    "the student's name, request type, submission date, and current processing status. Administrators "
    "can review, approve, or reject requests, with a complete audit trail maintained for each action.")

add_page("student_phones_*.png", "Student Contact Directory",
    "The Student Phones page serves as a centralized contact directory for all active students. "
    "It provides quick access to student phone numbers and contact information, supporting "
    "communication needs for academic advising, emergency notifications, and administrative "
    "follow-ups. The directory supports search and filtering capabilities for efficient lookups.")

doc.add_page_break()

# 2.7 Scheduling
doc.add_heading("2.7 Scheduling", level=2)

add_page("class_schedules_*.png", "Class Schedules",
    "The Class Schedules management interface presents a comprehensive weekly view of all scheduled "
    "lectures, labs, and tutorials. The visual timetable format allows administrators to quickly "
    "identify scheduling conflicts, optimize time slot utilization, and ensure balanced distribution "
    "of classes throughout the week. Each schedule entry shows the course code, section, instructor, "
    "room assignment, and time slot.")

add_page("room_management_*.png", "Room Management",
    "The Room Management page handles campus facility administration. Administrators can register "
    "new classrooms and laboratories, define seating capacities, specify room types (lecture hall, "
    "lab, tutorial room), and monitor availability. The room inventory directly integrates with "
    "the scheduling system to prevent double-booking and optimize space utilization.")

add_page("academic_calendar_*.png", "Academic Calendar",
    "The Academic Calendar page displays the institution's official academic schedule, including "
    "semester start/end dates, examination periods, registration deadlines, holidays, and special "
    "events. This calendar serves as the primary reference for both faculty and students, ensuring "
    "alignment of all academic activities throughout the year.")

doc.add_page_break()

# 2.8 Academic Performance
doc.add_heading("2.8 Academic Performance", level=2)

add_page("grades_management_*.png", "Grades Management",
    "The Grades Management page provides a comprehensive overview of academic grading across the "
    "institution. Administrators can view and manage grade records for all courses and sections, "
    "monitor grade submission progress by faculty members, and review grade distribution patterns. "
    "The interface supports bulk operations and grade auditing capabilities to maintain academic "
    "integrity.")

add_page("gpa_overview_*.png", "GPA Overview",
    "The GPA Overview dashboard tracks institutional academic performance trends over time. It "
    "provides aggregated insights into student achievement metrics, including average GPAs by "
    "program, department, and academic level. Visual charts highlight performance trends and "
    "identify areas requiring academic support or intervention.")

add_page("transcripts_*.png", "Transcripts Management",
    "The Transcripts page manages official academic transcript requests and generation. "
    "Administrators can process transcript requests, generate official documents containing "
    "a student's complete academic history, course grades, and cumulative GPA calculations. "
    "The system supports both individual and batch transcript generation.")

doc.add_page_break()

# 2.9 Reports
doc.add_heading("2.9 Reports & Analytics", level=2)

add_page("enrollment_report_page_1775058*.png", "Enrollment Report",
    "The Enrollment Report provides comprehensive analytics on university-wide enrollment "
    "patterns. It includes detailed breakdowns by academic program, student level, gender "
    "distribution, and enrollment trends over multiple semesters. Interactive charts and "
    "summary tables support data-driven decision making for institutional planning, resource "
    "allocation, and admission strategy development.")

add_page("performance_report_page_1775058*.png", "Academic Performance Report",
    "The Academic Performance Report offers advanced analytics on institutional educational "
    "outcomes. It includes department-level performance comparisons, passing rate analysis, "
    "GPA distribution patterns, and trend analysis across semesters. This report helps "
    "administrators identify high-performing and at-risk departments, evaluate teaching "
    "effectiveness, and implement targeted academic improvement strategies.")

doc.add_page_break()

# 2.10 System Administration
doc.add_heading("2.10 System Administration", level=2)

add_page("user_management_page_*.png", "User Management",
    "The User Management page provides administrators with complete control over system user "
    "accounts. The table displays all registered users with their ID, name, email, email "
    "verification status, and account creation date. Action buttons allow viewing user details, "
    "editing user information, and deleting accounts. The '+ New User' button opens the user "
    "creation modal. This page supports search and filtering to quickly locate specific users.")

add_page("add_user_modal_*.png", "Add New User Modal",
    "The Add New User modal allows administrators to create new system accounts. The form "
    "collects essential user information including full name, email address, password, and "
    "role assignment. The role selector determines the user's access level within the system "
    "(Administrator, Faculty Member, or Student Affairs Staff). Password requirements ensure "
    "account security compliance.")

add_page("role_management_page_*.png", "Role Management",
    "The Role Management page displays all defined system roles and their associated permissions. "
    "Each role card shows the role name, description, and the number of assigned users. "
    "Administrators can create new roles, modify existing role permissions, or remove unused roles. "
    "This granular permission system ensures proper access control across all system modules.")

add_page("system_settings_page_*.png", "System Settings",
    "The System Settings page provides centralized configuration for the entire platform. It is "
    "organized into tabs including General Setup (institution name, contact information), "
    "Appearance (theme, branding), Security (password policies, session management), and "
    "Notifications (email alerts, system notifications). These settings control the global "
    "behavior and presentation of the EduSphere platform.")

doc.add_page_break()

# ═══════════════════════════════════════════════
#  3. INSTRUCTOR ROLE
# ═══════════════════════════════════════════════
doc.add_heading("3. Instructor Role", level=1)
doc.add_paragraph(
    "Instructors (Faculty Members) have access to a focused set of features related to their "
    "teaching responsibilities. The instructor portal provides tools for managing courses, "
    "tracking student performance, submitting grades, and viewing institutional reports. "
    "The interface is streamlined to support daily teaching activities efficiently."
)

doc.add_heading("3.1 Instructor Dashboard", level=2)
add_page("instructor_dashboard_1775058*.png", "Instructor Dashboard",
    "The Instructor Dashboard provides a personalized overview of the faculty member's current "
    "academic responsibilities. It displays four key metrics: active courses for the semester, "
    "total student capacity across all sections, scheduled teaching days per week, and average "
    "session duration. Below, a 'My Courses' table lists each assigned course with its code, "
    "name, schedule, capacity, and type (Lecture/Tutorial). A side panel shows 'My Schedule' "
    "with upcoming class sessions and a 'Course Summary' widget. The dashboard also includes "
    "a 'Sessions by Type' chart and quick action buttons for 'Export Grades' and 'Grade Submissions'. "
    "A semester selector in the header allows switching between academic terms.")

doc.add_heading("3.2 Instructor Profile", level=2)
add_page("instructor_profile_1775058*.png", "Instructor Profile",
    "The Instructor Profile page displays the faculty member's complete personal and professional "
    "information. This includes their full name, academic title, email address, department "
    "affiliation, employment type (Full-Time/Part-Time), and any additional institutional details. "
    "Faculty members can view their profile information but may have limited edit capabilities "
    "depending on system configuration.")

doc.add_heading("3.3 My Courses", level=2)
add_page("instructor_courses_1775059*.png", "My Courses Page",
    "The My Courses page lists all courses currently assigned to the instructor for the active "
    "semester. Each course card displays the course code, title, section number, schedule details, "
    "enrolled student count, and capacity. Action buttons allow the instructor to navigate to "
    "the detailed course workspace where they can manage materials, track attendance, and submit "
    "grades for each course.")

add_page("instructor_course_details_*.png", "Course Workspace",
    "The Course Workspace is the detailed management interface for a specific course. It provides "
    "tabbed sections for managing Students & Grades (enrolled student list with grade entry), "
    "Course Components (assignments, exams, participation), Materials (uploaded lecture notes and "
    "resources), and Attendance tracking. This is the primary workspace where instructors conduct "
    "their day-to-day course management activities.")

doc.add_heading("3.4 Grade Management", level=2)
add_page("instructor_grades_1775059*.png", "Instructor Grades View",
    "The Instructor's Grade Management page provides a focused interface for managing student "
    "grades across all assigned courses. Instructors can view enrolled students per section, "
    "enter individual grades, track grade submission progress, and submit final grades for "
    "administrative approval. The interface supports grade entry validation and provides "
    "distribution statistics for quality assurance.")

doc.add_heading("3.5 Instructor Reports", level=2)
add_page("instructor_enrollment_report_*.png", "Instructor Enrollment Report",
    "The Enrollment Report viewed from the instructor's perspective provides insights into "
    "student enrollment patterns relevant to the faculty member's department and courses. "
    "It shows enrollment trends, section fill rates, and departmental statistics that help "
    "instructors understand their teaching context and plan accordingly.")

add_page("instructor_performance_report_*.png", "Instructor Performance Report",
    "The Performance Report for instructors shows academic outcome analytics across their "
    "courses and department. It includes pass rates, grade distributions, GPA trends, and "
    "comparative performance metrics. This helps faculty members evaluate their teaching "
    "effectiveness and identify students who may need additional academic support.")

doc.add_page_break()

# ═══════════════════════════════════════════════
#  4. STUDENT AFFAIRS STAFF ROLE
# ═══════════════════════════════════════════════
doc.add_heading("4. Student Affairs Staff Role", level=1)
doc.add_paragraph(
    "Student Affairs staff members have access to student management, registration operations, "
    "and student services modules. Their role focuses on supporting students through request "
    "processing, registration management, and maintaining accurate student records. The Student "
    "Affairs dashboard provides an operations-focused overview with request processing tools."
)

doc.add_heading("4.1 Student Affairs Dashboard", level=2)
add_page("student_affairs_dashboard_*.png", "Student Affairs Dashboard",
    "The Student Affairs Dashboard is specifically designed for student affairs personnel. It "
    "displays four key operational metrics: Pending Requests (awaiting review), Approved requests "
    "count with approval rate percentage, Active Students (total enrolled), and Rejected requests "
    "count. The 'Request Status Overview' section provides a color-coded summary (Pending in amber, "
    "Approved in green, Rejected in red). A 'Requests by Type' horizontal bar chart breaks down "
    "requests into categories (Other, Complaint, Certificate, Leave, Transcript). The 'Recent "
    "Requests' table shows the latest submissions with student name, type, status badge, and date. "
    "Action buttons include 'Export Report' and 'Process Requests' for batch operations. "
    "A 'Quick Actions' panel provides direct links to common tasks.")

doc.add_heading("4.2 Student Management (Affairs View)", level=2)
add_page("student_affairs_students_list_*.png", "Students List (Affairs View)",
    "The Students List as viewed by Student Affairs staff provides the same comprehensive student "
    "directory with search and filter capabilities. Staff can view student records, access profiles, "
    "and perform student-affairs-specific operations. While the data structure is similar to the "
    "admin view, the available actions may be limited based on the Student Affairs role permissions.")

doc.add_heading("4.3 Student Affairs Operations", level=2)
add_page("student_affairs_profile_info_*.png", "Student Affairs Staff Directory",
    "This page displays the Student Affairs department's staff directory and organizational "
    "structure. It shows staff members, their roles, contact information, and assignment areas. "
    "This view helps coordinate workload distribution and ensures proper coverage of all "
    "student service areas.")

add_page("student_affairs_student_requests_*.png", "Student Requests Processing",
    "The Student Requests page from the Student Affairs perspective provides tools for processing "
    "incoming student requests. Staff can review request details, communicate with students, "
    "update request status, and maintain processing records. The interface supports filtering "
    "by request type and status for efficient workflow management.")

add_page("student_affairs_phone_directory_*.png", "Student Phone Directory (Affairs View)",
    "The Student Phone Directory accessible to Student Affairs staff enables quick contact lookup "
    "for student communication. This is essential for following up on requests, emergency contacts, "
    "and administrative communications. The directory integrates with the student database for "
    "real-time contact information accuracy.")

doc.add_heading("4.4 Registration Management (Affairs View)", level=2)
add_page("student_affairs_registration_management_loaded_*.png", "Registration Management",
    "The Registration Management page from the Student Affairs perspective allows staff to assist "
    "students with enrollment issues, process manual registration overrides, and monitor "
    "registration progress. Staff can view current registration status, handle special cases, "
    "and ensure smooth enrollment operations for the active semester.")

add_page("student_affairs_requests_general_*.png", "General Requests Page",
    "This page provides a comprehensive view of all requests processed through the Student Affairs "
    "department. It includes filtering capabilities by date range, request type, and status, "
    "supporting efficient request management and historical tracking of all student interactions.")

doc.add_heading("4.5 Student Affairs Reports", level=2)
add_page("student_affairs_enrollment_reports_*.png", "Enrollment Report (Affairs View)",
    "The Enrollment Report from the Student Affairs perspective provides enrollment analytics "
    "relevant to student services operations. It helps staff understand enrollment patterns, "
    "anticipate service demand, and plan resource allocation for student support activities.")

add_page("student_affairs_performance_reports_*.png", "Performance Report (Affairs View)",
    "The Academic Performance Report accessible to Student Affairs staff provides insights into "
    "student achievement patterns. This information supports academic advising, early intervention "
    "for at-risk students, and evidence-based decision making for student support programs.")

# ═══════════════════════════════════════════════
#  SAVE
# ═══════════════════════════════════════════════
doc.save(output_path)
print(f"\n✅ Document saved successfully to:\n   {output_path}")
print(f"   Total figures: {fig_counter[0] - 1}")
