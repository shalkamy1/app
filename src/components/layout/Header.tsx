import { useState, useRef } from 'react';
import { Bell, Search, Settings, Camera, Loader2, Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import authService from '@/services/authService';
import userService from '@/services/userService';
import { ROLE_LABELS } from '@/config/roles';
import { resolveMediaUrl } from '@/lib/mediaUrl';
import { SafeImage } from '@/components/ui/SafeImage';

interface HeaderProps {
  onMenuToggle?: () => void;
}

export function Header({ onMenuToggle }: HeaderProps) {
  const location = useLocation();
  const [currentUser, setCurrentUser] = useState(authService.getUser());
  const userRole = currentUser?.role || '';
  const roleLabel = ROLE_LABELS[userRole as keyof typeof ROLE_LABELS] || userRole;

  const [isUploading, setIsUploading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;

    try {
        setIsUploading(true);
        const response = await userService.uploadProfilePicture(currentUser.id, file);
        const updatedUser = { ...currentUser, profile_picture_url: response.url };
        setCurrentUser(updatedUser);
        authService.updateStoredUser({ profile_picture_url: response.url });
        setImageError(false);
    } catch (err) {
        console.error("Failed to upload image", err);
        alert("Failed to upload image.");
    } finally {
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Get user initials from name
  const getInitials = (name: string | undefined) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getBreadcrumbs = () => {
    const paths = location.pathname.split('/').filter(Boolean);
    if (paths.length === 0) return 'Dashboard';
    return paths.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' / ');
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-6 flex-shrink-0 z-10 sticky top-0">
      <div className="flex items-center gap-4 flex-1">
        <button
          onClick={onMenuToggle}
          className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg md:hidden transition-colors"
          aria-label="Open Sidebar"
        >
          <Menu size={20} />
        </button>
        <h2 className="text-sm md:text-lg font-semibold text-slate-800 tracking-tight truncate">
          {getBreadcrumbs()}
        </h2>
      </div>

      <div className="flex items-center gap-6">
        {/* Global Search */}
        <div className="relative hidden md:block w-64 lg:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search students, courses... (Cmd+K)"
            className="w-full pl-10 pr-4 py-2 bg-slate-100 border-transparent rounded-lg text-sm focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 transition-all outline-none"
          />
        </div>

       
        {/* Actions */}
        <div className="flex items-center gap-3">
          <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors relative">
            <Bell size={20} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border border-white"></span>
          </button>

          <div className="h-8 w-px bg-slate-200 mx-1 border-hidden" />

          {/* Profile Dropdown Placeholder */}
          <div className="flex items-center gap-2 p-1.5 pr-3 rounded-full border border-transparent transition-all">
            <div 
              className="relative group w-8 h-8 rounded-full shadow-sm overflow-hidden cursor-pointer flex-shrink-0" 
              onClick={() => fileInputRef.current?.click()}
            >
              {currentUser?.profile_picture_url && !imageError ? (
                <SafeImage 
                  src={resolveMediaUrl(currentUser.profile_picture_url) || ''} 
                  alt="Profile" 
                  className="w-full h-full object-cover bg-white" 
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-tr from-indigo-500 to-violet-500 text-white flex items-center justify-center font-bold text-sm">
                  {getInitials(currentUser?.name)}
                </div>
              )}
              {/* Hover overlay with camera */}
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                {isUploading ? <Loader2 size={12} className="text-white animate-spin" /> : <Camera size={12} className="text-white" />}
              </div>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
            </div>

            <button className="flex items-center gap-2 hover:bg-slate-50 p-1 rounded-lg text-left border border-transparent hover:border-slate-200 transition-colors">
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-slate-700 leading-tight">{currentUser?.name || 'User'}</p>
                <p className="text-xs text-slate-500 leading-tight">{roleLabel}</p>
              </div>
              <Settings size={16} className="text-slate-400 hidden sm:block ml-1" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
