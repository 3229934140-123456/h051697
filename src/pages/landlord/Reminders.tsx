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
  StatCard,
  Badge,
} from '@/components/ui';
import {
  cn,
  formatDate,
  getDaysRemaining,
  getDaysBetween,
} from '@/utils/formatters';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  XCircle,
  FileClock,
  Clock,
  Building2,
  User,
} from 'lucide-react';
import { Contract, RenewalStatus } from '@/types';

const renewalStatusLabels: Record<RenewalStatus, string> = {
  pending: '待确认',
  confirmed_renew: '已续租',
  confirmed_no_renew: '不续租',
};

const renewalStatusColors: Record<RenewalStatus, string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed_renew: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  confirmed_no_renew: 'bg-slate-50 text-slate-600 border-slate-200',
};

function RenewalStatusBadge({ status }: { status: RenewalStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        renewalStatusColors[status]
      )}
    >
      {status === 'pending' && <AlertTriangle className="h-3 w-3" />}
      {status === 'confirmed_renew' && <CheckCircle2 className="h-3 w-3" />}
      {status === 'confirmed_no_renew' && <XCircle className="h-3 w-3" />}
      {renewalStatusLabels[status]}
    </span>
  );
}

function getDaysBadgeClass(days: number): string {
  if (days <= 7) return 'bg-rose-500 text-white animate-pulse';
  if (days <= 30) return 'bg-orange-500 text-white';
  return 'bg-slate-100 text-slate-700';
}

type TabType = 'expiring' | 'expired';

export default function LandlordReminders() {
  const { requireAuth, userId } = useAuth();
  const navigate = useNavigate();
  requireAuth('landlord');

  const [activeTab, setActiveTab] = useState<TabType>('expiring');
  const {
    contracts,
    properties,
    getExpiringContracts,
    updateRenewalStatus,
    getPropertyById,
  } = useBusinessStore();
  const { getTenantById } = useAuthStore();

  useEffect(() => {
    useBusinessStore.getState().initSeedIfNeeded();
  }, []);

  const landlordId = userId || '';
  const landlordProperties = properties.filter(
    (p) => p.landlordId === landlordId
  );
  const landlordPropertyIds = landlordProperties.map((p) => p.id);

  const expiringContracts = getExpiringContracts(30).filter((c) =>
    landlordPropertyIds.includes(c.propertyId)
  );

  const expiredContracts = contracts.filter((c) => {
    if (!landlordPropertyIds.includes(c.propertyId)) return false;
    const daysRemaining = getDaysRemaining(c.endDate);
    return daysRemaining < 0 && c.status === 'active';
  });

  const pendingCount = expiringContracts.filter(
    (c) => c.renewalStatus === 'pending'
  ).length;
  const confirmedRenewCount = expiringContracts.filter(
    (c) => c.renewalStatus === 'confirmed_renew'
  ).length;

  const handleUpdateStatus = (
    contractId: string,
    status: RenewalStatus
  ) => {
    updateRenewalStatus(contractId, status);
  };

  const renderContractCard = (contract: Contract, isExpired: boolean = false) => {
    const property = getPropertyById(contract.propertyId);
    const tenant = getTenantById(contract.tenantId);
    const daysRemaining = getDaysRemaining(contract.endDate);
    const totalDays = getDaysBetween(contract.startDate, contract.endDate);

    return (
      <Card key={contract.id} className="hover:shadow-md transition-shadow">
        <CardContent className="p-5">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-slate-400" />
                    <span className="font-semibold text-slate-900">
                      {property?.address || '未知房源'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <User className="h-3.5 w-3.5" />
                    <span>租客：{tenant?.name || '未知'}</span>
                  </div>
                </div>
                {isExpired ? (
                  <Badge variant="danger" className="shrink-0">
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    已过期 {Math.abs(daysRemaining)} 天 催办
                  </Badge>
                ) : (
                  <div
                    className={cn(
                      'shrink-0 rounded-2xl px-4 py-2 font-bold text-center min-w-[100px]',
                      getDaysBadgeClass(daysRemaining)
                    )}
                  >
                    <div className="text-2xl leading-none">{daysRemaining}</div>
                    <div className="text-[10px] mt-1 opacity-90">天后到期</div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 text-sm text-slate-500">
                <CalendarClock className="h-3.5 w-3.5" />
                <span>
                  合同期限：{formatDate(contract.startDate)} ~{' '}
                  {formatDate(contract.endDate)}（共 {totalDays} 天）
                </span>
              </div>

              <div className="flex items-center justify-between pt-2">
                <RenewalStatusBadge status={contract.renewalStatus} />
              </div>
            </div>
          </div>

          {contract.renewalStatus === 'pending' && !isExpired && (
            <CardFooter className="px-0 pb-0 pt-4 mt-4 border-t border-slate-100">
              <div className="flex gap-2 w-full">
                <Button
                  variant="primary"
                  size="sm"
                  className="flex-1"
                  onClick={() =>
                    handleUpdateStatus(contract.id, 'confirmed_renew')
                  }
                >
                  <CheckCircle2 className="h-4 w-4" />
                  已确认续租
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1"
                  onClick={() =>
                    handleUpdateStatus(contract.id, 'confirmed_no_renew')
                  }
                >
                  <XCircle className="h-4 w-4" />
                  确认不续租
                </Button>
              </div>
            </CardFooter>
          )}

          {isExpired && (
            <CardFooter className="px-0 pb-0 pt-4 mt-4 border-t border-slate-100">
              <div className="flex gap-2 w-full">
                <Button
                  variant="danger"
                  size="sm"
                  className="flex-1"
                  onClick={() => navigate(`/landlord/checkout/${contract.id}`)}
                >
                  <FileClock className="h-4 w-4" />
                  办理退房手续
                </Button>
              </div>
            </CardFooter>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">合同到期提醒</h1>
        <p className="text-sm text-slate-500 mt-1">
          管理即将到期的租赁合同，及时确认续租状态
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="30天内到期合同"
          value={expiringContracts.length}
          icon={Clock}
          iconClassName="bg-teal-50 text-teal-600"
          description="需要关注续租确认的合同数量"
        />
        <StatCard
          title="已确认续租"
          value={confirmedRenewCount}
          icon={CheckCircle2}
          iconClassName="bg-emerald-50 text-emerald-600"
          description="租客已确认续租的合同"
        />
        <StatCard
          title="待确认续租"
          value={pendingCount}
          icon={AlertTriangle}
          iconClassName="bg-amber-50 text-amber-600"
          description={
            pendingCount > 0
              ? '请尽快与租客确认续租意向'
              : '所有合同续租状态已确认'
          }
        />
      </div>

      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('expiring')}
          className={cn(
            'px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors',
            activeTab === 'expiring'
              ? 'border-teal-600 text-teal-700'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          )}
        >
          即将到期
          <Badge
            variant="info"
            className="ml-2"
          >
            {expiringContracts.length}
          </Badge>
        </button>
        <button
          onClick={() => setActiveTab('expired')}
          className={cn(
            'px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors',
            activeTab === 'expired'
              ? 'border-teal-600 text-teal-700'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          )}
        >
          已过期未退房
          {expiredContracts.length > 0 && (
            <Badge variant="danger" className="ml-2">
              {expiredContracts.length}
            </Badge>
          )}
        </button>
      </div>

      <div className="space-y-4">
        {activeTab === 'expiring' && (
          <>
            {expiringContracts.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <CheckCircle2 className="h-12 w-12 text-emerald-400 mx-auto mb-4" />
                  <p className="text-slate-500">
                    当前30天内没有即将到期的合同
                  </p>
                </CardContent>
              </Card>
            ) : (
              expiringContracts
                .sort((a, b) => {
                  const daysA = getDaysRemaining(a.endDate);
                  const daysB = getDaysRemaining(b.endDate);
                  return daysA - daysB;
                })
                .map((c) => renderContractCard(c))
            )}
          </>
        )}

        {activeTab === 'expired' && (
          <>
            {expiredContracts.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center">
                  <CheckCircle2 className="h-12 w-12 text-emerald-400 mx-auto mb-4" />
                  <p className="text-slate-500">没有已过期未退房的合同</p>
                </CardContent>
              </Card>
            ) : (
              expiredContracts.map((c) => renderContractCard(c, true))
            )}
          </>
        )}
      </div>
    </div>
  );
}
