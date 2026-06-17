import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useBusinessStore } from '@/store/businessStore';
import { useAuthStore } from '@/store/authStore';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  Button,
  Badge,
} from '@/components/ui';
import { BillStatusBadge } from '@/components/features/StatusBadge';
import {
  cn,
  formatCurrency,
  formatDate,
} from '@/utils/formatters';
import { generateBillPDF } from '@/utils/pdf';
import {
  CreditCard,
  CalendarDays,
  Download,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Home,
  User,
  Clock,
  FileText,
} from 'lucide-react';
import { Bill, BillStatus } from '@/types';

type FilterType = 'all' | 'unpaid' | 'paid' | 'overdue';

const filterConfig: { key: FilterType; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'unpaid', label: '待支付' },
  { key: 'paid', label: '已支付' },
  { key: 'overdue', label: '已逾期' },
];

export default function TenantBills() {
  const { requireAuth, userId } = useAuth();
  const navigate = useNavigate();
  requireAuth('tenant');

  const [filter, setFilter] = useState<FilterType>('all');
  const {
    getBillsByTenant,
    getPropertyById,
    initSeedIfNeeded,
    checkAndUpdateOverdueBills,
  } = useBusinessStore();
  const { getTenantById, getLandlordById } = useAuthStore();

  useEffect(() => {
    initSeedIfNeeded();
    checkAndUpdateOverdueBills();
  }, [initSeedIfNeeded, checkAndUpdateOverdueBills]);

  const allBills = userId ? getBillsByTenant(userId) : [];

  const filteredBills = allBills.filter((bill) => {
    switch (filter) {
      case 'unpaid':
        return bill.status === 'sent';
      case 'paid':
        return bill.status === 'paid';
      case 'overdue':
        return bill.status === 'overdue';
      default:
        return bill.status !== 'draft';
    }
  });

  const counts = {
    all: allBills.filter((b) => b.status !== 'draft').length,
    unpaid: allBills.filter((b) => b.status === 'sent').length,
    paid: allBills.filter((b) => b.status === 'paid').length,
    overdue: allBills.filter((b) => b.status === 'overdue').length,
  };

  const handleDownload = (bill: Bill) => {
    const property = getPropertyById(bill.propertyId);
    const tenant = getTenantById(bill.tenantId);
    if (!property || !tenant) return;
    const landlord = getLandlordById(property.landlordId);
    generateBillPDF(bill, property, tenant, landlord?.name || '房东');
  };

  const renderBillCard = (bill: Bill) => {
    const property = getPropertyById(bill.propertyId);
    const tenant = getTenantById(bill.tenantId);
    const utilityTotal = bill.waterFee + bill.electricFee + bill.gasFee;

    return (
      <Card
        key={bill.id}
        className={cn(
          'overflow-hidden transition-all hover:shadow-md',
          bill.status === 'overdue' && 'border-rose-200'
        )}
      >
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-teal-50 flex items-center justify-center">
                <FileText className="h-5 w-5 text-teal-600" />
              </div>
              <div>
                <p className="font-semibold text-slate-900">
                  {bill.month.replace('-', '年')}月 账单
                </p>
              </div>
            </div>
            <BillStatusBadge status={bill.status} />
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
            <Clock className="h-3 w-3" />
            到期日：{formatDate(bill.dueDate)}
          </div>
        </CardHeader>

        <CardContent className="space-y-4 pt-0">
          <div className="flex flex-col sm:flex-row gap-2 text-sm text-slate-600">
            <div className="flex items-center gap-1.5">
              <Home className="h-3.5 w-3.5 text-slate-400" />
              <span className="truncate">{property?.address || '未知房源'}</span>
            </div>
            <div className="flex items-center gap-1.5 sm:ml-4">
              <User className="h-3.5 w-3.5 text-slate-400" />
              <span>{tenant?.name || '未知'}</span>
            </div>
          </div>

          <div className="rounded-xl bg-gradient-to-br from-slate-50 to-slate-100/50 p-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs text-slate-500 mb-1">合计金额</p>
                <div className="text-3xl font-bold text-slate-900 tabular-nums tracking-tight">
                  {formatCurrency(bill.totalAmount)}
                </div>
              </div>
              <button
                onClick={() => navigate(`/tenant/bill/${bill.id}`)}
                className="text-sm text-teal-600 font-medium hover:text-teal-700 flex items-center gap-1 shrink-0"
              >
                点击查看详情
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-slate-500">租金</p>
              <p className="font-semibold text-slate-900 mt-1 tabular-nums">
                {formatCurrency(bill.rentFee)}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-slate-500">水电合计</p>
              <p className="font-semibold text-slate-900 mt-1 tabular-nums">
                {formatCurrency(utilityTotal)}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-slate-500">物业费</p>
              <p className="font-semibold text-slate-900 mt-1 tabular-nums">
                {formatCurrency(bill.propertyFee)}
              </p>
            </div>
          </div>

          {bill.status === 'overdue' && (
            <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-100 p-3 text-rose-700">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span className="text-sm">
                该账单已逾期，请尽快支付以免产生滞纳金
              </span>
            </div>
          )}
        </CardContent>

        <CardFooter className="border-t border-slate-100 pt-4 gap-2">
          {bill.status === 'sent' && (
            <>
              <Button
                variant="primary"
                size="sm"
                className="flex-1"
                onClick={() => navigate(`/tenant/bill/${bill.id}`)}
              >
                <CreditCard className="h-4 w-4" />
                立即支付
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleDownload(bill)}
              >
                <Download className="h-4 w-4" />
                下载账单
              </Button>
            </>
          )}
          {bill.status === 'overdue' && (
            <>
              <Button
                variant="danger"
                size="sm"
                className="flex-1"
                onClick={() => navigate(`/tenant/bill/${bill.id}`)}
              >
                <AlertTriangle className="h-4 w-4" />
                立即支付
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleDownload(bill)}
              >
                <Download className="h-4 w-4" />
                下载账单
              </Button>
            </>
          )}
          {bill.status === 'paid' && (
            <>
              <Button
                variant="secondary"
                size="sm"
                className="flex-1"
                onClick={() => navigate(`/tenant/bill/${bill.id}`)}
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                查看凭证
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDownload(bill)}
              >
                <Download className="h-4 w-4" />
                下载账单
              </Button>
            </>
          )}
        </CardFooter>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">我的账单</h1>
        <p className="text-sm text-slate-500 mt-1">
          查看和支付租房账单，下载历史缴费凭证
        </p>
      </div>

      <Card className="bg-gradient-to-br from-teal-500 to-cyan-500 text-white border-0">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-teal-100 text-sm">待缴总金额</p>
              <div className="text-4xl font-bold mt-2 tabular-nums tracking-tight">
                {formatCurrency(
                  allBills
                    .filter((b) => b.status === 'sent' || b.status === 'overdue')
                    .reduce((sum, b) => sum + b.totalAmount, 0)
                )}
              </div>
            </div>
            <div className="flex gap-6 text-sm">
              <div>
                <p className="text-teal-100">待支付</p>
                <p className="font-bold text-xl mt-1">{counts.unpaid}</p>
              </div>
              <div>
                <p className="text-teal-100">已逾期</p>
                <p
                  className={cn(
                    'font-bold text-xl mt-1',
                    counts.overdue > 0 ? 'text-amber-200' : ''
                  )}
                >
                  {counts.overdue}
                </p>
              </div>
              <div>
                <p className="text-teal-100">已结清</p>
                <p className="font-bold text-xl mt-1">{counts.paid}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-2 flex-wrap border-b border-slate-200">
        {filterConfig.map((item) => (
          <button
            key={item.key}
            onClick={() => setFilter(item.key)}
            className={cn(
              'px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors flex items-center gap-2',
              filter === item.key
                ? 'border-teal-600 text-teal-700'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            )}
          >
            {item.label}
            <Badge
              variant={
                item.key === 'overdue' && counts.overdue > 0
                  ? 'danger'
                  : item.key === 'unpaid' && counts.unpaid > 0
                  ? 'warning'
                  : 'default'
              }
            >
              {counts[item.key]}
            </Badge>
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filteredBills.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <FileText className="h-12 w-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500">暂无符合条件的账单</p>
            </CardContent>
          </Card>
        ) : (
          filteredBills.map(renderBillCard)
        )}
      </div>
    </div>
  );
}
