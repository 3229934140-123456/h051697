import { Property } from '../types';

export interface UsageResult {
  waterUsage: number;
  electricUsage: number;
  gasUsage: number;
}

export interface FeeResult {
  waterFee: number;
  electricFee: number;
  gasFee: number;
  propertyFee: number;
  rentFee: number;
  totalAmount: number;
}

export const calculateUsage = (
  currentReadings: { water: number; electric: number; gas: number },
  prevReadings: { water: number; electric: number; gas: number }
): UsageResult => {
  return {
    waterUsage: Math.max(0, Number((currentReadings.water - prevReadings.water).toFixed(2))),
    electricUsage: Math.max(0, Number((currentReadings.electric - prevReadings.electric).toFixed(2))),
    gasUsage: Math.max(0, Number((currentReadings.gas - prevReadings.gas).toFixed(2))),
  };
};

export const calculateFees = (
  usage: UsageResult,
  property: Property
): FeeResult => {
  const waterFee = Number((usage.waterUsage * property.waterPrice).toFixed(2));
  const electricFee = Number((usage.electricUsage * property.electricPrice).toFixed(2));
  const gasFee = Number((usage.gasUsage * property.gasPrice).toFixed(2));
  const propertyFee = Number(property.propertyFee.toFixed(2));
  const rentFee = Number(property.rentAmount.toFixed(2));
  const totalAmount = Number(
    (waterFee + electricFee + gasFee + propertyFee + rentFee).toFixed(2)
  );

  return {
    waterFee,
    electricFee,
    gasFee,
    propertyFee,
    rentFee,
    totalAmount,
  };
};

export const calculateDueDate = (fromDate: string = new Date().toISOString(), days: number = 10): string => {
  const date = new Date(fromDate);
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

export const isOverdue = (dueDate: string, paidDate?: string): boolean => {
  if (paidDate) return false;
  const due = new Date(dueDate);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now.getTime() > due.getTime();
};

export const checkOverdueAndUpdate = (dueDate: string, status: string): string => {
  if (status === 'paid' || status === 'overdue') return status;
  return isOverdue(dueDate) ? 'overdue' : status;
};

export interface RefundResult {
  totalDeductions: number;
  refundAmount: number;
}

export const calculateDepositRefund = (
  depositAmount: number,
  deductions: { amount: number }[]
): RefundResult => {
  const totalDeductions = Number(
    deductions.reduce((sum, item) => sum + (item.amount || 0), 0).toFixed(2)
  );
  const refundAmount = Number(Math.max(0, depositAmount - totalDeductions).toFixed(2));
  return { totalDeductions, refundAmount };
};
