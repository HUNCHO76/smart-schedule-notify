import { useAuth } from '@/contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Upload, CalendarDays, Bell, Settings, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { label: 'Upload Timetable', icon: Upload, path: '/upload' },
  { label: 'My Schedule', icon: CalendarDays, path: '/schedule' },
  { label: 'Notifications', icon: Bell, path: '/notifications' },
  { label: 'Settings', icon: Settings, path: '/settings' },
  { label: 'Sign Out', icon: LogOut, action: 'logout' },
];

const AppSidebar = () => {
  const { signOut, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <aside className="flex h-screen w-64 flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center gap-3 px-6 py-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg gradient-primary">
          <CalendarDays className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <h1 className="font-heading text-lg font-bold text-sidebar-primary-foreground">SmartTT</h1>
          <p className="text-xs text-sidebar-foreground/60">Timetable Notifications</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map(({ label, icon: Icon, path, action }) => (
          <button
            key={path ?? action}
            onClick={() => {
              if (action === 'logout') {
                signOut().then(() => navigate('/auth'));
                return;
              }

              if (path) {
                navigate(path);
              }
            }}
            className={cn(
              'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
              action === 'logout'
                ? 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-destructive'
                : location.pathname === path
                ? 'bg-sidebar-accent text-sidebar-primary'
                : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-4">
        <p className="mb-2 truncate text-xs text-sidebar-foreground/60">{user?.email}</p>
      </div>
    </aside>
  );
};

export default AppSidebar;
