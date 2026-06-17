import { useState, useMemo } from 'react';
import {
  Wrench,
  Home,
  User,
  Clock,
  Phone,
  FileText,
  AlertCircle,
  CheckCircle2,
  Play,
  XCircle,
  ChevronRight,
  Hammer,
  Zap,
  Building,
  HelpCircle,
  Circle,
} from 'lucide-react';
import {
  Card,
  CardContent,
} from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Textarea } from '@/components/ui/Textarea';
import { Badge } from '@/components/ui/Badge';
import {
  RepairStatusBadge,
  RepairUrgencyBadge,
} from '@/components/features/StatusBadge';
import { useBusinessStore } from '@/store/businessStore';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import {
  formatCurrency,
  formatDateTime,
  formatDate,
  cn,
  repairTypeLabels,
  repairStatusLabels,
} from '@/utils/formatters';
import type { Repair, RepairStatus, Property, Tenant } from '@/types';

type TabKey = 'all' | 'pending' | 'accepted' | 'in_progress' | 'completed';

const repairTypeIcons: Record<string, typeof Wrench> = {
  plumbing: Wrench,
  electrical: Zap,
  appliance: Hammer,
  structure: Building,
  other: HelpCircle,
};

const repairTypeIconColors: Record<string, string> = {
  plumbing: 'bg-sky-100 text-sky-600',
  electrical: 'bg-amber-100 text-amber-600',
  appliance: 'bg-violet-100 text-violet-600',
  structure: 'bg-rose-100 text-rose-600',
  other: 'bg-slate-100 text-slate-600',
};

const statusOrder: RepairStatus[] = ['pending', 'accepted', 'in_progress', 'completed', 'closed'];

const statusStepIcons: Record<RepairStatus, typeof Circle> = {
  pending: AlertCircle,
  accepted: CheckCircle2,
  in_progress: Play,
  completed: CheckCircle2,
  closed: XCircle,
};

interface RepairTimelineProps {
  repair: Repair;
}

function RepairTimeline({ repair }: RepairTimelineProps) {
  const currentIndex = statusOrder.indexOf(repair.status);

  return (
    <div className="relative">
      <div className="space-y-5">
        {repair.timeline.map((item, index) => {
          const stepIndex = statusOrder.indexOf(item.status);
          const isCompleted = stepIndex <= currentIndex;
          const isCurrent = stepIndex === currentIndex;
          const StepIcon = statusStepIcons[item.status] || Circle;

          return (
            <div key={index} className="relative flex gap-4">
              <div className="relative flex flex-col items-center">
                <div
                  className={cn(
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition-all',
                    isCompleted
                      ? 'border-teal-500 bg-teal-500 text-white'
                      : 'border-slate-200 bg-white text-slate-400'
                  )}
                >
                  <StepIcon className="h-4 w-4" />
                </div>
                {index < repair.timeline.length - 1 && (
                  <div
                    className={cn(
                      'absolute top-9 h-[calc(100%+0.75rem)] w-0.5 -bottom-4',
                      stepIndex < currentIndex
                        ? 'bg-teal-500'
                        : 'bg-slate-200'
                    )}
                  />
                )}
              </div>
              <div className="flex-1 pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      'font-medium',
                      isCompleted ? 'text-slate-900' : 'text-slate-500'
                    )}
                  >
                    {repairStatusLabels[item.status]}
                  </span>
                  {isCurrent && (
                    <Badge variant="info" className="text-[10px]">
                      当前
                    </Badge>
                  )}
                </div>
                {item.remark && (
                  <p className="mt-1 text-sm text-slate-600">{item.remark}</p>
                )}
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatDateTime(item.time)}
                  </span>
                  {item.operator && (
                    <span className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {item.operator}
                      {item.operatorRole === 'landlord' ? '（房东）' : '（租客）'}
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Repairs() {
  const { userId, user, getTenantById } = useAuthStore();
  const {
    getRepairsByLandlord,
    getPropertyById,
    updateRepairStatus,
  } = useBusinessStore();
  const { success } = useNotificationStore();

  const [activeTab, setActiveTab] = useState<TabKey>('all');
  const [selectedRepair, setSelectedRepair] = useState<Repair | null>(null);
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [currentAction, setCurrentAction] = useState<
    'accept' | 'start' | 'complete' | 'close' | null
  >(null);
  const [actionRemark, setActionRemark] = useState('');
  const [actionCost, setActionCost] = useState('');

  const allRepairs = useMemo(() => {
    if (!userId) return [];
    return getRepairsByLandlord(userId);
  }, [userId, getRepairsByLandlord]);

  const filteredRepairs = useMemo(() => {
    if (activeTab === 'all') return allRepairs;
    return allRepairs.filter((r) => r.status === activeTab);
  }, [allRepairs, activeTab]);

  const tabCounts = useMemo(() => {
    return {
      all: allRepairs.length,
      pending: allRepairs.filter((r) => r.status === 'pending').length,
      accepted: allRepairs.filter((r) => r.status === 'accepted').length,
      in_progress: allRepairs.filter((r) => r.status === 'in_progress').length,
      completed: allRepairs.filter((r) => r.status === 'completed').length,
    };
  }, [allRepairs]);

  const hasHighUrgencyPending = useMemo(() => {
    return allRepairs.some(
      (r) => r.status === 'pending' && r.urgency === 'high'
    );
  }, [allRepairs]);

  const openActionModal = (action: typeof currentAction) => {
    setCurrentAction(action);
    setActionRemark('');
    setActionCost('');
    setActionModalOpen(true);
  };

  const handleActionConfirm = () => {
    if (!selectedRepair || !currentAction || !user) return;

    const statusMap: Record<Exclude<typeof currentAction, null>, RepairStatus> = {
      accept: 'accepted',
      start: 'in_progress',
      complete: 'completed',
      close: 'closed',
    };

    const status = statusMap[currentAction];
    const remarkMap: Record<Exclude<typeof currentAction, null>, string> = {
      accept: actionRemark || '房东已受理报修',
      start: actionRemark || '开始处理报修',
      complete:
        (actionCost ? `维修费用：¥${parseFloat(actionCost).toFixed(2)}。` : '') +
        (actionRemark || '维修已完成'),
      close: actionRemark || '工单已关闭',
    };

    updateRepairStatus(
      selectedRepair.id,
      status,
      remarkMap[currentAction],
      user.name,
      'landlord'
    );

    const messages: Record<Exclude<typeof currentAction, null>, string> = {
      accept: '报修已受理',
      start: '已开始处理',
      complete: `维修已完成${actionCost ? `，费用 ¥${parseFloat(actionCost).toFixed(2)}` : ''}`,
      close: '工单已关闭',
    };
    success('操作成功', messages[currentAction]);

    setActionModalOpen(false);
    setCurrentAction(null);

    setSelectedRepair((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        status,
        timeline: [
          ...prev.timeline,
          {
            status,
            remark: remarkMap[currentAction],
            time: new Date().toISOString(),
            operator: user.name,
            operatorRole: 'landlord',
          },
        ],
      };
    });
  };

  const tabs: { key: TabKey; label: string; showDot?: boolean }[] = [
    { key: 'all', label: '全部' },
    { key: 'pending', label: '待受理', showDot: hasHighUrgencyPending },
    { key: 'accepted', label: '处理中' },
    { key: 'in_progress', label: '维修中' },
    { key: 'completed', label: '已完成' },
  ];

  const actionButtonLabel = {
    accept: '受理报修',
    start: '开始处理',
    complete: '处理完成',
    close: '关闭工单',
  } as const;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">报修管理</h1>
        <p className="mt-1 text-sm text-slate-500">查看和处理所有租客报修工单</p>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-xl bg-white p-1.5 shadow-sm border border-slate-200/60">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all',
              activeTab === tab.key
                ? 'bg-teal-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            )}
          >
            {tab.label}
            <span
              className={cn(
                'inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10px] font-semibold',
                activeTab === tab.key
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 text-slate-600'
              )}
            >
              {tabCounts[tab.key]}
            </span>
            {tab.showDot && (
              <span className="absolute -right-0.5 -top-0.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-500" />
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-2 overflow-hidden">
          <div className="border-b border-slate-100 px-4 py-3 bg-slate-50/50">
            <h3 className="font-semibold text-slate-900">
              报修列表
              <span className="ml-2 text-sm font-normal text-slate-500">
                共 {filteredRepairs.length} 条
              </span>
            </h3>
          </div>
          <div className="max-h-[calc(100vh-280px)] overflow-y-auto">
            {filteredRepairs.length === 0 ? (
              <div className="py-16 text-center text-slate-500">
                <Wrench className="mx-auto mb-3 h-12 w-12 text-slate-300" />
                <p>暂无报修记录</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredRepairs.map((repair) => {
                  const property = getPropertyById(repair.propertyId);
                  const tenant = getTenantById(repair.tenantId);
                  const TypeIcon = repairTypeIcons[repair.type] || Wrench;
                  const isSelected = selectedRepair?.id === repair.id;

                  return (
                    <div
                      key={repair.id}
                      onClick={() => setSelectedRepair(repair)}
                      className={cn(
                        'relative cursor-pointer px-4 py-4 transition-all',
                        isSelected
                          ? 'bg-teal-50/70 border-l-4 border-l-teal-500'
                          : 'hover:bg-slate-50 border-l-4 border-l-transparent'
                      )}
                    >
                      {repair.urgency === 'high' && (
                        <span className="absolute top-3 right-3">
                          <Badge variant="danger" className="text-[10px]">
                            紧急
                          </Badge>
                        </span>
                      )}
                      <div className="flex items-start gap-3 pr-16">
                        <div
                          className={cn(
                            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                            repairTypeIconColors[repair.type] ||
                              'bg-slate-100 text-slate-600'
                          )}
                        >
                          <TypeIcon className="h-5 w-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium text-slate-900 truncate">
                              {repair.title}
                            </h4>
                          </div>
                          <div className="mt-1.5 space-y-1">
                            <div className="flex items-center gap-1 text-xs text-slate-500">
                              <Home className="h-3 w-3 shrink-0" />
                              <span className="truncate">
                                {property?.address || '未知房源'}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-slate-500">
                              <User className="h-3 w-3 shrink-0" />
                              <span>{tenant?.name || '未知租客'}</span>
                              <span className="mx-1">·</span>
                              <Clock className="h-3 w-3 shrink-0" />
                              <span>{formatDate(repair.createdAt, 'short')}</span>
                            </div>
                          </div>
                          <div className="mt-2 flex items-center gap-2">
                            <RepairStatusBadge status={repair.status} />
                            {repair.urgency && repair.urgency !== 'low' && (
                              <RepairUrgencyBadge status={repair.urgency} />
                            )}
                          </div>
                        </div>
                      </div>
                      {isSelected && (
                        <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-teal-500" />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </Card>

        <Card className="lg:col-span-3 overflow-hidden">
          {selectedRepair ? (
            <RepairDetailContent
              repair={selectedRepair}
              getPropertyById={getPropertyById}
              getTenantById={getTenantById}
              onAction={openActionModal}
            />
          ) : (
            <div className="flex h-[calc(100vh-280px)] items-center justify-center text-slate-500">
              <div className="text-center">
                <FileText className="mx-auto mb-3 h-16 w-16 text-slate-200" />
                <p className="text-sm">选择左侧工单查看详情</p>
              </div>
            </div>
          )}
        </Card>
      </div>

      <Modal
        open={actionModalOpen}
        onClose={() => {
          setActionModalOpen(false);
          setCurrentAction(null);
        }}
        className="max-w-md"
      >
        <ModalHeader>
          <h2 className="text-lg font-bold text-slate-900">
            {currentAction && actionButtonLabel[currentAction]}
          </h2>
          <p className="text-sm text-slate-500">
            {selectedRepair?.title}
          </p>
        </ModalHeader>

        <ModalBody className="space-y-4">
          <div className="space-y-1.5">
            <Label>
              {currentAction === 'complete' ? '处理说明' : '处理备注'}
              <span className="text-slate-400 font-normal ml-1">(选填)</span>
            </Label>
            <Textarea
              value={actionRemark}
              onChange={(e) => setActionRemark(e.target.value)}
              placeholder={
                currentAction === 'complete'
                  ? '请描述维修情况...'
                  : currentAction === 'accept'
                  ? '如：预计何时上门...'
                  : '请输入备注信息...'
              }
              rows={3}
            />
          </div>

          {currentAction === 'complete' && (
            <div className="space-y-1.5">
              <Label>
                维修费用 (¥)
                <span className="text-slate-400 font-normal ml-1">(选填)</span>
              </Label>
              <Input
                type="number"
                value={actionCost}
                onChange={(e) => setActionCost(e.target.value)}
                placeholder="0.00"
              />
              <p className="text-xs text-slate-400">
                如产生费用，可选择从押金中扣除
              </p>
            </div>
          )}
        </ModalBody>

        <ModalFooter>
          <Button
            variant="secondary"
            onClick={() => {
              setActionModalOpen(false);
              setCurrentAction(null);
            }}
          >
            取消
          </Button>
          <Button variant="primary" onClick={handleActionConfirm}>
            确认
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}

interface RepairDetailContentProps {
  repair: Repair;
  getPropertyById: (id: string) => Property | undefined;
  getTenantById: (id: string) => Tenant | undefined;
  onAction: (action: 'accept' | 'start' | 'complete' | 'close') => void;
}

function RepairDetailContent({
  repair,
  getPropertyById,
  getTenantById,
  onAction,
}: RepairDetailContentProps) {
  const property = getPropertyById(repair.propertyId);
  const tenant = getTenantById(repair.tenantId);
  const TypeIcon = repairTypeIcons[repair.type] || Wrench;

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-slate-100 px-6 py-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div
              className={cn(
                'flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl',
                repairTypeIconColors[repair.type] || 'bg-slate-100 text-slate-600'
              )}
            >
              <TypeIcon className="h-7 w-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-slate-900">
                  {repair.title}
                </h2>
                {repair.urgency && (
                  <RepairUrgencyBadge status={repair.urgency} />
                )}
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <RepairStatusBadge status={repair.status} />
                <Badge variant="default">
                  {repairTypeLabels[repair.type] || repair.type}
                </Badge>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {repair.status === 'pending' && (
              <Button variant="primary" onClick={() => onAction('accept')}>
                <CheckCircle2 className="h-4 w-4" />
                受理报修
              </Button>
            )}
            {repair.status === 'accepted' && (
              <Button variant="primary" onClick={() => onAction('start')}>
                <Play className="h-4 w-4" />
                开始处理
              </Button>
            )}
            {repair.status === 'in_progress' && (
              <Button variant="primary" onClick={() => onAction('complete')}>
                <CheckCircle2 className="h-4 w-4" />
                处理完成
              </Button>
            )}
            {repair.status === 'completed' && (
              <Button variant="secondary" onClick={() => onAction('close')}>
                <XCircle className="h-4 w-4" />
                关闭工单
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="space-y-6 px-6 py-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Home className="h-3.5 w-3.5" />
                房源地址
              </div>
              <div className="mt-1 font-medium text-slate-900 text-sm">
                {property?.address || '—'}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <User className="h-3.5 w-3.5" />
                报修人
              </div>
              <div className="mt-1 font-medium text-slate-900 text-sm">
                {tenant?.name || '—'}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Clock className="h-3.5 w-3.5" />
                报修时间
              </div>
              <div className="mt-1 font-medium text-slate-900 text-sm">
                {formatDateTime(repair.createdAt)}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Phone className="h-3.5 w-3.5" />
                联系电话
              </div>
              <div className="mt-1 font-medium text-slate-900 text-sm">
                {tenant?.phone || '—'}
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-slate-900">问题描述</h3>
            <div className="rounded-xl border border-slate-200/80 bg-white p-4 text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
              {repair.description || '无描述'}
            </div>
          </div>

          {repair.cost !== undefined && repair.cost > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-semibold text-slate-900">费用信息</h3>
              <div className="flex items-center gap-4 rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                <div className="text-2xl font-bold text-amber-700">
                  {formatCurrency(repair.cost)}
                </div>
                <Badge variant="warning">维修费用</Badge>
              </div>
            </div>
          )}

          <div>
            <h3 className="mb-3 text-sm font-semibold text-slate-900">处理时间线</h3>
            <div className="rounded-xl border border-slate-200/80 bg-white p-5">
              <RepairTimeline repair={repair} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
