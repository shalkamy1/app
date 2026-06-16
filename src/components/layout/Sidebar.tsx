import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import type { LucideProps } from 'lucide-react';
import {
  Building2,
  BookOpen,
  ClipboardCheck,
  TrendingUp,
  BarChart3,
  Settings,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  User,
  Users
} from 'lucide-react';
import authService from '@/services/authService';
import { ROLE_LABELS, ROLE_SIDEBAR_ITEMS, ROLE_SIDEBAR_SECTIONS, getSidebarConfigFromPermissions } from '@/config/roles';

interface SubItem {
  title: string;
  path: string;
}

interface MenuItem {
  title: string;
  icon: React.ComponentType<LucideProps>;
  path?: string;
  subItems?: SubItem[];
}

interface MenuSection {
  section: string;
  items: MenuItem[];
}

const MENU_SECTIONS: MenuSection[] = [
  {
    section: 'GENERAL',
    items: [
      {
        title: 'Dashboard',
        icon: LayoutDashboard,
        path: '/dashboard',
      },
    ]
  },
  {
    section: 'INSTITUTION',
    items: [
      {
        title: 'Academic Core',
        icon: Building2,
        subItems: [
          { title: 'Programs', path: '/programs' },
          { title: 'Students', path: '/students' },
          { title: 'Faculty Members', path: '/instructors' },
        ]
      },
      {
        title: 'Course Management',
        icon: BookOpen,
        subItems: [
          { title: 'Semesters', path: '/semesters' },
          { title: 'Course Catalog', path: '/courses' },
          { title: 'Schedule', path: '/teacher-courses' },
          { title: 'Prerequisites', path: '/prerequisites' },
        ]
      },
    ]
  },
  {
    section: 'OPERATIONS',
    items: [
      {
        title: 'Registration',
        icon: ClipboardCheck,
        subItems: [
          { title: 'Registration Hub', path: '/registration' },
      
        ]
      },
      
      {
        title: 'Student Affairs',
        icon: Users,
        subItems: [
          { title: 'Staff Directory', path: '/student-affairs' },
          { title: 'Student Requests', path: '/student-requests' },
          { title: 'Phone Directory', path: '/student-phones' },
        ]
      },
    ]
  },
  {
    section: 'ACADEMICS',
    items: [
      {
        title: 'Performance',
        icon: TrendingUp,
        subItems: [
          { title: 'Grades', path: '/grades' },
          { title: 'GPA', path: '/gpa' },
        ]
      },
    ]
  },
  {
    section: 'INSIGHTS',
    items: [
      {
        title: 'Reports & Analytics',
        icon: BarChart3,
        subItems: [
          { title: 'Enrollment Trends', path: '/reports/enrollment' },
          { title: 'Academic Performance', path: '/reports/performance' },
        ]
      },
    ]
  },
  {
    section: 'SYSTEM',
    items: [
      {
        title: 'Administration',
        icon: Settings,
        subItems: [
          { title: 'User Management', path: '/admin/users' },
          { title: 'Roles & Permissions', path: '/admin/roles' },
          { title: 'System Settings', path: '/admin/settings' },
        ]
      },
    ]
  },
  {
    section: 'FACULTY PORTAL',
    items: [
      {
        title: 'My Profile',
        icon: User,
        path: '/my-profile',
      },
      {
        title: 'My Courses',
        icon: BookOpen,
        path: '/teacher-courses',
      },
    ]
  }
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const [expandedGroups, setExpandedGroups] = useState<string[]>([]);
  const location = useLocation();
  const currentUser = authService.getUser();
  const userRole = currentUser?.role || 'admin';
  // For custom roles, show the raw role name as a human-readable label
  const roleLabel = ROLE_LABELS[userRole] || userRole.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

  const handleLinkClick = () => {
    if (onClose) onClose();
  };

  const isAdmin = userRole === 'admin';
  const isKnownRole = userRole in ROLE_SIDEBAR_SECTIONS;

  // For custom roles: derive allowed sections & items from their permissions
  const customSidebarConfig = !isKnownRole
    ? getSidebarConfigFromPermissions(currentUser?.permissions ?? [])
    : null;

  // Get allowed menu items for current role (hardcoded or permission-derived)
  const allowedItems = isKnownRole
    ? (ROLE_SIDEBAR_ITEMS[userRole] || [])
    : (customSidebarConfig?.items ?? ['Dashboard']);

  const allowedSections = isKnownRole
    ? (ROLE_SIDEBAR_SECTIONS[userRole] || [])
    : (customSidebarConfig?.sections ?? ['GENERAL']);

  // Filter menu sections based on user role
  const filteredSections = MENU_SECTIONS.filter(section => {
    return allowedSections.length === 0 || allowedSections.includes(section.section);
  }).map(section => {
    const filteredItems = section.items.filter(item => {
      // Admin sees everything
      if (isAdmin || allowedItems.length === 0) return true;
      return allowedItems.includes(item.title);
    });

    // For non-admin roles in Academic Core, filter out sub-items based on role
    if (!isAdmin && filteredItems.length > 0) {
      return {
        ...section,
        items: filteredItems.map(item => {
          if (item.title === 'Academic Core' && item.subItems) {
            // Faculty: hide Students; Student Affairs: hide Faculty, Departments, Programs
            if (userRole === 'faculty_member') {
              return {
                ...item,
                subItems: item.subItems.filter(sub => sub.title !== 'Students'),
              };
            } else if (userRole === 'student_affair') {
              return {
                ...item,
                subItems: item.subItems.filter(sub => sub.title === 'Students'),
              };
            }
          }
          return item;
        }),
      };
    }

    return { ...section, items: filteredItems };
  }).filter(section => section.items.length > 0);


  const toggleGroup = (title: string) => {
    setExpandedGroups(prev =>
      prev.includes(title)
        ? prev.filter(t => t !== title)
        : [...prev, title]
    );
  };

  const isPathActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + '/');

  const isGroupActive = (subItems: SubItem[]) =>
    subItems.some(item => isPathActive(item.path));

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch {
      // Backend call may fail if token is already expired — that's fine
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
    }
    window.location.href = '/login';
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 md:hidden transition-all duration-300"
          onClick={onClose}
        />
      )}

      <aside className={`
        w-72 bg-slate-950 border-r border-white/5 flex flex-col h-full text-slate-400
        fixed inset-y-0 left-0 z-50 md:relative md:flex
        transition-transform duration-300 ease-in-out shadow-2xl overflow-hidden
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
      {/* Premium Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/5 via-transparent to-transparent pointer-events-none" />
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Brand Header */}
      <div className="h-20 flex items-center px-6 mb-2 relative">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 flex items-center justify-center transform transition-transform hover:scale-105">
            <img src="/toka-logo-1.png" alt="Toka Logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <h1 className="text-white font-bold text-xl tracking-tight leading-none group cursor-pointer">
              EDUSPHERE<span className="text-indigo-400"></span>
              <div className="h-0.5 w-0 group-hover:w-full bg-indigo-500 transition-all duration-300" />
            </h1>
            <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-slate-500 mt-1">Admin Portal</p>
          </div>
        </div>
      </div>

      {/* Navigation Space */}
      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-8 custom-scrollbar relative">
        {filteredSections.map((section) => (
          <div key={section.section} className="space-y-3">
            <h3 className="px-4 text-[11px] font-black text-slate-600 tracking-[0.2em] uppercase">
              {section.section}
            </h3>
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const hasSubItems = !!item.subItems;
                const active = hasSubItems
                  ? isGroupActive(item.subItems!)
                  : isPathActive(item.path!);
                const expanded = expandedGroups.includes(item.title) || active;

                if (!hasSubItems) {
                  return (
                    <NavLink
                      key={item.title}
                      to={item.path!}
                      onClick={handleLinkClick}
                      className={({ isActive }) => `
                        group relative flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300
                        ${isActive
                          ? 'bg-white/10 text-white shadow-[0_0_20px_rgba(99,102,241,0.15)]'
                          : 'hover:bg-white/5 hover:text-slate-200'}
                      `}
                    >
                      {active && (
                        <div className="absolute left-0 w-1 h-6 bg-indigo-500 rounded-r-full shadow-[0_0_8px_rgba(99,102,241,0.8)]" />
                      )}
                      <Icon size={20} className={`transition-transform duration-300 group-hover:scale-110 ${active ? 'text-indigo-400' : 'text-slate-500'}`} />
                      <span className="font-semibold text-sm tracking-wide">{item.title}</span>
                    </NavLink>
                  );
                }

                return (
                  <div key={item.title} className="space-y-1">
                    <button
                      onClick={() => toggleGroup(item.title)}
                      className={`
                        w-full group relative flex items-center justify-between px-4 py-2.5 rounded-xl transition-all duration-300
                        ${active ? 'text-white' : 'hover:bg-white/5 hover:text-slate-200'}
                      `}
                    >
                      <div className="flex items-center gap-3">
                        <Icon size={20} className={`transition-transform duration-300 group-hover:scale-110 ${active ? 'text-indigo-400' : 'text-slate-500'}`} />
                        <span className="font-semibold text-sm tracking-wide">{item.title}</span>
                      </div>
                      <div className={`transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`}>
                        <ChevronDown size={14} className={active ? 'text-indigo-400' : 'text-slate-600'} />
                      </div>
                    </button>

                    <div className={`
                      overflow-hidden transition-all duration-300 ease-in-out pl-12 pr-2
                      ${expanded ? 'max-h-96 opacity-100 py-1' : 'max-h-0 opacity-0'}
                    `}>
                      <div className="border-l border-white/5 space-y-1">
                        {item.subItems!.map((sub) => (
                          <NavLink
                            key={sub.title}
                            to={sub.path}
                            onClick={handleLinkClick}
                            className={({ isActive }) => `
                              relative block py-2 px-4 text-xs font-semibold rounded-lg transition-all duration-200 active:scale-95
                              ${isActive
                                ? 'text-indigo-300 bg-indigo-500/5'
                                : 'text-slate-500 hover:text-slate-200 hover:bg-white/5'}
                            `}
                          >
                            {isPathActive(sub.path) && (
                              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.8)]" />
                            )}
                            {sub.title}
                          </NavLink>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* User Footer Section */}
      <div className="p-4 border-t border-white/5 bg-slate-950/50 backdrop-blur-md relative">
        <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all duration-300 cursor-pointer group">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white ring-2 ring-white/10 group-hover:ring-indigo-500/50 transition-all">
                <User size={20} />
              </div>
              <div className="absolute bottom-[-2px] right-[-2px] w-3 h-3 rounded-full bg-emerald-500 border-2 border-slate-950 shadow-lg shadow-emerald-500/20" />
            </div>
            <div className="flex flex-col">
              <span className="text-white text-xs font-bold tracking-tight">{currentUser?.name || 'User'}</span>
              <span className="text-slate-500 text-[10px] font-semibold tracking-wider uppercase">{roleLabel}</span>
            </div>
          </div>
          <button onClick={handleLogout} className="text-slate-500 hover:text-red-400 transition-colors p-1" title="Sign Out">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
    </>
  );
}
