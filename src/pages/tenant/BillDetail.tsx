import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useBusinessStore } from '@/store/businessStore';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import {
  Card,
  CardContent,
  Button,
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Label,
} from '@/components/ui';
import { BillStatusBadge } from '@/components/features/StatusBadge';
import {
  cn,
  formatCurrency,
  formatDate,
  generateId,
} from '@/utils/formatters';
import { generateBillPDF, downloadBillAsHTML } from '@/utils/pdf';
import {
  ArrowLeft,
  Printer,
  Download,
  CheckCircle2,
  CreditCard,
  Clock,
  AlertTriangle,
  Home,
  User,
  Phone,
  Building2,
  Sparkles,
  Loader2,
} from 'lucide-react';

type PaymentMethod = 'wechat' | 'alipay' | 'bank';

const paymentMethodLabels: Record<PaymentMethod, string> = {
  wechat: '微信支付',
  alipay: '支付宝',
  bank: '银行卡',
};

const paymentMethodIcons: Record<PaymentMethod, string> = {
  wechat: '💬',
  alipay: '🅰️',
  bank: '💳',
};

export default function TenantBillDetail() {
  const { requireAuth, userId } = useAuth();
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  requireAuth('tenant');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('wechat');
  const [showSuccess, setShowSuccess] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const { getBillById, getPropertyById, markBillPaid, initSeedIfNeeded } =
    useBusinessStore();
  const { getTenantById, getLandlordById } = useAuthStore();
  const { addNotification } = useNotificationStore();

  useEffect(() => {
    initSeedIfNeeded();
  }, [initSeedIfNeeded]);

  const bill = getBillById(id);

  if (!bill) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
          返回
        </Button>
        <Card>
          <CardContent className="p-12 text-center">
            <AlertTriangle className="h-12 w-12 text-amber-400 mx-auto mb-4" />
            <p className="text-slate-500">账单不存在或已被删除</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const property = getPropertyById(bill.propertyId);
  const tenant = getTenantById(bill.tenantId);
  const landlord = property ? getLandlordById(property.landlordId) : undefined;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    if (!property || !tenant) return;
    generateBillPDF(bill, property, tenant, landlord?.name || '房东');
  };

  const handleDownloadHTML = () => {
    if (!property || !tenant) return;
    downloadBillAsHTML(bill, property, tenant, landlord?.name || '房东');
  };

  const handlePay = async () => {
    setIsProcessing(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    markBillPaid(bill.id, paymentMethodLabels[paymentMethod]);
    setIsProcessing(false);
    setShowSuccess(true);
    addNotification({
      type: 'success',
      title: '支付成功',
      message: `账单 ${bill.month} 已成功支付 ${formatCurrency(bill.totalAmount)}`,
    });
  };

  const feeItems = [
    {
      name: '房屋租金',
      usage: '-',
      unitPrice: property ? `${formatCurrency(property.rentAmount)}/月` : '-',
      amount: bill.rentFee,
    },
    {
      name: '水费',
      usage: `${bill.waterUsage.toFixed(1)} 吨`,
      unitPrice: property ? `${formatCurrency(property.waterPrice)}/吨` : '-',
      amount: bill.waterFee,
    },
    {
      name: '电费',
      usage: `${bill.electricUsage.toFixed(1)} 度`,
      unitPrice: property ? `${formatCurrency(property.electricPrice)}/度` : '-',
      amount: bill.electricFee,
    },
    {
      name: '燃气费',
      usage: `${bill.gasUsage.toFixed(1)} m³`,
      unitPrice: property ? `${formatCurrency(property.gasPrice)}/m³` : '-',
      amount: bill.gasFee,
    },
    {
      name: '物业管理费',
      usage: property ? `${property.area}㎡` : '-',
      unitPrice: '-',
      amount: bill.propertyFee,
    },
  ];

  if (bill.otherFee) {
    feeItems.push({
      name: bill.otherFeeName || '其他费用',
      usage: '-',
      unitPrice: '-',
      amount: bill.otherFee,
    });
  }

  const isPaid = bill.status === 'paid';

  return (
    <div className="space-y-6 print:space-y-0">
      <div className="flex items-center justify-between print:hidden">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
          返回账单列表
        </Button>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={handlePrint}>
            <Printer className="h-4 w-4" />
            打印账单
          </Button>
          <Button variant="secondary" size="sm" onClick={handleDownloadHTML}>
            <Download className="h-4 w-4" />
            下载PDF
          </Button>
        </div>
      </div>

      <div
        className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 border border-slate-200/60 overflow-hidden relative print:shadow-none print:border-0"
        style={{
          backgroundImage:
            'repeating-linear-gradient(0deg, transparent, transparent 28px, rgba(13, 148, 136, 0.03) 28px, rgba(13, 148, 136, 0.03) 29px)',
        }}
      >
        <div className="p-8 md:p-12">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 border-b-2 border-teal-600 pb-6 mb-6">
            <div className="flex items-center gap-3">
              <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-teal-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-teal-500/30">
                <span className="text-white text-2xl font-bold">寓</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-slate-900">寓管家账单</h2>
                <p className="text-sm text-slate-500">
                  Rent & Utilities Management
                </p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-sm text-slate-500">
                账单编号：{bill.id.slice(-10).toUpperCase()}
              </p>
              <h1 className="text-3xl font-bold text-teal-700 mt-1">
                {bill.month.replace('-', '年')}月 账单
              </h1>
              <div className="mt-2">
                <BillStatusBadge status={bill.status} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 rounded-2xl bg-slate-50 p-6 mb-6">
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <Building2 className="h-4 w-4 text-teal-600" />
                房东信息
              </h3>
              <div className="space-y-2 text-sm pl-6">
                <div className="flex">
                  <span className="text-slate-500 w-16 shrink-0">姓名：</span>
                  <span className="font-medium text-slate-900">
                    {landlord?.name || '张房东'}
                  </span>
                </div>
                <div className="flex">
                  <span className="text-slate-500 w-16 shrink-0">电话：</span>
                  <span className="text-slate-700">
                    {landlord?.phone || '-'}
                  </span>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <User className="h-4 w-4 text-teal-600" />
                租客信息
              </h3>
              <div className="space-y-2 text-sm pl-6">
                <div className="flex">
                  <span className="text-slate-500 w-16 shrink-0">姓名：</span>
                  <span className="font-medium text-slate-900">
                    {tenant?.name || '-'}
                  </span>
                </div>
                <div className="flex">
                  <span className="text-slate-500 w-16 shrink-0">电话：</span>
                  <span className="text-slate-700">
                    {tenant?.phone || '-'}
                  </span>
                </div>
              </div>
            </div>
            <div className="md:col-span-2 flex items-start gap-2">
              <Home className="h-4 w-4 text-teal-600 mt-0.5 shrink-0" />
              <div>
                <span className="text-sm font-semibold text-slate-900">
                  房屋地址：
                </span>
                <span className="text-sm text-slate-700 ml-1">
                  {property?.address || '-'}
                </span>
              </div>
            </div>
            <div className="md:col-span-2 border-t border-slate-200 pt-4 grid grid-cols-2 gap-4 text-sm">
              <div className="flex">
                <span className="text-slate-500 w-20 shrink-0">账期说明：</span>
                <span className="text-slate-700">
                  {bill.month.replace('-', '年')}月租金及水电燃气费
                </span>
              </div>
              <div className="flex">
                <span className="text-slate-500 w-20 shrink-0">缴费截止：</span>
                <span
                  className={cn(
                    'font-medium',
                    bill.status === 'overdue' ? 'text-rose-600' : 'text-slate-700'
                  )}
                >
                  {formatDate(bill.dueDate)}
                </span>
              </div>
            </div>
          </div>

          <div className="mb-6 overflow-hidden rounded-2xl border border-slate-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th className="px-4 py-3 text-left font-semibold text-slate-600 w-1/4">
                    费用项目
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600 w-1/4">
                    用量/说明
                  </th>
                  <th className="px-4 py-3 text-left font-semibold text-slate-600 w-1/5">
                    单价
                  </th>
                  <th className="px-4 py-3 text-right font-semibold text-slate-600 w-[30%]">
                    金额（元）
                  </th>
                </tr>
              </thead>
              <tbody>
                {feeItems.map((item, idx) => (
                  <tr
                    key={idx}
                    className="border-t border-slate-100 hover:bg-slate-50/50"
                  >
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {item.name}
                    </td>
                    <td className="px-4 py-3 text-slate-500">{item.usage}</td>
                    <td className="px-4 py-3 text-slate-500 tabular-nums">
                      {item.unitPrice}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-700 tabular-nums">
                      {formatCurrency(item.amount)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-gradient-to-r from-teal-600 to-cyan-500 text-white">
                  <td colSpan={3} className="px-4 py-4 font-bold text-base">
                    账单合计金额
                  </td>
                  <td className="px-4 py-4 text-right font-bold text-xl tabular-nums">
                    {formatCurrency(bill.totalAmount)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {isPaid ? (
            <div className="rounded-2xl border-2 border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-50 p-6 mb-6">
              <div className="flex items-start gap-4">
                <div className="shrink-0 h-14 w-14 rounded-2xl bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/30">
                  <CheckCircle2 className="h-8 w-8 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-emerald-800">
                    支付成功
                  </h3>
                  <p className="text-emerald-700 text-sm mt-1">
                    本账单已全额支付，感谢您的配合！
                  </p>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                    <div className="rounded-xl bg-white/80 p-3">
                      <p className="text-emerald-600 text-xs">支付方式</p>
                      <p className="font-semibold text-emerald-900 mt-1">
                        {bill.paidMethod || '在线支付'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-white/80 p-3">
                      <p className="text-emerald-600 text-xs">支付日期</p>
                      <p className="font-semibold text-emerald-900 mt-1">
                        {bill.paidDate ? formatDate(bill.paidDate) : '-'}
                      </p>
                    </div>
                    <div className="rounded-xl bg-white/80 p-3">
                      <p className="text-emerald-600 text-xs">流水号</p>
                      <p className="font-semibold text-emerald-900 mt-1 font-mono text-xs">
                        PAY{bill.id.slice(-8).toUpperCase()}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-slate-200 bg-white p-6 mb-6">
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-teal-600" />
                    账单支付
                  </h3>
                  {bill.status === 'overdue' && (
                    <div className="flex items-center gap-2 mt-2 text-rose-600">
                      <AlertTriangle className="h-4 w-4" />
                      <span className="text-sm font-medium">
                        该账单已逾期，请尽快支付
                      </span>
                    </div>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-sm text-slate-500">应缴金额</p>
                  <p className="text-3xl font-bold text-teal-600 tabular-nums tracking-tight">
                    {formatCurrency(bill.totalAmount)}
                  </p>
                </div>
              </div>

              <div className="mb-6 rounded-xl bg-slate-50 p-4 flex items-center gap-3">
                <Clock
                  className={cn(
                    'h-5 w-5 shrink-0',
                    bill.status === 'overdue' ? 'text-rose-500' : 'text-amber-500'
                  )}
                />
                <div className="text-sm">
                  <span className="text-slate-600">缴费截止日：</span>
                  <span
                    className={cn(
                      'font-semibold',
                      bill.status === 'overdue'
                        ? 'text-rose-600'
                        : 'text-slate-900'
                    )}
                  >
                    {formatDate(bill.dueDate)}
                  </span>
                  {bill.status === 'overdue' && (
                    <span className="text-rose-600 ml-2">（已逾期）</span>
                  )}
                  <span className="text-slate-500 ml-2">
                    逾期可能产生滞纳金，请及时支付
                  </span>
                </div>
              </div>

              <div className="mb-6">
                <Label className="mb-3 block">选择支付方式</Label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {(Object.keys(paymentMethodLabels) as PaymentMethod[]).map(
                    (method) => (
                      <label
                        key={method}
                        className={cn(
                          'relative flex items-center gap-3 rounded-xl border-2 p-4 cursor-pointer transition-all',
                          paymentMethod === method
                            ? 'border-teal-500 bg-teal-50/50 shadow-sm'
                            : 'border-slate-200 hover:border-slate-300'
                        )}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value={method}
                          checked={paymentMethod === method}
                          onChange={() => setPaymentMethod(method)}
                          className="sr-only"
                        />
                        <span className="text-2xl">{paymentMethodIcons[method]}</span>
                        <div className="flex-1">
                          <p className="font-semibold text-slate-900">
                            {paymentMethodLabels[method]}
                          </p>
                          <p className="text-xs text-slate-500">
                            {method === 'wechat' && '推荐使用，即时到账'}
                            {method === 'alipay' && '支付宝快捷支付'}
                            {method === 'bank' && '储蓄卡/信用卡'}
                          </p>
                        </div>
                        <div
                          className={cn(
                            'h-5 w-5 rounded-full border-2 flex items-center justify-center',
                            paymentMethod === method
                              ? 'border-teal-500 bg-teal-500'
                              : 'border-slate-300'
                          )}
                        >
                          {paymentMethod === method && (
                            <div className="h-2 w-2 rounded-full bg-white" />
                          )}
                        </div>
                      </label>
                    )
                  )}
                </div>
              </div>

              <Button
                variant={bill.status === 'overdue' ? 'danger' : 'primary'}
                size="lg"
                className="w-full text-base"
                onClick={handlePay}
                loading={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    支付处理中...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    确认支付 {formatCurrency(bill.totalAmount)}
                  </>
                )}
              </Button>
            </div>
          )}

          <div className="hidden print:block mt-12 pt-8 border-t border-dashed border-slate-300">
            <div className="grid grid-cols-2 gap-12">
              <div>
                <p className="text-sm text-slate-500 mb-12">房东签字确认</p>
                <div className="border-t border-slate-300 pt-2 text-sm text-slate-700">
                  {landlord?.name || '________________'}
                </div>
              </div>
              <div>
                <p className="text-sm text-slate-500 mb-12">租客签字确认</p>
                <div className="border-t border-slate-300 pt-2 text-sm text-slate-700">
                  {isPaid ? `${tenant?.name || ''}（已确认）` : '________________'}
                </div>
              </div>
            </div>
            <div className="mt-12 text-center text-xs text-slate-400">
              <p>本账单由「寓管家」系统自动生成，具有同等法律效力</p>
              <p>如有疑问请致电客服热线：400-888-8888</p>
              <p className="mt-1">生成时间：{formatDate(bill.createdAt)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-2 justify-end print:hidden">
        <Button variant="secondary" onClick={handlePrint}>
          <Printer className="h-4 w-4" />
          打印账单
        </Button>
        <Button variant="primary" onClick={handleDownloadHTML}>
          <Download className="h-4 w-4" />
          下载PDF
        </Button>
      </div>

      <Modal open={showSuccess} onClose={() => setShowSuccess(false)}>
        <ModalHeader>
          <div className="flex flex-col items-center text-center pt-4">
            <div className="h-20 w-20 rounded-full bg-emerald-100 flex items-center justify-center mb-4 animate-bounce">
              <CheckCircle2 className="h-12 w-12 text-emerald-500" />
            </div>
            <h2 className="text-xl font-bold text-slate-900">支付成功！</h2>
            <p className="text-slate-500 mt-2 text-sm">
              您已成功支付 {formatCurrency(bill.totalAmount)}
            </p>
          </div>
        </ModalHeader>
        <ModalBody>
          <div className="rounded-xl bg-slate-50 p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">账单月份</span>
              <span className="font-medium text-slate-900">
                {bill.month.replace('-', '年')}月
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">支付金额</span>
              <span className="font-semibold text-teal-600">
                {formatCurrency(bill.totalAmount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">支付方式</span>
              <span className="font-medium text-slate-900">
                {paymentMethodLabels[paymentMethod]}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">交易流水号</span>
              <span className="font-mono text-slate-900 text-xs">
                {generateId('PAY').slice(0, 18).toUpperCase()}
              </span>
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button
            variant="secondary"
            onClick={() => setShowSuccess(false)}
            className="w-full sm:w-auto"
          >
            关闭
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              setShowSuccess(false);
              navigate('/tenant/bills');
            }}
            className="w-full sm:w-auto"
          >
            查看账单列表
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
