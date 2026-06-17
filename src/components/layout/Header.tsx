import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import {
  Menu,
  Bell,
  ChevronRight,
  ChevronDown,
  User,
  LogOut,
  Settings,
  Users,
  Building2,
  Home,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import { UserRole, Landlord, Tenant } from '@/types';

interface HeaderProps {
  onToggleSidebar?: () => void;
  className?: string;
}

const pathBreadcrumbMap: Record<string, string> = {
  'landlord': '房东中心',
  'tenant': '租客中心',
  'dashboard': '控制台',
  'properties': '房源管理',
  'meters': '水电抄表',
  'bills': '账单中心',
  'deposits': '押金管理',
  'repairs': '报修管理',
  'contracts': '合同提醒',
};

export default function Header({ onToggleSidebar, className }: HeaderProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { role, user, logout, switchRole, getAllLandlords, getAllTenants } = useAuthStore();
  const { notifications, success } = useNotificationStore();

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const roleMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
      if (roleMenuRef.current && !roleMenuRef.current.contains(e.target as Node)) {
        setRoleMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const pathSegments = location.pathname.split('/').filter(Boolean);
  const breadcrumbs = pathSegments.map((seg, idx) => ({
    label: pathBreadcrumbMap[seg] || seg,
    path: '/' + pathSegments.slice(0, idx + 1).join('/'),
  }));

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    navigate('/login');
  };

  const handleSwitchRole = (targetRole: UserRole, userId: string, name: string) => {
    switchRole(targetRole, userId);
    setRoleMenuOpen(false);
    success(`已切换为「${name}」${targetRole === 'landlord' ? '房东' : '租客'}账号`);
    navigate(targetRole === 'landlord' ? '/landlord/dashboard' : '/tenant/dashboard');
  };

  const landlords = getAllLandlords();
  const tenants = getAllTenants();
  const demoAccounts = [
    ...landlords.slice(0, 1).map((l: Landlord) => ({ ...l, role: 'landlord' as UserRole })),
    ...tenants.slice(0, 3).map((t: Tenant) => ({ ...t, role: 'tenant' as UserRole })),
  ];

  const unreadCount = notifications.length;

  const userRoleLabel: Record<UserRole, string> = {
    landlord: '房东',
    tenant: '租客',
  };

  return (
    <header
      className={cn(
        'h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 lg:px-6',
        'sticky top-0 z-30 shadow-sm',
        className
      )}
    >
      <div className="flex items-center gap-4">
        <button
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
          aria-label="toggle sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav className="hidden md:flex items-center gap-2 text-sm">
          <Link
            to={role === 'landlord' ? '/landlord/dashboard' : '/tenant/dashboard'}
            className="flex items-center gap-1.5 text-gray-500 hover:text-[#0F766E] transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>首页</span>
          </Link>
          {breadcrumbs.map((crumb, idx) => (
            <div key={crumb.path} className="flex items-center gap-2">
              <ChevronRight className="w-4 h-4 text-gray-300" />
              {idx === breadcrumbs.length - 1 ? (
                <span className="text-gray-900 font-medium">{crumb.label}</span>
              ) : (
                <Link
                  to={crumb.path}
                  className="text-gray-500 hover:text-[#0F766E] transition-colors"
                >
                  {crumb.label}
                </Link>
              )}
            </div>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-2 lg:gap-3">
        <div className="relative" ref={roleMenuRef}>
          <button
            onClick={() => setRoleMenuOpen((v) => !v)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all',
              roleMenuOpen
                ? 'bg-[#0F766E]/10 text-[#0F766E]'
                : 'text-gray-600 hover:bg-gray-100'
            )}
          >
            <Users className="w-4 h-4" />
            <span className="hidden sm:inline">切换角色</span>
            <ChevronDown className={cn('w-4 h-4 transition-transform', roleMenuOpen && 'rotate-180')} />
          </button>

          {roleMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-xl shadow-xl border border-gray-200 py-2 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="px-4 py-2 border-b border-gray-100">
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">演示账号</div>
              </div>
              <div className="max-h-80 overflow-y-auto py-1">
                {demoAccounts.map((account) => {
                  const isCurrent = account.id === user?.id;
                  return (
                    <button
                      key={account.id}
                      onClick={() => handleSwitchRole(account.role, account.id, account.name)}
                      className={cn(
                        'w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors',
                        isCurrent && 'bg-[#0F766E]/5'
                      )}
                    >
                      {account.avatar ? (
                        <img
                          src={account.avatar}
                          alt={account.name}
                          className="w-9 h-9 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center">
                          <User className="w-4 h-4 text-gray-500" />
                        </div>
                      )}
                      <div className="flex-1 text-left">
                        <div className={cn('text-sm font-medium', isCurrent ? 'text-[#0F766E]' : 'text-gray-900')}>
                          {account.name}
                        </div>
                        <div className="text-xs text-gray-500">
                          {account.role === 'landlord' ? (
                            <span className="inline-flex items-center gap-1">
                              <Building2 className="w-3 h-3" />
                              房东
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1">
                              <Home className="w-3 h-3" />
                              租客
                            </span>
                          )}
                          <span className="mx-1">·</span>
                          {account.phone}
                        </div>
                      </div>
                      {isCurrent && (
                        <span className="px-2 py-0.5 text-xs font-medium text-[#0F766E] bg-[#0F766E]/10 rounded-full">
                          当前
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <button className="relative p-2 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
          )}
        </button>

        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setUserMenuOpen((v) => !v)}
            className="flex items-center gap-2 p-1.5 pl-2 pr-3 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.name}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-gray-200"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0F766E] to-[#14B8A6] flex items-center justify-center ring-2 ring-gray-200">
                <User className="w-4 h-4 text-white" />
              </div>
            )}
            <div className="hidden sm:flex flex-col items-start text-left">
              <span className="text-sm font-medium text-gray-900">{user?.name}</span>
              {role && <span className="text-xs text-gray-500">{userRoleLabel[role]}</span>}
            </div>
            <ChevronDown className={cn('w-4 h-4 text-gray-400 transition-transform', userMenuOpen && 'rotate-180')} />
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-200 py-2 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="px-4 py-3 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#0F766E] to-[#14B8A6] flex items-center justify-center">
                      <User className="w-6 h-6 text-white" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-gray-900 truncate">{user?.name}</div>
                    {role && <div className="text-xs text-gray-500">{userRoleLabel[role]}</div>}
                    {user?.phone && <div className="text-xs text-gray-400 mt-0.5">{user.phone}</div>}
                  </div>
                </div>
              </div>
              <div className="py-1">
                <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                  <Settings className="w-4 h-4 text-gray-400" />
                  <span>个人设置</span>
                </button>
              </div>
              <div className="border-t border-gray-100 pt-1">
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>退出登录</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
