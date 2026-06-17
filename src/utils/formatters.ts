import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]): string => {
  return twMerge(clsx(inputs));
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatCurrencyShort = (amount: number): string => {
  if (amount >= 10000) {
    return `¥${(amount / 10000).toFixed(1)}万`;
  }
  return `¥${amount.toFixed(0)}`;
};

export const formatDate = (dateStr: string, format: 'full' | 'short' | 'month' = 'full'): string => {
  const date = new Date(dateStr);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');

  switch (format) {
    case 'month':
      return `${y}-${m}`;
    case 'short':
      return `${y}/${m}/${d}`;
    default:
      return `${y}年${m}月${d}日`;
  }
};

export const formatDateTime = (dateStr: string): string => {
  const date = new Date(dateStr);
  return `${formatDate(dateStr)} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

export const getDaysBetween = (start: string, end: string): number => {
  const startDate = new Date(start);
  const endDate = new Date(end);
  const diff = endDate.getTime() - startDate.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

export const getDaysRemaining = (endDate: string): number => {
  return getDaysBetween(new Date().toISOString(), endDate);
};

export const getCurrentMonthStr = (): string => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

export const getPrevMonthStr = (monthStr: string): string => {
  const [y, m] = monthStr.split('-').map(Number);
  const date = new Date(y, m - 2, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
};

export const generateId = (prefix: string = ''): string => {
  return `${prefix}${Date.now()}${Math.random().toString(36).substr(2, 6)}`;
};

export const propertyTypeLabels: Record<string, string> = {
  apartment: '公寓',
  house: '整租住宅',
  shop: '商铺',
  other: '其他',
};

export const propertyStatusLabels: Record<string, string> = {
  vacant: '空置',
  rented: '在租',
  maintenance: '维修中',
};

export const propertyStatusColors: Record<string, string> = {
  vacant: 'bg-slate-100 text-slate-600',
  rented: 'bg-emerald-100 text-emerald-700',
  maintenance: 'bg-amber-100 text-amber-700',
};

export const billStatusLabels: Record<string, string> = {
  draft: '待推送',
  sent: '已推送',
  paid: '已支付',
  overdue: '已逾期',
};

export const billStatusColors: Record<string, string> = {
  draft: 'bg-slate-100 text-slate-700 border-slate-200',
  sent: 'bg-sky-100 text-sky-700 border-sky-200',
  paid: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  overdue: 'bg-rose-100 text-rose-700 border-rose-200',
};

export const billStatusDotColors: Record<string, string> = {
  draft: 'bg-slate-400',
  sent: 'bg-sky-500',
  paid: 'bg-emerald-500',
  overdue: 'bg-rose-500',
};

export const depositStatusLabels: Record<string, string> = {
  held: '保管中',
  partially_refunded: '部分退还',
  refunded: '已退还',
};

export const depositStatusColors: Record<string, string> = {
  held: 'bg-teal-100 text-teal-700',
  partially_refunded: 'bg-amber-100 text-amber-700',
  refunded: 'bg-slate-100 text-slate-600',
};

export const repairStatusLabels: Record<string, string> = {
  pending: '待受理',
  accepted: '已受理',
  in_progress: '处理中',
  completed: '已完成',
  closed: '已关闭',
};

export const repairStatusColors: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  accepted: 'bg-sky-100 text-sky-700',
  in_progress: 'bg-indigo-100 text-indigo-700',
  completed: 'bg-emerald-100 text-emerald-700',
  closed: 'bg-slate-100 text-slate-600',
};

export const repairTypeLabels: Record<string, string> = {
  plumbing: '水电管道',
  electrical: '电器设备',
  appliance: '家电故障',
  structure: '房屋结构',
  other: '其他问题',
};

export const repairUrgencyLabels: Record<string, string> = {
  low: '普通',
  medium: '较急',
  high: '紧急',
};

export const repairUrgencyColors: Record<string, string> = {
  low: 'bg-slate-100 text-slate-600',
  medium: 'bg-orange-100 text-orange-700',
  high: 'bg-rose-100 text-rose-700',
};
