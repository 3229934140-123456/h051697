import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Home,
  Building2,
  User,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  ShieldCheck,
  FileText,
  Zap,
  ArrowRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import { UserRole, Landlord, Tenant } from '@/types';

type LoginTab = 'landlord' | 'tenant';

export default function Login() {
  const navigate = useNavigate();
  const { login, switchRole, getAllLandlords, getAllTenants } = useAuthStore();
  const { success, error } = useNotificationStore();

  const [activeTab, setActiveTab] = useState<LoginTab>('landlord');
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const landlords = getAllLandlords();
  const tenants = getAllTenants();
  const demoLandlords = landlords.slice(0, 1).map((l: Landlord) => ({ ...l, role: 'landlord' as UserRole }));
  const demoTenants = tenants.slice(0, 3).map((t: Tenant) => ({ ...t, role: 'tenant' as UserRole }));
  const demoAccounts = [...demoLandlords, ...demoTenants];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!account || !password) {
      error('请填写完整', '请输入账号和密码');
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 500));

    const ok = login(activeTab, account, password);
    setLoading(false);

    if (ok) {
      success('登录成功', `欢迎回来，${account}！`);
      const redirect = activeTab === 'landlord' ? '/landlord/dashboard' : '/tenant/dashboard';
      navigate(redirect, { replace: true });
    } else {
      error('登录失败', '账号或密码错误，请检查后重试');
    }
  };

  const handleDemoLogin = (targetRole: UserRole, userId: string, name: string) => {
    switchRole(targetRole, userId);
    success(`演示登录成功`, `已以「${name}」身份登录`);
    const redirect = targetRole === 'landlord' ? '/landlord/dashboard' : '/tenant/dashboard';
    navigate(redirect, { replace: true });
  };

  const features = [
    {
      icon: Building2,
      title: '智能房源管理',
      desc: '集中管理所有房源信息，状态实时同步，一目了然',
    },
    {
      icon: FileText,
      title: '自动化账单',
      desc: '水电抄表一键生成账单，自动推送提醒租客缴费',
    },
    {
      icon: ShieldCheck,
      title: '合同与押金',
      desc: '合同到期自动提醒，押金明细清晰可追溯',
    },
    {
      icon: Zap,
      title: '报修响应快',
      desc: '租客在线报修，房东及时处理，进度全程透明',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-gray-50">
      <div className="relative flex-1 lg:flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#0F766E] via-[#0D9488] to-[#14B8A6] p-8 lg:p-12 min-h-[320px] lg:min-h-screen">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute top-1/3 -right-24 w-80 h-80 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute bottom-0 left-1/4 w-72 h-72 rounded-full bg-teal-300/20 blur-3xl" />
          <svg className="absolute inset-0 w-full h-full opacity-[0.07]" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        <div className="relative z-10 max-w-lg mx-auto text-white">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/20">
              <Home className="w-8 h-8" />
            </div>
            <div>
              <div className="text-2xl font-bold tracking-tight">寓管家</div>
              <div className="text-sm text-white/70">Rental Management System</div>
            </div>
          </div>

          <h1 className="text-3xl lg:text-4xl xl:text-5xl font-bold leading-tight mb-4">
            让租房管理<br />
            <span className="bg-gradient-to-r from-teal-200 to-cyan-200 bg-clip-text text-transparent">
              更简单、更透明
            </span>
          </h1>
          <p className="text-base lg:text-lg text-white/80 mb-10 leading-relaxed">
            专为房东与租客打造的一体化租房管理平台，从房源管理到账单结算，
            一站式解决所有租房难题。
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="flex gap-3 p-4 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10 hover:bg-white/15 transition-colors"
                >
                  <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-white/20 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold mb-0.5">{f.title}</div>
                    <div className="text-xs text-white/70 leading-relaxed">{f.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="hidden lg:block mt-12 text-sm text-white/60">
            © {new Date().getFullYear()} 寓管家 · 让租房更有温度
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 sm:p-8 lg:p-12">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="flex border-b border-gray-100 p-1.5 bg-gray-50/50">
              {(['landlord', 'tenant'] as LoginTab[]).map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={cn(
                      'flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200',
                      isActive
                        ? 'bg-white text-[#0F766E] shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    )}
                  >
                    {tab === 'landlord' ? (
                      <>
                        <Building2 className="w-4 h-4" />
                        <span>房东登录</span>
                      </>
                    ) : (
                      <>
                        <User className="w-4 h-4" />
                        <span>租客登录</span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  {activeTab === 'landlord' ? '房东账号' : '租客账号'}
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={account}
                    onChange={(e) => setAccount(e.target.value)}
                    placeholder={activeTab === 'landlord' ? '请输入姓名或手机号' : '请输入姓名或手机号'}
                    className={cn(
                      'w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 text-sm',
                      'bg-gray-50/50 focus:bg-white transition-colors',
                      'focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 focus:border-[#0F766E]',
                      'placeholder:text-gray-400'
                    )}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">密码</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="请输入登录密码"
                    className={cn(
                      'w-full pl-11 pr-12 py-3 rounded-xl border border-gray-200 text-sm',
                      'bg-gray-50/50 focus:bg-white transition-colors',
                      'focus:outline-none focus:ring-2 focus:ring-[#0F766E]/20 focus:border-[#0F766E]',
                      'placeholder:text-gray-400'
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-gray-600 cursor-pointer select-none">
                  <input type="checkbox" className="w-4 h-4 rounded border-gray-300 text-[#0F766E] focus:ring-[#0F766E]" />
                  <span>记住我</span>
                </label>
                <button type="button" className="text-[#0F766E] font-medium hover:text-[#0D9488] transition-colors">
                  忘记密码？
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={cn(
                  'w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white text-sm font-semibold transition-all duration-200',
                  'bg-gradient-to-r from-[#0F766E] to-[#14B8A6] hover:shadow-lg hover:shadow-teal-500/25',
                  'active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed'
                )}
              >
                {loading ? (
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
                    <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                ) : null}
                <span>{loading ? '登录中...' : '登 录'}</span>
              </button>
            </form>

            <div className="px-6 sm:px-8 pb-8">
              <div className="relative flex items-center gap-3 py-2 mb-5">
                <div className="flex-1 h-px bg-gray-200" />
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-400">
                  <Sparkles className="w-3.5 h-3.5" />
                  演示模式
                </span>
                <div className="flex-1 h-px bg-gray-200" />
              </div>

              <div className="space-y-2.5">
                {demoAccounts.map((acc) => {
                  const isLandlord = acc.role === 'landlord';
                  return (
                    <button
                      key={acc.id}
                      onClick={() => handleDemoLogin(acc.role, acc.id, acc.name)}
                      className={cn(
                        'group w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all duration-200',
                        'hover:shadow-md active:scale-[0.99]',
                        isLandlord
                          ? 'border-[#0F766E]/20 bg-[#0F766E]/5 hover:bg-[#0F766E]/10 hover:border-[#0F766E]/40'
                          : 'border-gray-200 bg-gray-50 hover:bg-gray-100'
                      )}
                    >
                      {acc.avatar ? (
                        <img
                          src={acc.avatar}
                          alt={acc.name}
                          className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm"
                        />
                      ) : (
                        <div
                          className={cn(
                            'w-10 h-10 rounded-full flex items-center justify-center border-2 border-white shadow-sm',
                            isLandlord
                              ? 'bg-gradient-to-br from-[#0F766E] to-[#14B8A6]'
                              : 'bg-gradient-to-br from-gray-500 to-gray-600'
                          )}
                        >
                          <User className="w-5 h-5 text-white" />
                        </div>
                      )}
                      <div className="flex-1 text-left min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-gray-900 truncate">{acc.name}</span>
                          <span
                            className={cn(
                              'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0',
                              isLandlord
                                ? 'bg-[#0F766E] text-white'
                                : 'bg-gray-500 text-white'
                            )}
                          >
                            {isLandlord ? (
                              <>
                                <Building2 className="w-2.5 h-2.5" />
                                房东
                              </>
                            ) : (
                              <>
                                <User className="w-2.5 h-2.5" />
                                租客
                              </>
                            )}
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 mt-0.5">账号：{acc.phone}</div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-300 group-hover:text-[#0F766E] group-hover:translate-x-0.5 transition-all" />
                    </button>
                  );
                })}
              </div>

              <p className="mt-5 text-xs text-center text-gray-400 leading-relaxed">
                点击上方账号可直接进入系统体验，演示账号数据为模拟数据
              </p>
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-gray-400 lg:hidden">
            © {new Date().getFullYear()} 寓管家 · 让租房更有温度
          </div>
        </div>
      </div>
    </div>
  );
}
