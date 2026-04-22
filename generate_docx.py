import os
import glob
from docx import Document
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH

img_dir = r"C:\Users\DAR-F\.gemini\antigravity\brain\b8436daf-f3e5-4bdd-89b5-22717f5c8b42"
output_path = r"d:\ERU\lev4 sem1\graduiton project\edusphere fronend\admin kimi\app\Admin_Pages_Documentation_v2.docx"

doc = Document()
style = doc.styles['Normal']
style.font.name = 'Times New Roman'
style.font.size = Pt(12)

doc.add_heading("For Admin Transactions", level=1)

count = 1

def add_section(pattern, title, description):
    global count
    files = glob.glob(os.path.join(img_dir, pattern))
    if not files:
        print(f"Skipping {title}, no images found matching {pattern}")
        return
    img_path = files[0]
    
    doc.add_heading(title, level=2)
    try:
        doc.add_picture(img_path, width=Inches(6.0))
    except Exception as e:
        doc.add_paragraph(f"[Image missing or load error: {e}]")
        
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(f"Figure 4.{18+count} {title} (Website)")
    run.italic = True
    
    p_desc = doc.add_paragraph(description)
    p_desc.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    count += 1

sections = [
    ("login_page_*.png", "Login Page", "This is the Login page where administrators can securely authenticate. It features a modern split-screen design with university branding on the left and a secure login form on the right requiring an email and password."),
    ("dashboard_overview_*.png", "Admin Dashboard", "This is the Admin Dashboard screen. It provides a comprehensive university overview with live data, including total enrolled students, available courses, active faculty members, and pending requests. The dashboard features informative visualizations such as student distribution by level and program, allowing for quick insights and data-driven decision-making."),
    ("students_list_page_*.png", "Students List Page", "This is the Students Management page, where the admin can view and manage all enrolled students. The table displays key details such as student ID, name, program, level, and accumulated credit hours. The admin can use search, filter, and export functionalities, as well as perform quick actions like viewing, editing, or deleting student records."),
    ("add_student_modal_*.png", "Add Student Modal", "This is the modal form used to add a new student to the system. It allows the admin to link a user account, select their academic program, and define their current level and credit hours before saving the new record."),
    ("faculty_list_page_*.png", "Faculty Members Page", "This is the Faculty Members page, which provides an overview of all instructors in the institution. Top indicator cards summarize total faculty, full-time versus part-time counts, and the number of departments. The grid displays faculty profiles with their contact information, department, and employment type, along with action buttons for detailed management."),
    ("add_faculty_modal_*.png", "Add Faculty Modal", "This is the modal used to register a new faculty member. The admin selects a user account, assigns them to a specific department, and sets their employment type (Full-Time or Part-Time) to complete their academic profile."),
    ("student_affairs_list_*.png", "Student Affairs Page", "This is the Student Affairs management module. It allows the administration to oversee student affairs personnel, tracking their assignments, contact information, and overall status within the institution's operational structure."),
    ("student_requests_page_*.png", "Student Requests Page", "This page displays pending and processed student requests, such as document issuance or academic appeals. It provides the administration with a centralized view to review, approve, or reject incoming requests efficiently."),
    ("student_phones_page_*.png", "Student Phones Management", "This is the Student Phones directory. It serves as a centralized contact database, ensuring the administration has up-to-date and accurate phone numbers for all active students for communication and emergency purposes."),
    ("registration_hub_page_*.png", "Registration Hub", "This is the Registration Hub, serving as the central control panel for course enrollment. It provides an overview of current registration limits, important dates, and links to resolve scheduling conflicts and process enrollment requests."),
    ("registration_requests_page_*.png", "Registration Requests", "This page lists all course registration requests submitted by students. Administrators can review the requested courses against prerequisites and capacities, and subsequently approve or deny enrollment."),
    ("semesters_page_*.png", "Semesters Management", "This is the Semesters configuration page. It allows administrators to define academic terms, set start and end dates, and toggle the active registration status for each semester, ensuring the system aligns with the academic calendar."),
    ("courses_page_*.png", "Course Catalog Page", "This is the Course Catalog page. It provides a comprehensive list of all courses offered by the institution, detailing course codes, titles, credit hours, and associated departments, enabling robust academic curriculum management."),
    ("sections_page_*.png", "Sections Management", "This is the Sections page, where individual course offerings are managed for a specific semester. Administrators can assign instructors, define student capacity limits, and schedule class timings for each section."),
    ("prerequisites_page_*.png", "Prerequisites Page", "This page manages course dependencies. The admin can configure prerequisite requirements for advanced courses, ensuring students have completed necessary foundational subjects before enrollment."),
    ("schedules_page_*.png", "Class Schedules Page", "This is the Class Schedules management interface. It presents a weekly view of all scheduled lectures and labs, allowing administrators to optimize time slots, assign rooms, and prevent instructional overlaps."),
    ("rooms_page_*.png", "Room Management Page", "This page is used to manage campus facilities. Administrators can add new classrooms or laboratories, define their seating capacities, and monitor their availability to efficiently allocate space for scheduled sections."),
    ("calendar_page_*.png", "Academic Calendar Page", "This is the Academic Calendar page. It highlights significant institutional dates, such as midterms, finals, and holidays, providing a unified schedule for both faculty and students to follow throughout the academic year."),
    ("grades_management_page_*.png", "Grades Management", "This page allows the administration to oversee academic grading. It displays course-level grade distributions and individual student performance, facilitating transcript generation and academic standing reviews."),
    ("gpa_overview_page_*.png", "GPA Overview", "This is the GPA Overview dashboard. It tracks institutional academic performance trends over time, providing aggregated insights into student achievement and highlighting areas needing academic support."),
    ("transcripts_page_*.png", "Transcripts Management", "This page manages student transcript requests. Administrators can generate, review, and issue official academic transcripts containing a student's complete grading history and cumulative GPA."),
    ("enrollment_report_page_*.png", "Enrollment Report", "This is the Enrollment Report analytics page. It visualizes university-wide enrollment statistics, breaking down data by program, level, and demographic factors to aid in strategic institutional planning."),
    ("performance_report_page_*.png", "Performance Report", "This page provides an Academic Performance Report. It offers advanced analytics on passing rates, departmental performance comparisons, and grade distributions to evaluate institutional educational outcomes."),
    ("instructor_dashboard_*.png", "Instructor Dashboard", "This is the Instructor Dashboard. It provides a quick overview of the faculty member's current academic responsibilities, including active courses, enrolled students, pending assignments, and quick actions."),
    ("instructor_profile_*.png", "Instructor Profile", "This is the Instructor Profile page. It displays the faculty member's personal information, contact details, academic department, and employment status within the institution."),
    ("instructor_courses_*.png", "Instructor Courses", "This page lists all the courses currently assigned to the instructor. It provides an at-a-glance view of their teaching load, schedule, and quick access to individual course management areas."),
    ("instructor_course_details_*.png", "Course Details (Workspace)", "This is the detailed Course Workspace for instructors. It allows faculty to manage specific course components, upload materials, track student attendance, and monitor enrolled students' performance for that specific course."),
    ("instructor_grades_*.png", "Instructor Grades", "This is the Grades management page for instructors. It enables faculty members to input, review, and submit final grades for the courses they teach, ensuring accurate academic records.")
]

for pattern, title, desc in sections:
    add_section(pattern, title, desc)

doc.save(output_path)
print(f"Document saved successfully to {output_path}")
