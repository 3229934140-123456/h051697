import React from 'react';
import {
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
} from '@/components/ui';
import { BillStatusBadge } from '@/components/features/StatusBadge';
import { useBusinessStore } from '@/store/businessStore';
import { useAuthStore } from '@/store/authStore';
import { useNotificationStore } from '@/store/notificationStore';
import { formatCurrency, formatDate } from '@/utils/formatters';

interface BillDetailModalProps {
  open: boolean;
  onClose: () => void;
  billId: string | null;
}

const BillDetailModal: React.FC<BillDetailModalProps> = ({
  open,
  onClose,
  billId,
}) => {
  const getBillById = useBusinessStore((s) => s.getBillById);
  const getPropertyById = useBusinessStore((s) => s.getPropertyById);
  const getTenantById = useAuthStore((s) => s.getTenantById);
  const sendBill = useBusinessStore((s) => s.sendBill);
  const markBillPaid = useBusinessStore((s) => s.markBillPaid);
  const { success } = useNotificationStore();

  const bill = billId ? getBillById(billId) : undefined;
  const property = bill ? getPropertyById(bill.propertyId) : undefined;
  const tenant = bill?.tenantId ? getTenantById(bill.tenantId) : undefined;

  if (!bill) return null;

  const handleSend = () => {
    sendBill(bill.id);
    success('推送成功', '账单已推送给租客');
  };

  const handleMarkPaid = () => {
    markBillPaid(bill.id);
    success('已标记', '账单已标记为已支付');
    onClose();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal open={open} onClose={onClose} className="max-w-2xl print:max-w-none print:shadow-none print:border-0">
      <ModalHeader>
        <div className="flex items-center gap-3">
          <BillStatusBadge status={bill.status} />
          <div>
            <h2 className="text-lg font-semibold text-slate-900">账单详情</h2>
            <p className="text-xs text-slate-500 mt-0.5">账期：{bill.month}</p>
          </div>
        </div>
      </ModalHeader>
      <ModalBody className="space-y-5 print:p-0">
        <div className="rounded-2xl border-2 border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-teal-600 to-teal-700 px-6 py-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-lg font-bold">租房费用账单</div>
                <div className="text-teal-100 text-xs mt-0.5">账单编号：{bill.id.slice(-12).toUpperCase()}</div>
              </div>
              <BillStatusBadge
                status={bill.status}
                className="bg-white/20 text-white border-white/30 !text-xs"
              />
            </div>
          </div>

          <div className="p-6 space-y-5">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-slate-400 text-xs mb-1">房屋地址</div>
                <div className="font-medium text-slate-900">
                  {property?.address}
                  {property?.building ? ` · ${property.building}` : ''}
                  {property?.room ? ` · ${property.room}` : ''}
                </div>
              </div>
              <div>
                <div className="text-slate-400 text-xs mb-1">租客姓名</div>
                <div className="font-medium text-slate-900">{tenant?.name || '-'}</div>
                <div className="text-xs text-slate-500">{tenant?.phone || '-'}</div>
              </div>
              <div>
                <div className="text-slate-400 text-xs mb-1">抄表月份</div>
                <div className="font-medium text-slate-900">{bill.month}</div>
              </div>
              <div>
                <div className="text-slate-400 text-xs mb-1">缴费截止</div>
                <div className="font-medium text-slate-900">{formatDate(bill.dueDate)}</div>
              </div>
              {bill.paidDate && (
                <>
                  <div>
                    <div className="text-slate-400 text-xs mb-1">支付日期</div>
                    <div className="font-medium text-emerald-700">{formatDate(bill.paidDate)}</div>
                  </div>
                  <div>
                    <div className="text-slate-400 text-xs mb-1">支付方式</div>
                    <div className="font-medium text-emerald-700">{bill.paidMethod}</div>
                  </div>
                </>
              )}
            </div>

            <div className="border-t border-dashed border-slate-200" />

            <div className="text-sm">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                费用明细
              </div>
              <div className="space-y-2.5">
                <div className="flex items-center justify-between py-1.5 rounded-lg px-2 hover:bg-slate-50">
                  <div>
                    <span className="text-slate-700">房屋租金</span>
                  </div>
                  <div className="font-medium text-slate-900 tabular-nums">
                    {formatCurrency(bill.rentFee)}
                  </div>
                </div>
                <div className="flex items-center justify-between py-1.5 rounded-lg px-2 hover:bg-slate-50">
                  <div>
                    <span className="text-slate-700">水费</span>
                    <span className="text-slate-400 text-xs ml-2">
                      {bill.waterUsage.toFixed(2)}吨 × {property?.waterPrice}元
                    </span>
                  </div>
                  <div className="font-medium text-slate-900 tabular-nums">
                    {formatCurrency(bill.waterFee)}
                  </div>
                </div>
                <div className="flex items-center justify-between py-1.5 rounded-lg px-2 hover:bg-slate-50">
                  <div>
                    <span className="text-slate-700">电费</span>
                    <span className="text-slate-400 text-xs ml-2">
                      {bill.electricUsage.toFixed(2)}度 × {property?.electricPrice}元
                    </span>
                  </div>
                  <div className="font-medium text-slate-900 tabular-nums">
                    {formatCurrency(bill.electricFee)}
                  </div>
                </div>
                <div className="flex items-center justify-between py-1.5 rounded-lg px-2 hover:bg-slate-50">
                  <div>
                    <span className="text-slate-700">燃气费</span>
                    <span className="text-slate-400 text-xs ml-2">
                      {bill.gasUsage.toFixed(2)}m³ × {property?.gasPrice}元
                    </span>
                  </div>
                  <div className="font-medium text-slate-900 tabular-nums">
                    {formatCurrency(bill.gasFee)}
                  </div>
                </div>
                <div className="flex items-center justify-between py-1.5 rounded-lg px-2 hover:bg-slate-50">
                  <div>
                    <span className="text-slate-700">物业管理费</span>
                  </div>
                  <div className="font-medium text-slate-900 tabular-nums">
                    {formatCurrency(bill.propertyFee)}
                  </div>
                </div>
                {bill.otherFee && bill.otherFeeName && (
                  <div className="flex items-center justify-between py-1.5 rounded-lg px-2 hover:bg-slate-50">
                    <div>
                      <span className="text-slate-700">{bill.otherFeeName}</span>
                    </div>
                    <div className="font-medium text-slate-900 tabular-nums">
                      {formatCurrency(bill.otherFee)}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="border-t-2 border-slate-200 pt-4 flex items-center justify-between">
              <div className="text-slate-700 font-medium">应付合计</div>
              <div className="text-2xl font-black text-teal-700 tabular-nums">
                {formatCurrency(bill.totalAmount)}
              </div>
            </div>
          </div>
        </div>
      </ModalBody>
      <ModalFooter className="print:hidden">
        <Button variant="secondary" onClick={onClose}>
          关闭
        </Button>
        <Button variant="secondary" onClick={handlePrint}>
          <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
          </svg>
          打印账单
        </Button>
        {bill.status === 'draft' && (
          <Button onClick={handleSend}>
            推送账单
          </Button>
        )}
        {(bill.status === 'sent' || bill.status === 'overdue') && (
          <Button onClick={handleMarkPaid} variant="primary">
            标记已缴
          </Button>
        )}
        {bill.status === 'paid' && (
          <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-50 text-emerald-700 text-sm font-semibold">
            ✓ 已缴
          </span>
        )}
      </ModalFooter>
    </Modal>
  );
};

export default BillDetailModal;
