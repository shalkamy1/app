# EduSphere Admin Panel

The staff side of EduSphere, a university management system built as a graduation project at the Egyptian Russian University. Administrators, faculty members and Student Affairs staff use it to manage students, courses, registration, grades and attendance.

It is a React and TypeScript single-page app that talks to the [EduSphere Laravel API](https://github.com/shalkamy1/edusphere_backend).

## Features

**Teaching**

- QR attendance: start a timed session for a class and show the code to students. The code refreshes every two minutes, and each session lists who attended.
- Grading: define weighted grade components for a course, enter scores for the whole class, then finalize the grades.
- Course materials: upload and delete files for each course.

**Academic administration**

- Programs, semesters, the course catalog and course prerequisites.
- Teaching assignments, with a check that stops a teacher from being booked into two overlapping classes.
- Student and faculty records, with profile pictures, CGPA and honor status.
- GPA overview, enrollment trends and academic performance reports.

**Student Affairs**

- Registration hub for enrolling students in courses.
- Student requests, staff directory and phone directory.
- Academic, attendance and at-risk warnings sent to a student.

**Access control**

- User accounts, roles and permissions.
- A separate dashboard for each staff role.

## Roles

| Role | Access |
| --- | --- |
| Administrator | Everything |
| Faculty member | Dashboard, own profile, assigned courses, grades and reports |
| Student Affairs | Dashboard, students, registration, requests, staff and phone directories, reports |
| Custom role | Dashboard only |
| Student | Blocked at login |

These checks control what the interface shows. The API has to enforce the same rules on its side.

## Tech stack

| Area | Tools |
| --- | --- |
| UI | React 19, TypeScript, Tailwind CSS, shadcn/ui (Radix), Lucide icons |
| Routing | React Router 7 with role guards |
| Data | Axios with a shared client for the token and expired sessions |
| Charts and QR | Recharts, react-qr-code |
| Build | Vite 7 |

## Run it locally

You need Node.js 22.12 or newer and a running copy of the [API](https://github.com/shalkamy1/edusphere_backend).

```bash
git clone https://github.com/shalkamy1/app.git
cd app
npm install
```

Set the API address in `.env`:

```
VITE_API_URL=http://localhost:8000
```

`vite.config.ts` is currently missing from `main`, and the app does not build without it. Restore it from the history:

```bash
git checkout f80740e~1 -- vite.config.ts
```

Then start the app:

```bash
npm run dev
```

## Project structure

```
src/
  features/     one folder per area: students, faculty, courses, registration, reports, ...
  services/     API calls, one file per resource
  router/       routes and the roles allowed on each
  config/       role definitions and sidebar access
  components/   layout, route guard and shared UI
  hooks/        form validation
```

## Known limitations

- The class schedules, rooms, academic calendar and registration requests pages, and the Student Affairs staff detail page, use sample data and do not save to the API.
- The system settings page is a layout only.
- The download buttons on the report pages do nothing yet.
- There are no automated tests.

## Related

- [EduSphere API](https://github.com/shalkamy1/edusphere_backend): the Laravel backend. The student-facing portal was built by another developer.
