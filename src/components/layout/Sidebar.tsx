import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Building2,
  Gauge,
  Receipt,
  Wallet,
  Wrench,
  FileClock,
  LogOut,
  User,
  LayoutDashboard,
  FileText,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { UserRole } from '@/types';

interface MenuItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const landlordMenu: MenuItem[] = [
  { to: '/landlord/dashboard', label: '控制台', icon: LayoutDashboard },
  { to: '/landlord/properties', label: '房源管理', icon: Building2 },
  { to: '/landlord/meters', label: '水电抄表', icon: Gauge },
  { to: '/landlord/bills', label: '账单中心', icon: Receipt },
  { to: '/landlord/deposits', label: '押金管理', icon: Wallet },
  { to: '/landlord/repairs', label: '报修管理', icon: Wrench },
  { to: '/landlord/contracts', label: '合同提醒', icon: FileClock },
];

const tenantMenu: MenuItem[] = [
  { to: '/tenant/dashboard', label: '控制台', icon: LayoutDashboard },
  { to: '/tenant/bills', label: '我的账单', icon: FileText },
  { to: '/tenant/repairs', label: '提交报修', icon: Wrench },
  { to: '/tenant/contracts', label: '合同提醒', icon: Clock },
];

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  className?: string;
}

export default function Sidebar({ isOpen, onClose, className }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { role, user, logout } = useAuthStore();

  const menu = role === 'landlord' ? landlordMenu : tenantMenu;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (to: string) => {
    return location.pathname.startsWith(to);
  };

  const userRoleLabel: Record<UserRole, string> = {
    landlord: '房东',
    tenant: '租客',
  };

  return (
    <>
      {isOpen !== undefined && (
        <div
          className={cn(
            'fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity',
            isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
          )}
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-50 w-60 flex flex-col',
          'bg-gradient-to-b from-[#0F766E] via-[#0D9488] to-[#14B8A6]',
          'text-white shadow-xl',
          'transition-transform duration-300 ease-in-out',
          isOpen === false && '-translate-x-full lg:translate-x-0',
          className
        )}
      >
        <div className="flex items-center gap-3 h-16 px-6 border-b border-white/10">
          <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
            <Home className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-wide">寓管家</span>
            <span className="text-xs text-white/70">智能租房管理系统</span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {menu.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200',
                  active
                    ? 'bg-white text-[#0F766E] shadow-md'
                    : 'text-white/90 hover:bg-white/15 hover:text-white'
                )}
              >
                <Icon className={cn('w-5 h-5 flex-shrink-0', active && 'text-[#0F766E]')} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="flex items-center gap-3 px-2">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-10 h-10 rounded-full object-cover border-2 border-white/30"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center border-2 border-white/30">
                <User className="w-5 h-5 text-white" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold truncate">{user?.name || '未登录'}</div>
              {role && (
                <div className="text-xs text-white/70">{userRoleLabel[role]}</div>
              )}
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-white/90 bg-white/10 hover:bg-red-500/80 hover:text-white transition-all duration-200"
          >
            <LogOut className="w-4 h-4" />
            <span>退出登录</span>
          </button>
        </div>
      </aside>
    </>
  );
}
