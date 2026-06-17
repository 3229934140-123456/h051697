import React, { useState, useMemo } from 'react';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  Input,
  Label,
  Select,
  SelectOption,
} from '@/components/ui';
import { BillStatusBadge } from '@/components/features/StatusBadge';
import { useBusinessStore } from '@/store/businessStore';
import { useNotificationStore } from '@/store/notificationStore';
import { useAuthStore } from '@/store/authStore';
import {
  formatCurrency,
  formatDate,
  getCurrentMonthStr,
  getPrevMonthStr,
  cn,
} from '@/utils/formatters';
import { calculateFees } from '@/utils/calculator';
import { MeterReading, Property } from '@/types';

interface StepProps {
  current: number;
  total: number;
  labels: string[];
}

const Stepper: React.FC<StepProps> = ({ current, total, labels }) => {
  return (
    <div className="flex items-center justify-between mb-8">
      {Array.from({ length: total }).map((_, idx) => (
        <React.Fragment key={idx}>
          <div className="flex flex-col items-center flex-1">
            <div
              className={cn(
                'w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-all duration-300',
                idx < current
                  ? 'bg-teal-600 border-teal-600 text-white'
                  : idx === current
                  ? 'bg-white border-teal-600 text-teal-600 ring-4 ring-teal-100'
                  : 'bg-white border-slate-200 text-slate-400'
              )}
            >
              {idx < current ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                idx + 1
              )}
            </div>
            <span
              className={cn(
                'mt-2 text-xs font-medium text-center',
                idx <= current ? 'text-slate-900' : 'text-slate-400'
              )}
            >
              {labels[idx]}
            </span>
          </div>
          {idx < total - 1 && (
            <div
              className={cn(
                'flex-1 h-0.5 -mt-6 mx-2 max-w-[80px]',
                idx < current ? 'bg-teal-600' : 'bg-slate-200'
              )}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
};

const Metering: React.FC = () => {
  const { userId, getTenantById } = useAuthStore();
  const {
    properties,
    getPropertiesByLandlord,
    getLatestReadingByProperty,
    getReadingByPropertyAndMonth,
    getContractByProperty,
    addMeterReading,
    addBill,
  } = useBusinessStore();
  const { success, error } = useNotificationStore();

  const [step, setStep] = useState(1);
  const [propertyId, setPropertyId] = useState('');
  const [month, setMonth] = useState(getCurrentMonthStr());
  const [waterReading, setWaterReading] = useState('');
  const [electricReading, setElectricReading] = useState('');
  const [gasReading, setGasReading] = useState('');

  const availableProperties = useMemo(() => {
    if (!userId) return [];
    return getPropertiesByLandlord(userId).filter((p) => p.status !== 'vacant');
  }, [userId, properties]);

  const selectedProperty = useMemo(
    () => properties.find((p) => p.id === propertyId),
    [properties, propertyId]
  );

  const contract = useMemo(
    () => (propertyId ? getContractByProperty(propertyId) : undefined),
    [propertyId, properties]
  );

  const tenant = useMemo(
    () => (contract?.tenantId ? getTenantById(contract.tenantId) : undefined),
    [contract]
  );

  const prevMonth = getPrevMonthStr(month);

  const prevReading = useMemo<MeterReading | undefined>(() => {
    if (!propertyId) return undefined;
    return getReadingByPropertyAndMonth(propertyId, prevMonth) || getLatestReadingByProperty(propertyId);
  }, [propertyId, prevMonth, properties]);

  const currentMonthReadingExists = useMemo(() => {
    if (!propertyId || !month) return false;
    return !!getReadingByPropertyAndMonth(propertyId, month);
  }, [propertyId, month, properties]);

  const prevWaterReading = prevReading ? prevReading.waterReading : 0;
  const prevElectricReading = prevReading ? prevReading.electricReading : 0;
  const prevGasReading = prevReading ? prevReading.gasReading : 0;

  const waterUsage = parseFloat(waterReading || '0') - prevWaterReading;
  const electricUsage = parseFloat(electricReading || '0') - prevElectricReading;
  const gasUsage = parseFloat(gasReading || '0') - prevGasReading;

  const waterAbnormal = waterUsage < 0 || waterUsage > 100;
  const electricAbnormal = electricUsage < 0 || electricUsage > 2000;
  const gasAbnormal = gasUsage < 0 || gasUsage > 200;

  const fees = useMemo(() => {
    if (!selectedProperty) return null;
    return calculateFees(
      {
        waterUsage: Math.max(0, waterUsage),
        electricUsage: Math.max(0, electricUsage),
        gasUsage: Math.max(0, gasUsage),
      },
      selectedProperty
    );
  }, [selectedProperty, waterUsage, electricUsage, gasUsage]);

  const canProceedStep1 = propertyId && month && !currentMonthReadingExists;
  const canProceedStep2 =
    parseFloat(waterReading || '0') >= prevWaterReading &&
    parseFloat(electricReading || '0') >= prevElectricReading &&
    parseFloat(gasReading || '0') >= prevGasReading;

  const handleNext = () => {
    if (step === 1 && !canProceedStep1) return;
    if (step === 2 && !canProceedStep2) return;
    if (step < 3) setStep(step + 1);
  };

  const handlePrev = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = () => {
    if (!selectedProperty || !contract) {
      error('提交失败', '房源或合同信息缺失');
      return;
    }
    try {
      addMeterReading({
        propertyId,
        month,
        waterReading: parseFloat(waterReading),
        electricReading: parseFloat(electricReading),
        gasReading: parseFloat(gasReading),
        prevWaterReading,
        prevElectricReading,
        prevGasReading,
      });

      if (fees) {
        addBill({
          propertyId,
          tenantId: contract.tenantId,
          month,
          rentFee: fees.rentFee,
          waterFee: fees.waterFee,
          electricFee: fees.electricFee,
          gasFee: fees.gasFee,
          propertyFee: fees.propertyFee,
          waterUsage: Math.max(0, waterUsage),
          electricUsage: Math.max(0, electricUsage),
          gasUsage: Math.max(0, gasUsage),
          totalAmount: fees.totalAmount,
        });
      }

      success('抄表完成', '账单草稿已生成，可前往账单中心推送');
      setTimeout(() => {
        setStep(1);
        setPropertyId('');
        setWaterReading('');
        setElectricReading('');
        setGasReading('');
      }, 1500);
    } catch (e) {
      error('提交失败', '请稍后重试');
    }
  };

  const stepLabels = ['选择房源月份', '录入本月读数', '确认费用明细'];

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">水电抄表</h1>
        <p className="text-sm text-slate-500 mt-1">三步完成抄表并生成月度账单</p>
      </div>

      <Stepper current={step} total={3} labels={stepLabels} />

      <Card>
        <CardHeader>
          <CardTitle>{stepLabels[step - 1]}</CardTitle>
        </CardHeader>
        <CardContent>
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <Label className="mb-1.5 block">选择房源</Label>
                <Select
                  value={propertyId}
                  onChange={(e) => {
                    setPropertyId(e.target.value);
                    setWaterReading('');
                    setElectricReading('');
                    setGasReading('');
                  }}
                >
                  <SelectOption value="">请选择房源（空置不可选）</SelectOption>
                  {availableProperties.map((p) => (
                    <SelectOption key={p.id} value={p.id}>
                      {p.address}
                      {p.building ? ` · ${p.building}${p.room ? '' : ''}` : ''}
                      {p.room ? ` · ${p.room}` : ''}
                    </SelectOption>
                  ))}
                </Select>
                {availableProperties.length === 0 && (
                  <p className="text-xs text-amber-600 mt-2">当前没有在租房源</p>
                )}
              </div>

              <div>
                <Label className="mb-1.5 block">抄表月份</Label>
                <Input
                  type="month"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                />
                {currentMonthReadingExists && (
                  <p className="text-xs text-rose-600 mt-2">该月份已存在抄表记录</p>
                )}
              </div>

              {selectedProperty && prevReading && (
                <div className="mt-6">
                  <Label className="mb-2 block text-slate-700 font-medium">
                    上月参考读数（{prevReading.month}）
                  </Label>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="rounded-xl bg-sky-50 p-4 border border-sky-100">
                      <div className="text-xs text-slate-500 mb-1">水表读数</div>
                      <div className="text-lg font-semibold text-slate-900">
                        {prevReading.waterReading}
                        <span className="text-xs text-slate-400 ml-1">吨</span>
                      </div>
                      <div className="text-xs text-sky-600 mt-1">
                        用量 +{prevReading.waterUsage}
                      </div>
                    </div>
                    <div className="rounded-xl bg-amber-50 p-4 border border-amber-100">
                      <div className="text-xs text-slate-500 mb-1">电表读数</div>
                      <div className="text-lg font-semibold text-slate-900">
                        {prevReading.electricReading}
                        <span className="text-xs text-slate-400 ml-1">度</span>
                      </div>
                      <div className="text-xs text-amber-600 mt-1">
                        用量 +{prevReading.electricUsage}
                      </div>
                    </div>
                    <div className="rounded-xl bg-violet-50 p-4 border border-violet-100">
                      <div className="text-xs text-slate-500 mb-1">燃气读数</div>
                      <div className="text-lg font-semibold text-slate-900">
                        {prevReading.gasReading}
                        <span className="text-xs text-slate-400 ml-1">m³</span>
                      </div>
                      <div className="text-xs text-violet-600 mt-1">
                        用量 +{prevReading.gasUsage}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {selectedProperty && !prevReading && (
                <div className="mt-6 rounded-xl bg-slate-50 p-4 border border-slate-200">
                  <p className="text-sm text-slate-500">暂无历史抄表记录，将作为首次抄表</p>
                </div>
              )}
            </div>
          )}

          {step === 2 && selectedProperty && (
            <div className="space-y-5">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label className="mb-1.5 block">
                    <span className="text-sky-600">💧</span> 水表（吨）
                  </Label>
                  <Input
                    value={waterReading}
                    onChange={(e) => setWaterReading(e.target.value)}
                    type="number"
                    step="0.01"
                    placeholder="当前读数"
                    className={waterAbnormal && waterReading ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : ''}
                  />
                  <div className="mt-2 rounded-lg bg-slate-50 px-3 py-2 border border-slate-100">
                    <div className="text-xs text-slate-400">上月读数</div>
                    <div className="text-sm font-medium text-slate-400">
                      {prevWaterReading}
                    </div>
                  </div>
                  <div
                    className={cn(
                      'mt-1.5 text-xs font-medium',
                      waterUsage < 0 && waterReading
                        ? 'text-rose-600'
                        : waterAbnormal && waterUsage > 0
                        ? 'text-rose-600'
                        : waterUsage === 0 && waterReading
                        ? 'text-slate-400'
                        : 'text-emerald-600'
                    )}
                  >
                    {waterReading
                      ? waterUsage < 0
                        ? '⚠ 读数不能小于上月'
                        : waterAbnormal && waterUsage > 0
                        ? `⚠ 用量异常：+${waterUsage.toFixed(2)}`
                        : waterUsage === 0
                        ? '用量 0（未使用）'
                        : `用量 +${waterUsage.toFixed(2)}`
                      : '请输入读数'}
                  </div>
                </div>

                <div>
                  <Label className="mb-1.5 block">
                    <span className="text-amber-600">⚡</span> 电表（度）
                  </Label>
                  <Input
                    value={electricReading}
                    onChange={(e) => setElectricReading(e.target.value)}
                    type="number"
                    step="0.01"
                    placeholder="当前读数"
                    className={electricAbnormal && electricReading ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : ''}
                  />
                  <div className="mt-2 rounded-lg bg-slate-50 px-3 py-2 border border-slate-100">
                    <div className="text-xs text-slate-400">上月读数</div>
                    <div className="text-sm font-medium text-slate-400">
                      {prevElectricReading}
                    </div>
                  </div>
                  <div
                    className={cn(
                      'mt-1.5 text-xs font-medium',
                      electricUsage < 0 && electricReading
                        ? 'text-rose-600'
                        : electricAbnormal && electricUsage > 0
                        ? 'text-rose-600'
                        : electricUsage === 0 && electricReading
                        ? 'text-slate-400'
                        : 'text-emerald-600'
                    )}
                  >
                    {electricReading
                      ? electricUsage < 0
                        ? '⚠ 读数不能小于上月'
                        : electricAbnormal && electricUsage > 0
                        ? `⚠ 用量异常：+${electricUsage.toFixed(2)}`
                        : electricUsage === 0
                        ? '用量 0（未使用）'
                        : `用量 +${electricUsage.toFixed(2)}`
                      : '请输入读数'}
                  </div>
                </div>

                <div>
                  <Label className="mb-1.5 block">
                    <span className="text-violet-600">🔥</span> 燃气（m³）
                  </Label>
                  <Input
                    value={gasReading}
                    onChange={(e) => setGasReading(e.target.value)}
                    type="number"
                    step="0.01"
                    placeholder="当前读数"
                    className={gasAbnormal && gasReading ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20' : ''}
                  />
                  <div className="mt-2 rounded-lg bg-slate-50 px-3 py-2 border border-slate-100">
                    <div className="text-xs text-slate-400">上月读数</div>
                    <div className="text-sm font-medium text-slate-400">
                      {prevGasReading}
                    </div>
                  </div>
                  <div
                    className={cn(
                      'mt-1.5 text-xs font-medium',
                      gasUsage < 0 && gasReading
                        ? 'text-rose-600'
                        : gasAbnormal && gasUsage > 0
                        ? 'text-rose-600'
                        : gasUsage === 0 && gasReading
                        ? 'text-slate-400'
                        : 'text-emerald-600'
                    )}
                  >
                    {gasReading
                      ? gasUsage < 0
                        ? '⚠ 读数不能小于上月'
                        : gasAbnormal && gasUsage > 0
                        ? `⚠ 用量异常：+${gasUsage.toFixed(2)}`
                        : gasUsage === 0
                        ? '用量 0（未使用）'
                        : `用量 +${gasUsage.toFixed(2)}`
                      : '请输入读数'}
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-teal-50/50 border border-teal-100 p-4 mt-4">
                <div className="text-xs font-medium text-teal-700 mb-2">计费单价</div>
                <div className="grid grid-cols-3 gap-4 text-xs text-slate-600">
                  <div>水费：{formatCurrency(selectedProperty.waterPrice)}/吨</div>
                  <div>电费：{formatCurrency(selectedProperty.electricPrice)}/度</div>
                  <div>燃气：{formatCurrency(selectedProperty.gasPrice)}/m³</div>
                </div>
              </div>
            </div>
          )}

          {step === 3 && selectedProperty && fees && tenant && (
            <div className="space-y-4">
              <div className="rounded-2xl border-2 border-slate-200 overflow-hidden">
                <div className="bg-gradient-to-r from-teal-600 to-teal-700 px-6 py-4 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-lg font-bold">租房费用账单</div>
                      <div className="text-teal-100 text-xs mt-0.5">账期：{month}</div>
                    </div>
                    <BillStatusBadge status="draft" className="bg-white/20 text-white border-white/30" />
                  </div>
                </div>

                <div className="p-6 space-y-5">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-slate-400 text-xs mb-1">房屋地址</div>
                      <div className="font-medium text-slate-900">
                        {selectedProperty.address}
                        {selectedProperty.building ? ` · ${selectedProperty.building}` : ''}
                        {selectedProperty.room ? ` · ${selectedProperty.room}` : ''}
                      </div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-xs mb-1">租客姓名</div>
                      <div className="font-medium text-slate-900">{tenant.name}</div>
                      <div className="text-xs text-slate-500">{tenant.phone}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-xs mb-1">抄表月份</div>
                      <div className="font-medium text-slate-900">{month}</div>
                    </div>
                    <div>
                      <div className="text-slate-400 text-xs mb-1">缴费截止</div>
                      <div className="font-medium text-slate-900">
                        {formatDate(new Date(Date.now() + 10 * 86400000).toISOString().split('T')[0])}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-dashed border-slate-200" />

                  <div className="space-y-3">
                    <div className="flex items-center justify-between py-1.5">
                      <div className="text-slate-600">房屋租金</div>
                      <div className="font-medium text-slate-900 tabular-nums">
                        {formatCurrency(fees.rentFee)}
                      </div>
                    </div>
                    <div className="flex items-center justify-between py-1.5">
                      <div className="text-slate-600">
                        水费
                        <span className="text-slate-400 text-xs ml-1">
                          ({Math.max(0, waterUsage).toFixed(2)}吨 × {selectedProperty.waterPrice}元)
                        </span>
                      </div>
                      <div className="font-medium text-slate-900 tabular-nums">
                        {formatCurrency(fees.waterFee)}
                      </div>
                    </div>
                    <div className="flex items-center justify-between py-1.5">
                      <div className="text-slate-600">
                        电费
                        <span className="text-slate-400 text-xs ml-1">
                          ({Math.max(0, electricUsage).toFixed(2)}度 × {selectedProperty.electricPrice}元)
                        </span>
                      </div>
                      <div className="font-medium text-slate-900 tabular-nums">
                        {formatCurrency(fees.electricFee)}
                      </div>
                    </div>
                    <div className="flex items-center justify-between py-1.5">
                      <div className="text-slate-600">
                        燃气费
                        <span className="text-slate-400 text-xs ml-1">
                          ({Math.max(0, gasUsage).toFixed(2)}m³ × {selectedProperty.gasPrice}元)
                        </span>
                      </div>
                      <div className="font-medium text-slate-900 tabular-nums">
                        {formatCurrency(fees.gasFee)}
                      </div>
                    </div>
                    <div className="flex items-center justify-between py-1.5">
                      <div className="text-slate-600">物业管理费</div>
                      <div className="font-medium text-slate-900 tabular-nums">
                        {formatCurrency(fees.propertyFee)}
                      </div>
                    </div>
                  </div>

                  <div className="border-t-2 border-slate-200 pt-4 flex items-center justify-between">
                    <div className="text-slate-700 font-medium">应付合计</div>
                    <div className="text-2xl font-black text-teal-700 tabular-nums">
                      {formatCurrency(fees.totalAmount)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="justify-between">
          <div>
            {step > 1 && (
              <Button variant="secondary" onClick={handlePrev}>
                返回修改
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            {step < 3 ? (
              <Button onClick={handleNext} disabled={step === 1 ? !canProceedStep1 : !canProceedStep2}>
                下一步
              </Button>
            ) : (
              <Button onClick={handleSubmit}>确认生成账单</Button>
            )}
          </div>
        </CardFooter>
      </Card>
    </div>
  );
};

export default Metering;
