import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useBusinessStore } from '@/store/businessStore';
import { useNotificationStore } from '@/store/notificationStore';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  Button,
  Badge,
} from '@/components/ui';
import {
  cn,
  formatDate,
  getDaysRemaining,
  getDaysBetween,
} from '@/utils/formatters';
import {
  Home,
  CalendarDays,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
  History,
  Building2,
  User,
  Clock,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { Contract, RenewalStatus } from '@/types';

const renewalStatusLabels: Record<RenewalStatus, string> = {
  pending: '待确认',
  confirmed_renew: '已确认续租',
  confirmed_no_renew: '确认不续租',
};

export default function TenantReminders() {
  const { requireAuth, userId, user } = useAuth();
  requireAuth('tenant');

  const [showConfirmModal, setShowConfirmModal] = useState<
    'renew' | 'no-renew' | null
  >(null);

  const {
    getContractByTenant,
    getPropertyById,
    contracts,
    updateRenewalStatus,
    initSeedIfNeeded,
  } = useBusinessStore();
  const { addNotification } = useNotificationStore();

  useEffect(() => {
    initSeedIfNeeded();
  }, [initSeedIfNeeded]);

  const activeContract = userId ? getContractByTenant(userId) : undefined;
  const activeProperty = activeContract
    ? getPropertyById(activeContract.propertyId)
    : undefined;

  const historicalContracts = userId
    ? contracts
        .filter(
          (c) =>
            c.tenantId === userId &&
            (c.status === 'expired' || c.status === 'terminated')
        )
        .sort((a, b) => b.endDate.localeCompare(a.endDate))
    : [];

  const daysRemaining = activeContract
    ? getDaysRemaining(activeContract.endDate)
    : 0;
  const totalDays = activeContract
    ? getDaysBetween(activeContract.startDate, activeContract.endDate)
    : 0;
  const livedDays = totalDays - Math.max(0, daysRemaining);
  const progressPercent = totalDays > 0 ? (livedDays / totalDays) * 100 : 0;

  const showReminder = daysRemaining > 0 && daysRemaining <= 30;

  const handleUpdateStatus = (status: RenewalStatus) => {
    if (!activeContract) return;
    updateRenewalStatus(activeContract.id, status);
    setShowConfirmModal(null);
    addNotification({
      type: 'success',
      title: status === 'confirmed_renew' ? '续租意向已提交' : '已确认不续租',
      message:
        status === 'confirmed_renew'
          ? '房东会尽快与您联系洽谈续租事宜'
          : '请在到期前做好搬家准备',
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">合同提醒</h1>
        <p className="text-sm text-slate-500 mt-1">
          查看您的租房合同详情，确认续租意向
        </p>
      </div>

      {showReminder && activeContract && (
        <div
          className={cn(
            'rounded-2xl p-5 flex items-center gap-4 border',
            daysRemaining <= 7
              ? 'bg-gradient-to-r from-rose-50 to-orange-50 border-rose-200'
              : 'bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200'
          )}
        >
          <div
            className={cn(
              'h-12 w-12 rounded-2xl flex items-center justify-center shrink-0 animate-pulse',
              daysRemaining <= 7 ? 'bg-rose-500' : 'bg-amber-500'
            )}
          >
            <AlertTriangle className="h-6 w-6 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p
              className={cn(
                'font-bold',
                daysRemaining <= 7 ? 'text-rose-900' : 'text-amber-900'
              )}
            >
              合同即将到期
            </p>
            <p
              className={cn(
                'text-sm mt-1',
                daysRemaining <= 7 ? 'text-rose-700' : 'text-amber-700'
              )}
            >
              您的租房合同还有{' '}
              <span className="font-bold text-lg">{daysRemaining}</span>{' '}
              天到期，请及时确认是否续租
            </p>
          </div>
          {activeContract.renewalStatus === 'pending' && (
            <Badge
              variant="warning"
              className="shrink-0 hidden sm:inline-flex"
            >
              待确认
            </Badge>
          )}
        </div>
      )}

      {activeContract ? (
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-br from-teal-500 via-cyan-500 to-teal-600 p-6 md:p-8 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32" />
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 text-teal-100 text-sm mb-3">
                <ShieldCheck className="h-4 w-4" />
                我的租赁合同
              </div>
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <Home className="h-5 w-5 text-teal-100" />
                    <h2 className="text-xl md:text-2xl font-bold">
                      {activeProperty?.address || '未知房源'}
                    </h2>
                  </div>
                  <p className="text-teal-100 text-sm mt-2 flex items-center gap-2">
                    <FileText className="h-3.5 w-3.5" />
                    合同编号：{activeContract.id.slice(-10).toUpperCase()}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <div className="text-teal-200 text-sm">剩余天数</div>
                  <div
                    className={cn(
                      'text-4xl md:text-5xl font-bold tracking-tight mt-1',
                      daysRemaining <= 7 && 'animate-pulse'
                    )}
                  >
                    {daysRemaining > 0 ? daysRemaining : '已到期'}
                  </div>
                  {daysRemaining > 0 && (
                    <div className="text-teal-100 text-sm mt-1">天</div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <CardContent className="p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <CalendarDays className="h-3 w-3" />
                  起始日期
                </p>
                <p className="font-semibold text-slate-900 mt-1">
                  {formatDate(activeContract.startDate)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <CalendarDays className="h-3 w-3" />
                  到期日期
                </p>
                <p className="font-semibold text-slate-900 mt-1">
                  {formatDate(activeContract.endDate)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  合同总天数
                </p>
                <p className="font-semibold text-slate-900 mt-1">
                  {totalDays} 天
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500 flex items-center gap-1">
                  <Building2 className="h-3.5 w-3.5" />
                  入住进度
                </span>
                <span className="font-medium text-slate-700">
                  已入住 {livedDays} 天 / 共 {totalDays} 天
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 transition-all"
                  style={{ width: `${Math.min(100, progressPercent)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-400">
                <span>{formatDate(activeContract.startDate)}</span>
                <span className={cn(daysRemaining <= 30 && daysRemaining > 0 ? 'text-amber-500 font-medium' : '')}>
                  {daysRemaining > 0
                    ? `还有 ${daysRemaining} 天`
                    : '已到期'}
                </span>
                <span>{formatDate(activeContract.endDate)}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-teal-50/50 border border-teal-100 p-4">
              <div className="flex items-start gap-3">
                <Building2 className="h-4 w-4 text-teal-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">房屋租金</p>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    ¥{activeProperty?.rentAmount?.toFixed(2) || '0.00'} / 月
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="h-4 w-4 text-teal-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-slate-500">押金金额</p>
                  <p className="font-semibold text-slate-900 mt-0.5">
                    ¥{activeContract.depositAmount.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>

          <div className="px-6 pb-6">
            <div className="rounded-2xl border border-slate-200 overflow-hidden">
              <div className="bg-slate-50 px-5 py-3 border-b border-slate-200">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  续租确认
                </h3>
              </div>
              <div className="p-5">
                {activeContract.renewalStatus === 'pending' ? (
                  <div className="space-y-4">
                    <p className="text-sm text-slate-600">
                      合同即将到期，请选择您的续租意向，我们会及时通知房东：
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Button
                        variant="primary"
                        size="lg"
                        onClick={() => setShowConfirmModal('renew')}
                        className="h-auto py-4 flex-col gap-1"
                      >
                        <span className="flex items-center gap-2 text-base">
                          <CheckCircle2 className="h-5 w-5" />
                          我要续租
                        </span>
                        <span className="text-xs font-normal text-teal-100">
                          继续租住，房东会联系您洽谈
                        </span>
                      </Button>
                      <Button
                        variant="secondary"
                        size="lg"
                        onClick={() => setShowConfirmModal('no-renew')}
                        className="h-auto py-4 flex-col gap-1 border-2"
                      >
                        <span className="flex items-center gap-2 text-base">
                          <XCircle className="h-5 w-5 text-rose-500" />
                          不续租
                        </span>
                        <span className="text-xs font-normal text-slate-500">
                          到期退房，请提前做好准备
                        </span>
                      </Button>
                    </div>
                  </div>
                ) : activeContract.renewalStatus === 'confirmed_renew' ? (
                  <div className="flex items-center gap-4 rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                    <div className="h-12 w-12 rounded-2xl bg-emerald-500 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-emerald-900">
                        已确认续租意向
                      </p>
                      <p className="text-sm text-emerald-700 mt-1">
                        您的续租意向已提交，房东会尽快与您联系洽谈新合同细节
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-4 rounded-xl bg-slate-50 border border-slate-200 p-4">
                    <div className="h-12 w-12 rounded-2xl bg-slate-400 flex items-center justify-center shrink-0">
                      <XCircle className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">已确认不续租</p>
                      <p className="text-sm text-slate-600 mt-1">
                        感谢您的租住，请在到期前做好搬家准备，按时办理退房手续
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <FileText className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 mb-2">暂无生效中的租房合同</p>
            <p className="text-sm text-slate-400">
              请联系房东签订租赁合同后再查看
            </p>
          </CardContent>
        </Card>
      )}

      {historicalContracts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <History className="h-5 w-5 text-slate-500" />
              历史合同
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              {historicalContracts.map((contract: Contract) => {
                const property = getPropertyById(contract.propertyId);
                const contractDays = getDaysBetween(
                  contract.startDate,
                  contract.endDate
                );
                return (
                  <div
                    key={contract.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-xl border border-slate-200 p-4 hover:bg-slate-50/50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <Home className="h-4 w-4 text-slate-400 shrink-0" />
                        <span className="font-medium text-slate-900 truncate">
                          {property?.address || '未知房源'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
                        <CalendarDays className="h-3 w-3" />
                        <span>
                          {formatDate(contract.startDate)} ~{' '}
                          {formatDate(contract.endDate)}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span>共 {contractDays} 天</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          contract.status === 'expired'
                            ? 'default'
                            : 'warning'
                        }
                      >
                        {contract.status === 'expired' ? '已到期' : '已终止'}
                      </Badge>
                      {contract.renewalStatus === 'confirmed_no_renew' && (
                        <Badge variant="default">到期退房</Badge>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => setShowConfirmModal(null)}
          />
          <div className="relative z-10 w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200/60 p-6 animate-in fade-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => setShowConfirmModal(null)}
              className="absolute top-4 right-4 h-8 w-8 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors flex items-center justify-center"
            >
              <X className="h-5 w-5" />
            </button>
            {showConfirmModal === 'renew' ? (
              <>
                <div className="text-center pt-2 mb-5">
                  <div className="h-16 w-16 rounded-full bg-teal-100 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="h-9 w-9 text-teal-600" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">
                    确认续租意向
                  </h3>
                  <p className="text-slate-500 text-sm mt-2">
                    确认提交续租申请后，房东会尽快与您联系洽谈新合同的租金和期限等细节
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 mb-5 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">房源地址</span>
                    <span className="font-medium text-slate-900 text-right truncate max-w-[60%]">
                      {activeProperty?.address}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">当前月租</span>
                    <span className="font-semibold text-teal-600 tabular-nums">
                      ¥{activeProperty?.rentAmount?.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">到期日期</span>
                    <span className="font-medium text-slate-900">
                      {activeContract && formatDate(activeContract.endDate)}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => setShowConfirmModal(null)}
                    className="flex-1"
                  >
                    取消
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => handleUpdateStatus('confirmed_renew')}
                    className="flex-1"
                  >
                    确认续租
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="text-center pt-2 mb-5">
                  <div className="h-16 w-16 rounded-full bg-rose-100 flex items-center justify-center mx-auto mb-4">
                    <XCircle className="h-9 w-9 text-rose-600" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">
                    确认不续租
                  </h3>
                  <p className="text-slate-500 text-sm mt-2">
                    确认不续租后，请在合同到期前做好搬家准备，并按时与房东办理退房手续退还押金
                  </p>
                </div>
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 mb-5">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5 shrink-0" />
                    <div className="text-sm text-amber-800">
                      <p className="font-medium">温馨提示</p>
                      <p className="mt-1 text-amber-700">
                        请保持房屋设施完好，如有损坏可能会从押金中扣除维修费用
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => setShowConfirmModal(null)}
                    className="flex-1"
                  >
                    再想想
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => handleUpdateStatus('confirmed_no_renew')}
                    className="flex-1"
                  >
                    确认不续租
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
