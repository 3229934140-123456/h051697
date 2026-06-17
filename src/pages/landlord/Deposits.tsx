import { useState, useMemo } from 'react';
import {
  Wallet,
  ArrowLeftRight,
  Shield,
  Home,
  Calendar,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { Button } from '@/components/ui/Button';
import { Modal, ModalHeader, ModalBody, ModalFooter } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Textarea } from '@/components/ui/Textarea';
import { Badge } from '@/components/ui/Badge';
import { DepositStatusBadge } from '@/components/features/StatusBadge';
import { useBusinessStore } from '@/store/businessStore';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import { calculateDepositRefund } from '@/utils/calculator';
import {
  formatCurrency,
  formatDate,
  getDaysBetween,
  cn,
} from '@/utils/formatters';
import type { Deposit, DeductionItem } from '@/types';

interface SettlementForm {
  lastRent: string;
  waterFee: string;
  electricFee: string;
  gasFee: string;
  other1Name: string;
  other1Amount: string;
  other2Name: string;
  other2Amount: string;
  deductions: DeductionItem[];
}

export default function Deposits() {
  const { userId, getTenantById } = useAuthStore();
  const {
    getDepositsByLandlord,
    getPropertyById,
    getContractByProperty,
    refundDeposit,
    updateContract,
    updateProperty,
  } = useBusinessStore();
  const { success, error } = useNotificationStore();

  const [selectedDeposit, setSelectedDeposit] = useState<Deposit | null>(null);
  const [settlementModalOpen, setSettlementModalOpen] = useState(false);
  const [settlementForm, setSettlementForm] = useState<SettlementForm>({
    lastRent: '',
    waterFee: '',
    electricFee: '',
    gasFee: '',
    other1Name: '',
    other1Amount: '',
    other2Name: '',
    other2Amount: '',
    deductions: [],
  });

  const deposits = useMemo(() => {
    if (!userId) return [];
    return getDepositsByLandlord(userId);
  }, [userId, getDepositsByLandlord]);

  const stats = useMemo(() => {
    const totalHeld = deposits
      .filter((d) => d.status === 'held')
      .reduce((sum, d) => sum + d.amount, 0);
    const totalRefunded = deposits
      .filter((d) => d.status === 'refunded' || d.status === 'partially_refunded')
      .reduce((sum, d) => sum + (d.refundAmount || 0), 0);
    const totalDeducted = deposits
      .filter((d) => d.status === 'refunded' || d.status === 'partially_refunded')
      .reduce((sum, d) => sum + d.deductions.reduce((s, i) => s + i.amount, 0), 0);
    const currentHeld = deposits
      .filter((d) => d.status === 'held')
      .reduce((sum, d) => sum + d.amount, 0);

    return { totalHeld, totalRefunded, totalDeducted, currentHeld };
  }, [deposits]);

  const openSettlementModal = (deposit: Deposit) => {
    const property = getPropertyById(deposit.propertyId);
    const contract = getContractByProperty(deposit.propertyId);

    setSelectedDeposit(deposit);
    setSettlementForm({
      lastRent: property ? String(property.rentAmount) : '',
      waterFee: '',
      electricFee: '',
      gasFee: '',
      other1Name: '',
      other1Amount: '',
      other2Name: '',
      other2Amount: '',
      deductions: [],
    });
    setSettlementModalOpen(true);
  };

  const settlementResult = useMemo(() => {
    if (!selectedDeposit) return null;

    const lastRent = parseFloat(settlementForm.lastRent) || 0;
    const waterFee = parseFloat(settlementForm.waterFee) || 0;
    const electricFee = parseFloat(settlementForm.electricFee) || 0;
    const gasFee = parseFloat(settlementForm.gasFee) || 0;
    const other1Amount = parseFloat(settlementForm.other1Amount) || 0;
    const other2Amount = parseFloat(settlementForm.other2Amount) || 0;

    const unpaidFees = lastRent + waterFee + electricFee + gasFee + other1Amount + other2Amount;

    const validDeductions = settlementForm.deductions.filter(
      (d) => d.name.trim() && d.amount > 0
    );
    const deductionTotal = validDeductions.reduce((sum, d) => sum + d.amount, 0);

    const allDeductions = [
      ...(unpaidFees > 0 ? [{ name: '应付未付费用', amount: unpaidFees, reason: '' }] : []),
      ...validDeductions,
    ];

    const { totalDeductions, refundAmount } = calculateDepositRefund(
      selectedDeposit.amount,
      allDeductions
    );

    return {
      unpaidFees,
      deductionTotal,
      totalDeductions,
      refundAmount,
      shortfall: Math.max(0, totalDeductions - selectedDeposit.amount),
    };
  }, [selectedDeposit, settlementForm]);

  const addDeduction = () => {
    setSettlementForm((prev) => ({
      ...prev,
      deductions: [...prev.deductions, { name: '', amount: 0, reason: '' }],
    }));
  };

  const updateDeduction = (index: number, field: keyof DeductionItem, value: string | number) => {
    setSettlementForm((prev) => ({
      ...prev,
      deductions: prev.deductions.map((d, i) =>
        i === index ? { ...d, [field]: value } : d
      ),
    }));
  };

  const removeDeduction = (index: number) => {
    setSettlementForm((prev) => ({
      ...prev,
      deductions: prev.deductions.filter((_, i) => i !== index),
    }));
  };

  const handleConfirmSettlement = () => {
    if (!selectedDeposit || !settlementResult) return;

    const lastRent = parseFloat(settlementForm.lastRent) || 0;
    const waterFee = parseFloat(settlementForm.waterFee) || 0;
    const electricFee = parseFloat(settlementForm.electricFee) || 0;
    const gasFee = parseFloat(settlementForm.gasFee) || 0;
    const other1Amount = parseFloat(settlementForm.other1Amount) || 0;
    const other2Amount = parseFloat(settlementForm.other2Amount) || 0;

    const unpaidFees = lastRent + waterFee + electricFee + gasFee + other1Amount + other2Amount;
    const validDeductions = settlementForm.deductions.filter(
      (d) => d.name.trim() && d.amount > 0
    );

    const allDeductions: DeductionItem[] = [];
    if (unpaidFees > 0) {
      allDeductions.push({
        name: '最后一期费用',
        amount: unpaidFees,
        reason: [
          lastRent > 0 && `房租¥${lastRent.toFixed(2)}`,
          waterFee > 0 && `水费¥${waterFee.toFixed(2)}`,
          electricFee > 0 && `电费¥${electricFee.toFixed(2)}`,
          gasFee > 0 && `燃气费¥${gasFee.toFixed(2)}`,
          other1Amount > 0 && `${settlementForm.other1Name}¥${other1Amount.toFixed(2)}`,
          other2Amount > 0 && `${settlementForm.other2Name}¥${other2Amount.toFixed(2)}`,
        ]
          .filter(Boolean)
          .join('，'),
      });
    }
    allDeductions.push(...validDeductions);

    const { refundAmount, totalDeductions } = refundDeposit(
      selectedDeposit.id,
      allDeductions,
      '退房结算'
    );

    const contract = getContractByProperty(selectedDeposit.propertyId);
    if (contract) {
      updateContract(contract.id, { status: 'terminated' });
    }
    updateProperty(selectedDeposit.propertyId, {
      status: 'vacant',
      tenantId: undefined,
    });

    if (settlementResult.shortfall > 0) {
      success(
        '结算完成',
        `押金已抵扣，租客需补缴 ¥${settlementResult.shortfall.toFixed(2)}`
      );
    } else {
      success(
        '结算完成',
        `应退还押金 ¥${refundAmount.toFixed(2)}，扣款合计 ¥${totalDeductions.toFixed(2)}`
      );
    }

    setSettlementModalOpen(false);
    setSelectedDeposit(null);
  };

  const isContractExpired = (deposit: Deposit) => {
    const contract = getContractByProperty(deposit.propertyId);
    if (!contract) return false;
    return new Date(contract.endDate) < new Date();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">押金管理</h1>
        <p className="mt-1 text-sm text-slate-500">管理所有在租房源的押金及退房结算</p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <StatCard
          title="押金总额"
          value={formatCurrency(stats.totalHeld)}
          icon={Wallet}
          description="所有保管中状态押金合计"
          iconClassName="bg-teal-50 text-teal-600"
        />
        <StatCard
          title="已退金额"
          value={formatCurrency(stats.totalRefunded)}
          icon={ArrowLeftRight}
          description="历史累计退还押金"
          iconClassName="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="当前持有"
          value={formatCurrency(stats.currentHeld)}
          icon={Shield}
          description={`${deposits.filter((d) => d.status === 'held').length} 套在租房源押金`}
          iconClassName="bg-sky-50 text-sky-600"
        />
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">押金明细</h2>

        {deposits.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center text-slate-500">
              <Shield className="mx-auto mb-3 h-12 w-12 text-slate-300" />
              <p>暂无押金记录</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {deposits.map((deposit) => {
              const property = getPropertyById(deposit.propertyId);
              const contract = getContractByProperty(deposit.propertyId);
              const tenant = getTenantById(deposit.tenantId);
              const isRefunded = deposit.status !== 'held';
              const contractExpired = isContractExpired(deposit);

              const totalDays = contract
                ? getDaysBetween(contract.startDate, contract.endDate)
                : 0;
              const elapsedDays = contract
                ? Math.min(
                    totalDays,
                    getDaysBetween(
                      contract.startDate,
                      isRefunded
                        ? deposit.refundDate || new Date().toISOString()
                        : new Date().toISOString()
                    )
                  )
                : 0;
              const progressPercent = totalDays > 0 ? (elapsedDays / totalDays) * 100 : 0;

              return (
                <Card
                  key={deposit.id}
                  className={cn(
                    'transition-all',
                    isRefunded && 'opacity-60 bg-slate-50'
                  )}
                >
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                          <Home className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <CardTitle className="text-base">
                              {property?.address || '未知房源'}
                            </CardTitle>
                            {tenant && (
                              <Badge variant="info" className="font-normal">
                                租客：{tenant.name}
                              </Badge>
                            )}
                            <DepositStatusBadge status={deposit.status} />
                          </div>
                          {contract && (
                            <div className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                              <Calendar className="h-3 w-3" />
                              <span>
                                {formatDate(contract.startDate, 'short')} ~{' '}
                                {formatDate(contract.endDate, 'short')}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-slate-900">
                          {formatCurrency(deposit.amount)}
                        </div>
                        {isRefunded && (
                          <div className="mt-0.5 text-xs text-slate-500">
                            实退 {formatCurrency(deposit.refundAmount || 0)}
                          </div>
                        )}
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <div>
                      <div className="mb-1.5 flex justify-between text-xs text-slate-500">
                        <span>
                          合同进度：{elapsedDays}/{totalDays} 天
                        </span>
                        <span>{progressPercent.toFixed(0)}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={cn(
                            'h-full rounded-full bg-gradient-to-r transition-all duration-500',
                            progressPercent >= 100
                              ? 'from-emerald-400 to-emerald-600'
                              : progressPercent >= 70
                              ? 'from-teal-400 to-emerald-500'
                              : progressPercent >= 40
                              ? 'from-sky-400 to-teal-500'
                              : 'from-sky-300 to-sky-500'
                          )}
                          style={{ width: `${Math.min(100, progressPercent)}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap items-center gap-2">
                        {contractExpired && !isRefunded && (
                          <Badge variant="warning">
                            <AlertTriangle className="mr-1 h-3 w-3" />
                            合同已到期
                          </Badge>
                        )}
                        {isRefunded && deposit.refundDate && (
                          <span className="text-xs text-slate-500">
                            结算日期：{formatDate(deposit.refundDate, 'short')}
                          </span>
                        )}
                      </div>
                      {!isRefunded && (
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => openSettlementModal(deposit)}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          退房结算
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        open={settlementModalOpen}
        onClose={() => setSettlementModalOpen(false)}
        className="max-w-3xl max-h-[90vh] overflow-y-auto"
      >
        {selectedDeposit && settlementResult && (
          <>
            <ModalHeader>
              <h2 className="text-xl font-bold text-slate-900">
                退房结算 - {getPropertyById(selectedDeposit.propertyId)?.address}
              </h2>
              <p className="text-sm text-slate-500">
                租客：{getTenantById(selectedDeposit.tenantId)?.name}
              </p>
            </ModalHeader>

            <ModalBody className="space-y-6">
              <div className="rounded-xl border border-teal-100 bg-teal-50/50 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm text-teal-700">押金总额</div>
                    <div className="text-2xl font-bold text-teal-800">
                      {formatCurrency(selectedDeposit.amount)}
                    </div>
                  </div>
                  {isContractExpired(selectedDeposit) ? (
                    <Badge variant="warning" className="text-xs">
                      <AlertTriangle className="mr-1 h-3 w-3" />
                      合同已到期
                    </Badge>
                  ) : (
                    <Badge variant="danger" className="text-xs">
                      <AlertTriangle className="mr-1 h-3 w-3" />
                      提前解约
                    </Badge>
                  )}
                </div>
              </div>

              <div>
                <h3 className="mb-3 text-sm font-semibold text-slate-900">
                  最终费用清算
                </h3>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>最后一期房租 (¥)</Label>
                    <Input
                      type="number"
                      value={settlementForm.lastRent}
                      onChange={(e) =>
                        setSettlementForm((p) => ({ ...p, lastRent: e.target.value }))
                      }
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>本期水费 (¥)</Label>
                    <Input
                      type="number"
                      value={settlementForm.waterFee}
                      onChange={(e) =>
                        setSettlementForm((p) => ({ ...p, waterFee: e.target.value }))
                      }
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>本期电费 (¥)</Label>
                    <Input
                      type="number"
                      value={settlementForm.electricFee}
                      onChange={(e) =>
                        setSettlementForm((p) => ({ ...p, electricFee: e.target.value }))
                      }
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>本期燃气费 (¥)</Label>
                    <Input
                      type="number"
                      value={settlementForm.gasFee}
                      onChange={(e) =>
                        setSettlementForm((p) => ({ ...p, gasFee: e.target.value }))
                      }
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>自定义1 - 名称</Label>
                    <Input
                      value={settlementForm.other1Name}
                      onChange={(e) =>
                        setSettlementForm((p) => ({ ...p, other1Name: e.target.value }))
                      }
                      placeholder="如：损坏赔偿、清洁费等"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>自定义1 - 金额 (¥)</Label>
                    <Input
                      type="number"
                      value={settlementForm.other1Amount}
                      onChange={(e) =>
                        setSettlementForm((p) => ({ ...p, other1Amount: e.target.value }))
                      }
                      placeholder="0.00"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>自定义2 - 名称</Label>
                    <Input
                      value={settlementForm.other2Name}
                      onChange={(e) =>
                        setSettlementForm((p) => ({ ...p, other2Name: e.target.value }))
                      }
                      placeholder="选填"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>自定义2 - 金额 (¥)</Label>
                    <Input
                      type="number"
                      value={settlementForm.other2Amount}
                      onChange={(e) =>
                        setSettlementForm((p) => ({ ...p, other2Amount: e.target.value }))
                      }
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>

              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900">额外扣款项</h3>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={addDeduction}
                  >
                    <Plus className="h-4 w-4" />
                    添加扣款项
                  </Button>
                </div>

                {settlementForm.deductions.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-sm text-slate-400">
                    暂无额外扣款项，点击上方按钮添加
                  </div>
                ) : (
                  <div className="space-y-3">
                    {settlementForm.deductions.map((ded, index) => (
                      <div
                        key={index}
                        className="grid grid-cols-12 gap-2 items-start rounded-xl border border-slate-200 p-3"
                      >
                        <div className="col-span-12 space-y-1.5 md:col-span-4">
                          <Label className="text-xs">项目名称</Label>
                          <Input
                            value={ded.name}
                            onChange={(e) =>
                              updateDeduction(index, 'name', e.target.value)
                            }
                            placeholder="如：墙面损坏"
                            className="h-9"
                          />
                        </div>
                        <div className="col-span-12 space-y-1.5 md:col-span-3">
                          <Label className="text-xs">金额 (¥)</Label>
                          <Input
                            type="number"
                            value={ded.amount || ''}
                            onChange={(e) =>
                              updateDeduction(
                                index,
                                'amount',
                                parseFloat(e.target.value) || 0
                              )
                            }
                            placeholder="0.00"
                            className="h-9"
                          />
                        </div>
                        <div className="col-span-12 space-y-1.5 md:col-span-4">
                          <Label className="text-xs">原因备注</Label>
                          <Input
                            value={ded.reason}
                            onChange={(e) =>
                              updateDeduction(index, 'reason', e.target.value)
                            }
                            placeholder="选填"
                            className="h-9"
                          />
                        </div>
                        <div className="col-span-12 flex md:col-span-1 md:justify-end md:pt-5">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeDeduction(index)}
                            className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
                <h3 className="mb-1 text-sm font-semibold text-slate-900">结算结果</h3>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">押金总额</span>
                  <span className="font-medium text-slate-900">
                    {formatCurrency(selectedDeposit.amount)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">- 应付未付费用合计</span>
                  <span className="font-medium text-amber-700">
                    - {formatCurrency(settlementResult.unpaidFees)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">- 额外扣款合计</span>
                  <span className="font-medium text-amber-700">
                    - {formatCurrency(settlementResult.deductionTotal)}
                  </span>
                </div>
                <div className="my-2 border-t border-slate-200" />
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-medium text-slate-700">
                    {settlementResult.shortfall > 0 ? '需补缴金额' : '实际退还金额'}
                  </span>
                  <span
                    className={cn(
                      'text-2xl font-bold',
                      settlementResult.shortfall > 0
                        ? 'text-rose-600'
                        : 'text-emerald-600'
                    )}
                  >
                    {settlementResult.shortfall > 0
                      ? formatCurrency(settlementResult.shortfall)
                      : formatCurrency(settlementResult.refundAmount)}
                  </span>
                </div>
              </div>
            </ModalBody>

            <ModalFooter>
              <Button
                variant="secondary"
                onClick={() => setSettlementModalOpen(false)}
              >
                取消
              </Button>
              <Button variant="primary" onClick={handleConfirmSettlement}>
                确认结算
              </Button>
            </ModalFooter>
          </>
        )}
      </Modal>
    </div>
  );
}
