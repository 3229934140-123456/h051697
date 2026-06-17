export type UserRole = 'landlord' | 'tenant';

export interface Landlord {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  password: string;
}

export interface Tenant {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  password: string;
}

export type PropertyType = 'apartment' | 'house' | 'shop' | 'other';
export type PropertyStatus = 'vacant' | 'rented' | 'maintenance';

export interface Property {
  id: string;
  landlordId: string;
  address: string;
  type: PropertyType;
  area: number;
  rentAmount: number;
  waterPrice: number;
  electricPrice: number;
  gasPrice: number;
  propertyFee: number;
  status: PropertyStatus;
  tenantId?: string;
  building?: string;
  room?: string;
}

export type ContractStatus = 'active' | 'expired' | 'terminated';
export type RenewalStatus = 'pending' | 'confirmed_renew' | 'confirmed_no_renew';

export interface Contract {
  id: string;
  propertyId: string;
  tenantId: string;
  startDate: string;
  endDate: string;
  depositAmount: number;
  status: ContractStatus;
  renewalStatus: RenewalStatus;
}

export interface MeterReading {
  id: string;
  propertyId: string;
  month: string;
  waterReading: number;
  electricReading: number;
  gasReading: number;
  prevWaterReading: number;
  prevElectricReading: number;
  prevGasReading: number;
  waterUsage: number;
  electricUsage: number;
  gasUsage: number;
  createdAt: string;
}

export type BillStatus = 'draft' | 'sent' | 'paid' | 'overdue';

export interface Bill {
  id: string;
  propertyId: string;
  tenantId: string;
  month: string;
  rentFee: number;
  waterFee: number;
  electricFee: number;
  gasFee: number;
  propertyFee: number;
  waterUsage: number;
  electricUsage: number;
  gasUsage: number;
  otherFee?: number;
  otherFeeName?: string;
  totalAmount: number;
  status: BillStatus;
  dueDate: string;
  paidDate?: string;
  paidMethod?: string;
  createdAt: string;
  sentAt?: string;
}

export type DepositStatus = 'held' | 'partially_refunded' | 'refunded';

export interface DeductionItem {
  name: string;
  amount: number;
  reason: string;
}

export interface Deposit {
  id: string;
  propertyId: string;
  tenantId: string;
  contractId: string;
  amount: number;
  status: DepositStatus;
  paidDate: string;
  refundDate?: string;
  refundAmount?: number;
  deductions: DeductionItem[];
  remark?: string;
}

export type RepairStatus = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'closed';
export type RepairType = 'plumbing' | 'electrical' | 'appliance' | 'structure' | 'other';

export interface RepairTimelineItem {
  status: RepairStatus;
  remark: string;
  time: string;
  operator: string;
  operatorRole: UserRole;
}

export interface Repair {
  id: string;
  propertyId: string;
  tenantId: string;
  type: RepairType;
  title: string;
  description: string;
  status: RepairStatus;
  createdAt: string;
  timeline: RepairTimelineItem[];
  urgency?: 'low' | 'medium' | 'high';
  images?: string[];
  cost?: number;
}

export interface AuthState {
  isLoggedIn: boolean;
  role: UserRole | null;
  user: Landlord | Tenant | null;
  userId: string | null;
}

export interface NotificationItem {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message?: string;
  duration?: number;
}
