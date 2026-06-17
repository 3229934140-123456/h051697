import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useBusinessStore } from '@/store/businessStore';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  Button,
  Badge,
  Table,
  TableHeader,
  TableRow,
  TableCell,
} from '@/components/ui';
import { BillStatusBadge } from '@/components/features/StatusBadge';
import {
  cn,
  formatCurrency,
  formatDate,
  getDaysRemaining,
  getDaysBetween,
  getCurrentMonthStr,
} from '@/utils/formatters';
import {
  CalendarDays,
  CreditCard,
  Wrench,
  FileText,
  Download,
  Phone,
  AlertTriangle,
  ChevronRight,
  Home,
  Clock,
  Receipt,
  History,
} from 'lucide-react';
import { Tenant } from '@/types';

export default function TenantDashboard() {
  const { requireAuth, userId, user } = useAuth();
  const navigate = useNavigate();
  requireAuth('tenant');

  const tenant = user as Tenant | null;

  const {
    getContractByTenant,
    getPropertyById,
    getBillsByTenant,
    getRepairsByTenant,
    initSeedIfNeeded,
  } = useBusinessStore();

  useEffect(() => {
    initSeedIfNeeded();
  }, [initSeedIfNeeded]);

  const contract = userId ? getContractByTenant(userId) : undefined;
  const property = contract ? getPropertyById(contract.propertyId) : undefined;
  const bills = userId ? getBillsByTenant(userId) : [];
  const repairs = userId ? getRepairsByTenant(userId) : [];

  const currentMonth = getCurrentMonthStr();
  const currentMonthBill = bills.find((b) => b.month === currentMonth);
  const unpaidBill = bills.find(
    (b) => b.status === 'sent' || b.status === 'overdue'
  );
  const pendingRepairs = repairs.filter(
    (r) => r.status !== 'completed' && r.status !== 'closed'
  );
  const paidBills = bills
    .filter((b) => b.status === 'paid')
    .sort((a, b) => (b.paidDate || '').localeCompare(a.paidDate || ''))
    .slice(0, 3);

  const contractDaysRemaining = contract
    ? getDaysRemaining(contract.endDate)
    : 0;
  const contractTotalDays = contract
    ? getDaysBetween(contract.startDate, contract.endDate)
    : 0;
  const contractProgress = contract
    ? Math.min(
        100,
        Math.max(
          0,
          ((contractTotalDays - Math.max(0, contractDaysRemaining)) /
            contractTotalDays) *
            100
        )
      )
    : 0;

  const showContractReminder = contractDaysRemaining > 0 && contractDaysRemaining <= 30;

  const currentMonthDisplay = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}年${now.getMonth() + 1}月`;
  }, []);

  const quickActions = [
    {
      label: '查看账单',
      icon: FileText,
      color: 'bg-teal-50 text-teal-600 hover:bg-teal-100',
      onClick: () => navigate('/tenant/bills'),
    },
    {
      label: '下载PDF',
      icon: Download,
      color: 'bg-sky-50 text-sky-600 hover:bg-sky-100',
      onClick: () => navigate('/tenant/bills'),
    },
    {
      label: '提交报修',
      icon: Wrench,
      color: 'bg-amber-50 text-amber-600 hover:bg-amber-100',
      onClick: () => navigate('/tenant/repairs'),
    },
    {
      label: '联系房东',
      icon: Phone,
      color: 'bg-rose-50 text-rose-600 hover:bg-rose-100',
      onClick: () => {},
    },
  ];

  return (
    <div className="space-y-6">
      {showContractReminder && (
        <div className="rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 p-4 flex items-center gap-3">
          <div className="shrink-0 h-10 w-10 rounded-xl bg-amber-500 flex items-center justify-center">
            <AlertTriangle className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-amber-900">合同即将到期</p>
            <p className="text-sm text-amber-700">
              您的租房合同还有 {contractDaysRemaining} 天到期，请及时确认续租意向
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/tenant/reminders')}
          >
            查看详情
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      <div className="rounded-3xl bg-gradient-to-br from-teal-500 via-cyan-500 to-teal-600 p-6 md:p-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24" />
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <p className="text-teal-100 text-sm">欢迎回来</p>
              <h1 className="text-2xl md:text-3xl font-bold mt-1">
                {tenant?.name || '租客'} 您好 👋
              </h1>
              <div className="flex items-center gap-2 mt-3 text-teal-100">
                <Home className="h-4 w-4" />
                <span className="text-sm">{property?.address || '暂无房源'}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-teal-200 text-sm">当前月份</div>
              <div className="text-4xl md:text-5xl font-bold mt-1 tracking-tight">
                {currentMonthDisplay}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="overflow-hidden">
          <CardContent className="p-5">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-slate-500">本月待缴账单</p>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-3xl font-bold text-slate-900">
                    {formatCurrency(
                      unpaidBill?.totalAmount || currentMonthBill?.totalAmount || 0
                    )}
                  </span>
                </div>
                {(unpaidBill || currentMonthBill) && (
                  <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    截止日：
                    {formatDate(
                      unpaidBill?.dueDate || currentMonthBill?.dueDate || ''
                    )}
                  </p>
                )}
              </div>
              <div className="h-12 w-12 rounded-2xl bg-rose-50 flex items-center justify-center">
                <CreditCard className="h-6 w-6 text-rose-500" />
              </div>
            </div>
            {(unpaidBill?.status === 'sent' ||
              unpaidBill?.status === 'overdue' ||
              currentMonthBill) && (
              <Button
                variant={unpaidBill?.status === 'overdue' ? 'danger' : 'primary'}
                size="sm"
                className="w-full"
                onClick={() =>
                  navigate(
                    `/tenant/bill/${unpaidBill?.id || currentMonthBill?.id}`
                  )
                }
              >
                立即支付
                <ChevronRight className="h-4 w-4" />
              </Button>
            )}
            {!unpaidBill && !currentMonthBill && (
              <Badge variant="success" className="w-full justify-center py-1.5">
                本月账单已结清 ✓
              </Badge>
            )}
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardContent className="p-5">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-slate-500">合同剩余天数</p>
                <div className="mt-2 flex items-baseline gap-1">
                  <span
                    className={cn(
                      'text-3xl font-bold',
                      contractDaysRemaining <= 7
                        ? 'text-rose-600'
                        : contractDaysRemaining <= 30
                        ? 'text-orange-600'
                        : 'text-slate-900'
                    )}
                  >
                    {contractDaysRemaining > 0
                      ? contractDaysRemaining
                      : '已到期'}
                  </span>
                  <span className="text-sm text-slate-500">天</span>
                </div>
                {contract && (
                  <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                    <CalendarDays className="h-3 w-3" />
                    {formatDate(contract.startDate)} ~{' '}
                    {formatDate(contract.endDate)}
                  </p>
                )}
              </div>
              <div className="h-12 w-12 rounded-2xl bg-indigo-50 flex items-center justify-center">
                <CalendarDays className="h-6 w-6 text-indigo-500" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-500">
                <span>已入住</span>
                <span>{contractProgress.toFixed(0)}%</span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all"
                  style={{ width: `${contractProgress}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardContent className="p-5">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-sm text-slate-500">我的报修单</p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-3xl font-bold text-slate-900">
                    {repairs.length}
                  </span>
                  {pendingRepairs.length > 0 && (
                    <Badge variant="warning">
                      {pendingRepairs.length} 待处理
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                  <Wrench className="h-3 w-3" />
                  共提交 {repairs.length} 次报修申请
                </p>
              </div>
              <div className="h-12 w-12 rounded-2xl bg-amber-50 flex items-center justify-center relative">
                <Wrench className="h-6 w-6 text-amber-500" />
                {pendingRepairs.length > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-rose-500 text-white text-xs flex items-center justify-center font-medium">
                    {pendingRepairs.length}
                  </span>
                )}
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              className="w-full"
              onClick={() => navigate('/tenant/repairs')}
            >
              提交报修
              <ChevronRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {quickActions.map((action, idx) => (
          <Card key={idx} className="cursor-pointer hover:shadow-md transition-shadow">
            <CardContent
              className="p-4 flex flex-col items-center gap-3"
              onClick={action.onClick}
            >
              <div
                className={cn(
                  'h-12 w-12 rounded-2xl flex items-center justify-center transition-colors',
                  action.color
                )}
              >
                <action.icon className="h-6 w-6" />
              </div>
              <span className="text-sm font-medium text-slate-700">
                {action.label}
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-teal-600" />
            <CardTitle className="text-base">最近缴费记录</CardTitle>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/tenant/bills')}
          >
            查看全部
            <ChevronRight className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="pt-0">
          {paidBills.length === 0 ? (
            <div className="py-8 text-center text-slate-500">
              <Receipt className="h-10 w-10 text-slate-300 mx-auto mb-3" />
              <p>暂无缴费记录</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableCell isHeader>月份</TableCell>
                  <TableCell isHeader>金额</TableCell>
                  <TableCell isHeader>支付方式</TableCell>
                  <TableCell isHeader>支付日期</TableCell>
                </TableRow>
              </TableHeader>
              <tbody>
                {paidBills.map((bill) => (
                  <TableRow key={bill.id}>
                    <TableCell className="font-medium text-slate-900">
                      {bill.month.replace('-', '年')}月
                    </TableCell>
                    <TableCell className="font-semibold text-teal-600 tabular-nums">
                      {formatCurrency(bill.totalAmount)}
                    </TableCell>
                    <TableCell className="text-slate-600">
                      {bill.paidMethod || '在线支付'}
                    </TableCell>
                    <TableCell className="text-slate-500">
                      {bill.paidDate ? formatDate(bill.paidDate) : '-'}
                    </TableCell>
                  </TableRow>
                ))}
              </tbody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
