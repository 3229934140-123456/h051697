import React, { useState, useMemo } from 'react';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Input,
  Label,
  Select,
  SelectOption,
  Badge,
  Table,
  TableHeader,
  TableRow,
  TableCell,
} from '@/components/ui';
import { BillStatusBadge } from '@/components/features/StatusBadge';
import BillDetailModal from '@/components/features/BillDetailModal';
import { useBusinessStore } from '@/store/businessStore';
import { useNotificationStore } from '@/store/notificationStore';
import { useAuthStore } from '@/store/authStore';
import {
  formatCurrency,
  formatDate,
  cn,
  billStatusLabels,
} from '@/utils/formatters';
import { Bill, BillStatus, Property } from '@/types';

const STATUSES: { key: 'all' | BillStatus; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'draft', label: '待推送' },
  { key: 'sent', label: '已推送' },
  { key: 'paid', label: '已支付' },
  { key: 'overdue', label: '已逾期' },
];

const Bills: React.FC = () => {
  const { userId, getTenantById, getLandlordById } = useAuthStore();
  const {
    bills,
    properties,
    getPropertiesByLandlord,
    getPropertyById,
    sendBill,
    markBillPaid,
    sendAllDraftBills,
    checkAndUpdateOverdueBills,
  } = useBusinessStore();
  const { success, info } = useNotificationStore();

  const [activeStatus, setActiveStatus] = useState<'all' | BillStatus>('all');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterProperty, setFilterProperty] = useState('');
  const [search, setSearch] = useState('');
  const [detailBillId, setDetailBillId] = useState<string | null>(null);

  React.useEffect(() => {
    checkAndUpdateOverdueBills();
  }, []);

  const myProperties = useMemo(() => {
    if (!userId) return [];
    return getPropertiesByLandlord(userId);
  }, [userId, properties]);

  const myPropertyIds = useMemo(() => myProperties.map((p) => p.id), [myProperties]);

  const months = useMemo(() => {
    const set = new Set<string>();
    bills.forEach((b) => set.add(b.month));
    return Array.from(set).sort().reverse();
  }, [bills]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: 0, draft: 0, sent: 0, paid: 0, overdue: 0 };
    bills
      .filter((b) => myPropertyIds.includes(b.propertyId))
      .forEach((b) => {
        counts.all++;
        counts[b.status]++;
      });
    return counts;
  }, [bills, myPropertyIds]);

  const filteredBills = useMemo(() => {
    return bills
      .filter((b) => myPropertyIds.includes(b.propertyId))
      .filter((b) => (activeStatus === 'all' ? true : b.status === activeStatus))
      .filter((b) => (filterMonth ? b.month === filterMonth : true))
      .filter((b) => (filterProperty ? b.propertyId === filterProperty : true))
      .filter((b) => {
        if (!search.trim()) return true;
        const kw = search.trim().toLowerCase();
        const prop = getPropertyById(b.propertyId);
        const tenant = getTenantById(b.tenantId);
        return (
          prop?.address.toLowerCase().includes(kw) ||
          tenant?.name.toLowerCase().includes(kw) ||
          tenant?.phone.includes(kw)
        );
      })
      .sort((a, b) => {
        if (a.status === 'overdue' && b.status !== 'overdue') return -1;
        if (a.status !== 'overdue' && b.status === 'overdue') return 1;
        return b.month.localeCompare(a.month);
      });
  }, [bills, myPropertyIds, activeStatus, filterMonth, filterProperty, search, properties]);

  const handleSendBill = (id: string) => {
    sendBill(id);
    success('推送成功', '账单已推送给租客');
  };

  const handleMarkPaid = (id: string) => {
    markBillPaid(id);
    success('已标记', '账单已标记为已支付');
    setDetailBillId(null);
  };

  const handleBatchSend = () => {
    const count = sendAllDraftBills();
    if (count > 0) {
      success('批量推送成功', `已推送 ${count} 条待推送账单`);
    } else {
      info('没有待推送账单', '当前没有需要推送的账单');
    }
  };

  const openDetail = (bill: Bill) => {
    setDetailBillId(bill.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">账单中心</h1>
          <p className="text-sm text-slate-500 mt-1">管理所有房源的月度账单</p>
        </div>
        <Button onClick={handleBatchSend}>
          <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          批量推送待推送账单
          {statusCounts.draft > 0 && (
            <Badge variant="danger" className="ml-1.5 !py-0 !px-1.5">
              {statusCounts.draft}
            </Badge>
          )}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap gap-1">
            {STATUSES.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setActiveStatus(key)}
                className={cn(
                  'inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200',
                  activeStatus === key
                    ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20'
                    : 'text-slate-600 hover:bg-slate-100'
                )}
              >
                {label}
                <span
                  className={cn(
                    'inline-flex items-center justify-center rounded-full text-xs px-2 py-0.5 min-w-[20px]',
                    activeStatus === key
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-200 text-slate-600'
                  )}
                >
                  {statusCounts[key]}
                </span>
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
            <div>
              <Label className="mb-1.5 block text-xs">月份筛选</Label>
              <Select
                value={filterMonth}
                onChange={(e) => setFilterMonth(e.target.value)}
              >
                <SelectOption value="">全部月份</SelectOption>
                {months.map((m) => (
                  <SelectOption key={m} value={m}>
                    {m}
                  </SelectOption>
                ))}
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 block text-xs">房源筛选</Label>
              <Select
                value={filterProperty}
                onChange={(e) => setFilterProperty(e.target.value)}
              >
                <SelectOption value="">全部房源</SelectOption>
                {myProperties.map((p) => (
                  <SelectOption key={p.id} value={p.id}>
                    {p.address}
                    {p.building ? ` · ${p.building}` : ''}
                    {p.room ? ` · ${p.room}` : ''}
                  </SelectOption>
                ))}
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Label className="mb-1.5 block text-xs">搜索</Label>
              <div className="relative">
                <svg
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="搜索地址、租客姓名或手机号..."
                  className="pl-9"
                />
              </div>
            </div>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableCell isHeader>账单月份</TableCell>
                <TableCell isHeader>房源地址</TableCell>
                <TableCell isHeader>租客</TableCell>
                <TableCell isHeader className="text-right">租金</TableCell>
                <TableCell isHeader className="text-right">水电费</TableCell>
                <TableCell isHeader className="text-right">物业费</TableCell>
                <TableCell isHeader className="text-right">总额</TableCell>
                <TableCell isHeader>状态</TableCell>
                <TableCell isHeader>缴费截止日</TableCell>
                <TableCell isHeader className="text-right">操作</TableCell>
              </TableRow>
            </TableHeader>
            <tbody>
              {filteredBills.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-slate-400 text-sm">
                    暂无符合条件的账单
                  </td>
                </tr>
              ) : (
                filteredBills.map((bill) => {
                  const prop = getPropertyById(bill.propertyId);
                  const tenant = getTenantById(bill.tenantId);
                  const utilityFee = bill.waterFee + bill.electricFee + bill.gasFee;
                  const isOverdue = bill.status === 'overdue';
                  return (
                    <TableRow
                      key={bill.id}
                      className={cn(
                        isOverdue &&
                          'bg-gradient-to-r from-rose-50/80 via-white to-rose-50/40 hover:from-rose-100/50 !bg-rose-50/30'
                      )}
                    >
                      <TableCell className="font-medium text-slate-900">
                        <div className="flex items-center gap-1.5">
                          {bill.month}
                          {isOverdue && (
                            <span className="text-rose-500" title="已逾期">
                              ⚠️
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[200px] truncate" title={prop?.address}>
                          {prop?.address}
                          {prop?.building ? ` · ${prop.building}` : ''}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>{tenant?.name || '-'}</div>
                        <div className="text-xs text-slate-400">{tenant?.phone}</div>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatCurrency(bill.rentFee)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-slate-600">
                        {formatCurrency(utilityFee)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-slate-600">
                        {formatCurrency(bill.propertyFee)}
                      </TableCell>
                      <TableCell className="text-right tabular-nums font-semibold text-slate-900">
                        {formatCurrency(bill.totalAmount)}
                      </TableCell>
                      <TableCell>
                        <BillStatusBadge status={bill.status} />
                      </TableCell>
                      <TableCell
                        className={cn(
                          'tabular-nums',
                          isOverdue ? 'text-rose-600 font-medium' : ''
                        )}
                      >
                        {formatDate(bill.dueDate)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {bill.status === 'draft' && (
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => handleSendBill(bill.id)}
                            >
                              推送
                            </Button>
                          )}
                          {(bill.status === 'sent' || bill.status === 'overdue') && (
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => handleMarkPaid(bill.id)}
                            >
                              标记已缴
                            </Button>
                          )}
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => openDetail(bill)}
                          >
                            查看
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </tbody>
          </Table>
        </CardContent>
      </Card>

      <BillDetailModal
        open={detailBillId !== null}
        onClose={() => setDetailBillId(null)}
        billId={detailBillId}
      />
    </div>
  );
};

export default Bills;
