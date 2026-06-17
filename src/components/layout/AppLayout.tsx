import { useState, useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import Sidebar from './Sidebar';
import Header from './Header';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const { isLoggedIn, role } = useAuthStore();
  const { notifications, removeNotification } = useNotificationStore();

  useEffect(() => {
    if (!isLoggedIn) {
      navigate('/login', { replace: true });
      return;
    }
    const defaultPath = role === 'landlord' ? '/landlord/dashboard' : '/tenant/dashboard';
    if (window.location.pathname === '/' || window.location.pathname === '') {
      navigate(defaultPath, { replace: true });
    }
  }, [isLoggedIn, role, navigate]);

  const toggleSidebar = () => setSidebarOpen((v) => !v);
  const closeSidebar = () => setSidebarOpen(false);

  const iconMap = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info,
  };

  const colorMap = {
    success: 'bg-green-50 border-green-200 text-green-800',
    error: 'bg-red-50 border-red-200 text-red-800',
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    info: 'bg-blue-50 border-blue-200 text-blue-800',
  };

  const iconColorMap = {
    success: 'text-green-500',
    error: 'text-red-500',
    warning: 'text-yellow-500',
    info: 'text-blue-500',
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />

      <div className="flex-1 flex flex-col min-w-0">
        <Header onToggleSidebar={toggleSidebar} />

        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>

      <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)]">
        {notifications.map((notif) => {
          const Icon = iconMap[notif.type];
          return (
            <div
              key={notif.id}
              className={cn(
                'relative flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg backdrop-blur-sm',
                'animate-in slide-in-from-right fade-in duration-300',
                colorMap[notif.type]
              )}
            >
              <Icon className={cn('w-5 h-5 flex-shrink-0 mt-0.5', iconColorMap[notif.type])} />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold">{notif.title}</div>
                {notif.message && (
                  <div className="text-xs mt-0.5 opacity-80 leading-relaxed">{notif.message}</div>
                )}
              </div>
              <button
                onClick={() => removeNotification(notif.id)}
                className="flex-shrink-0 p-1 rounded-lg hover:bg-black/5 transition-colors -mr-1"
                aria-label="close notification"
              >
                <X className="w-4 h-4 opacity-60 hover:opacity-100" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
