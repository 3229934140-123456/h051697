import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2,
  TrendingUp,
  AlertTriangle,
  Wrench,
  Gauge,
  FileText,
  Settings,
  ChevronRight,
  Calendar,
  Phone,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/authStore';
import { useBusinessStore } from '@/store/businessStore';
import { StatCard } from '@/components/ui/StatCard';
import { Button } from '@/components/ui/Button';
import {
  Table,
  TableHeader,
  TableRow,
  TableCell,
} from '@/components/ui/Table';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { BillStatusBadge, PropertyStatusBadge } from '@/components/features/StatusBadge';
import BillDetailModal from '@/components/features/BillDetailModal';
import {
  cn,
  formatCurrency,
  formatDate,
  getDaysRemaining,
  getCurrentMonthStr,
  propertyTypeLabels,
} from '@/utils/formatters';
import { Bill, Contract, Property, Tenant } from '@/types';

export default function Dashboard() {
  const { requireAuth, userId } = useAuth();
  requireAuth('landlord');
  const navigate = useNavigate();
  const landlordId = useAuthStore((s) => s.userId) || userId;
  const getLandlordById = useAuthStore((s) => s.getLandlordById);
  const getTenantById = useAuthStore((s) => s.getTenantById);

  const getPropertiesByLandlord = useBusinessStore((s) => s.getPropertiesByLandlord);
  const getBillsByStatus = useBusinessStore((s) => s.getBillsByStatus);
  const getExpiringContracts = useBusinessStore((s) => s.getExpiringContracts);
  const getPendingRepairs = useBusinessStore((s) => s.getPendingRepairs);
  const getTotalReceivable = useBusinessStore((s) => s.getTotalReceivable);
  const getTotalOverdue = useBusinessStore((s) => s.getTotalOverdue);
  const getContractByProperty = useBusinessStore((s) => s.getContractByProperty);
  const getBillsByProperty = useBusinessStore((s) => s.getBillsByProperty);
  const getPropertyById = useBusinessStore((s) => s.getPropertyById);

  const [detailBillId, setDetailBillId] = useState<string | null>(null);

  const properties = useMemo(
    () => (landlordId ? getPropertiesByLandlord(landlordId) : []),
    [landlordId, getPropertiesByLandlord]
  );

  const totalReceivable = useMemo(
    () => (landlordId ? getTotalReceivable(landlordId) : 0),
    [landlordId, getTotalReceivable]
  );

  const totalOverdue = useMemo(
    () => (landlordId ? getTotalOverdue(landlordId) : 0),
    [landlordId, getTotalOverdue]
  );

  const pendingRepairsCount = useMemo(
    () => (landlordId ? getPendingRepairs(landlordId).length : 0),
    [landlordId, getPendingRepairs]
  );

  const rentedCount = useMemo(
    () => properties.filter((p) => p.status === 'rented').length,
    [properties]
  );

  const vacantCount = useMemo(
    () => properties.filter((p) => p.status === 'vacant').length,
    [properties]
  );

  const currentMonth = getCurrentMonthStr();

  const billRows = useMemo(() => {
    return properties.map((property) => {
      const bills = getBillsByProperty(property.id);
      const currentBill = bills.find((b) => b.month === currentMonth) || bills[0];
      const tenant = property.tenantId ? getTenantById(property.tenantId) : undefined;
      return {
        property,
        tenant,
        bill: currentBill || null,
      };
    });
  }, [properties, getBillsByProperty, currentMonth, getTenantById]);

  const expiringContracts = useMemo(() => {
    const allExpiring = getExpiringContracts(30);
    const landlordPropIds = properties.map((p) => p.id);
    return allExpiring.filter((c) => landlordPropIds.includes(c.propertyId));
  }, [getExpiringContracts, properties]);

  const getContractTenantInfo = (contract: Contract) => {
    const tenant = getTenantById(contract.tenantId);
    const property = getPropertyById(contract.propertyId);
    return { tenant, property };
  };

  const handleQuickAction = (route: string) => {
    navigate(route);
  };

  const handleRowAction = (billId: string) => {
    setDetailBillId(billId);
  };

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            房东控制台
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {getLandlordById(landlordId || '')?.name || '房东'}，欢迎回来！
            今日是 {formatDate(new Date().toISOString())}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="房源总数"
          value={
            <div className="flex items-baseline gap-2">
              <span>{properties.length}</span>
              <span className="flex gap-1.5 text-xs font-medium">
                <Badge variant="success">在租 {rentedCount}</Badge>
                <Badge variant="default">空置 {vacantCount}</Badge>
              </span>
            </div>
          }
          icon={Building2}
          className="bg-gradient-to-br from-teal-50 via-white to-white"
          iconClassName="bg-teal-100 text-teal-600"
        />
        <StatCard
          title="本月应收金额"
          value={formatCurrency(totalReceivable)}
          icon={TrendingUp}
          description="含所有未支付账单总额"
          className="bg-gradient-to-br from-sky-50 via-white to-white"
          iconClassName="bg-sky-100 text-sky-600"
        />
        <StatCard
          title="已逾期金额"
          value={formatCurrency(totalOverdue)}
          icon={AlertTriangle}
          description="需尽快联系租客催收"
          className={cn(
            'bg-gradient-to-br from-rose-50 via-white to-white',
            totalOverdue > 0 && 'animate-pulse'
          )}
          iconClassName="bg-rose-100 text-rose-600"
        />
        <StatCard
          title="待处理报修"
          value={
            <div className="flex items-baseline gap-2">
              <span>{pendingRepairsCount}</span>
              <span className="text-xs font-medium text-slate-500">单</span>
            </div>
          }
          icon={Wrench}
          description="租客提交的新报修请求"
          className="bg-gradient-to-br from-amber-50 via-white to-white"
          iconClassName="bg-amber-100 text-amber-600"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Button
          variant="secondary"
          size="lg"
          className="h-auto !py-6 flex-col items-start justify-start gap-3 text-left"
          onClick={() => handleQuickAction('/landlord/metering')}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-100 text-teal-600">
            <Gauge className="h-6 w-6" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-base font-semibold text-slate-900">快速抄表</span>
            <span className="text-xs font-normal text-slate-500">
              录入水电燃气读数
            </span>
          </div>
        </Button>
        <Button
          variant="secondary"
          size="lg"
          className="h-auto !py-6 flex-col items-start justify-start gap-3 text-left"
          onClick={() => handleQuickAction('/landlord/bills')}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
            <FileText className="h-6 w-6" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-base font-semibold text-slate-900">生成账单</span>
            <span className="text-xs font-normal text-slate-500">
              批量生成并推送账单
            </span>
          </div>
        </Button>
        <Button
          variant="secondary"
          size="lg"
          className="h-auto !py-6 flex-col items-start justify-start gap-3 text-left"
          onClick={() => handleQuickAction('/landlord/repairs')}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
            <Settings className="h-6 w-6" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-base font-semibold text-slate-900">报修管理</span>
            <span className="text-xs font-normal text-slate-500">
              处理租客报修工单
            </span>
          </div>
        </Button>
      </div>

      <Card>
        <div className="flex items-center justify-between p-6 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">房源账单状态</h2>
            <p className="text-sm text-slate-500">当月各房源账单收缴情况</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1"
            onClick={() => handleQuickAction('/landlord/bills')}
          >
            查看全部
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <CardContent className="pt-0">
          {billRows.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <Building2 className="h-12 w-12 mb-3 opacity-50" />
              <p className="text-sm">暂无房源数据</p>
              <p className="text-xs mt-1">点击右上角「新增房源」开始管理</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableCell isHeader>房源地址</TableCell>
                  <TableCell isHeader>租客</TableCell>
                  <TableCell isHeader>月租</TableCell>
                  <TableCell isHeader>当月账单</TableCell>
                  <TableCell isHeader>账单状态</TableCell>
                  <TableCell isHeader>应缴金额</TableCell>
                  <TableCell isHeader>操作</TableCell>
                </TableRow>
              </TableHeader>
              <tbody>
                {billRows.map(({ property, tenant, bill }) => {
                  const isOverdue = bill?.status === 'overdue';
                  return (
                    <TableRow
                      key={property.id}
                      className={cn(
                        isOverdue &&
                          'bg-gradient-to-r from-rose-50/80 via-rose-50/40 to-transparent hover:from-rose-100/80 hover:to-rose-50/60 animate-pulse'
                      )}
                    >
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium text-slate-900">
                            {property.address}
                          </span>
                          <span className="text-xs text-slate-500">
                            {property.building || ''}
                            {property.room ? ` · ${property.room}` : ''}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {tenant ? (
                          <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-teal-100 text-teal-700 text-xs font-semibold">
                              {tenant.name.charAt(0)}
                            </div>
                            <div className="flex flex-col">
                              <span className="text-slate-900">{tenant.name}</span>
                              <span className="text-xs text-slate-500">
                                {tenant.phone}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400">—</span>
                        )}
                      </TableCell>
                      <TableCell className="font-medium text-slate-900">
                        {formatCurrency(property.rentAmount)}
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {bill ? bill.month : '未生成'}
                      </TableCell>
                      <TableCell>
                        {bill ? (
                          <BillStatusBadge status={bill.status} />
                        ) : (
                          <Badge variant="default">未生成</Badge>
                        )}
                      </TableCell>
                      <TableCell className="font-semibold text-slate-900">
                        {bill ? formatCurrency(bill.totalAmount) : '—'}
                      </TableCell>
                      <TableCell>
                        {bill ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRowAction(bill.id)}
                          >
                            查看
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleQuickAction('/landlord/bills')
                            }
                          >
                            生成
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </tbody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card>
        <div className="flex items-center justify-between p-6 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">即将到期合同</h2>
            <p className="text-sm text-slate-500">30天内到期的租赁合同</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1"
            onClick={() => handleQuickAction('/landlord/reminders')}
          >
            查看全部
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="px-6 pb-6">
          {expiringContracts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
              <Calendar className="h-10 w-10 mb-3 opacity-50" />
              <p className="text-sm">暂无即将到期的合同</p>
            </div>
          ) : (
            <div className="flex gap-4 overflow-x-auto pb-2 -mx-2 px-2 scroll-smooth">
              {expiringContracts.map((contract) => {
                const { tenant, property } = getContractTenantInfo(contract);
                const daysRemaining = getDaysRemaining(contract.endDate);
                const isUrgent = daysRemaining < 7;
                return (
                  <div
                    key={contract.id}
                    className={cn(
                      'shrink-0 w-[320px] rounded-2xl border p-5 transition-all',
                      isUrgent
                        ? 'border-rose-200 bg-gradient-to-br from-rose-50 to-white shadow-rose-100/50 shadow-md'
                        : 'border-slate-200 bg-white hover:border-teal-200 hover:shadow-md'
                    )}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <PropertyStatusBadge
                          status={property?.status || 'rented'}
                        />
                      </div>
                      <Badge
                        variant={isUrgent ? 'danger' : 'warning'}
                        className="text-xs font-semibold"
                      >
                        剩余 {daysRemaining} 天
                      </Badge>
                    </div>
                    <h3 className="font-semibold text-slate-900 line-clamp-1 mb-1">
                      {property?.address || '未知房源'}
                    </h3>
                    <p className="text-xs text-slate-500 mb-4">
                      {propertyTypeLabels[property?.type || 'other']} ·{' '}
                      {property?.building || ''}
                      {property?.room ? ` · ${property?.room}` : ''}
                    </p>
                    <div className="flex items-center gap-3 mb-4 p-3 rounded-xl bg-slate-50/80">
                      <div
                        className={cn(
                          'flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold',
                          isUrgent
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-teal-100 text-teal-700'
                        )}
                      >
                        {tenant?.name.charAt(0) || '?'}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-medium text-slate-900 truncate">
                          {tenant?.name || '未知租客'}
                        </span>
                        <span className="text-xs text-slate-500 flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {tenant?.phone || '—'}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-500">合同起期</span>
                        <span className="text-slate-700 font-medium">
                          {formatDate(contract.startDate, 'short')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">合同到期</span>
                        <span
                          className={cn(
                            'font-medium',
                            isUrgent ? 'text-rose-600' : 'text-slate-700'
                          )}
                        >
                          {formatDate(contract.endDate, 'short')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">押金</span>
                        <span className="text-slate-700 font-medium">
                          {formatCurrency(contract.depositAmount)}
                        </span>
                      </div>
                    </div>
                    <Button
                      variant={isUrgent ? 'danger' : 'primary'}
                      size="sm"
                      className="w-full mt-4"
                      onClick={() =>
                        navigate('/landlord/reminders')
                      }
                    >
                      处理续约
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Card>

      <BillDetailModal
        open={detailBillId !== null}
        onClose={() => setDetailBillId(null)}
        billId={detailBillId}
      />
    </div>
  );
}
