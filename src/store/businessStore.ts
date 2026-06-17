import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Property,
  Contract,
  MeterReading,
  Bill,
  Deposit,
  Repair,
  RepairTimelineItem,
  DeductionItem,
  PropertyType,
  PropertyStatus,
  ContractStatus,
  RenewalStatus,
  RepairType,
  RepairStatus,
} from '../types';
import { generateAllSeedData, SeedData } from '../utils/seedData';
import { generateId } from '../utils/formatters';
import { calculateDueDate, checkOverdueAndUpdate, calculateDepositRefund } from '../utils/calculator';

interface BusinessStore {
  properties: Property[];
  contracts: Contract[];
  meterReadings: MeterReading[];
  bills: Bill[];
  deposits: Deposit[];
  repairs: Repair[];

  initSeedIfNeeded: () => void;

  addProperty: (
    data: Omit<Property, 'id' | 'landlordId' | 'status'> & { landlordId: string }
  ) => Property;
  updateProperty: (id: string, data: Partial<Property>) => void;
  deleteProperty: (id: string) => void;
  getPropertyById: (id: string) => Property | undefined;
  getPropertiesByLandlord: (landlordId: string) => Property[];
  getPropertiesByTenant: (tenantId: string) => Property[];

  addContract: (data: Omit<Contract, 'id' | 'status' | 'renewalStatus'>) => Contract;
  updateContract: (id: string, data: Partial<Contract>) => void;
  getContractByProperty: (propertyId: string) => Contract | undefined;
  getContractByTenant: (tenantId: string) => Contract | undefined;
  getExpiringContracts: (days?: number) => Contract[];
  updateRenewalStatus: (id: string, status: RenewalStatus) => void;

  addMeterReading: (
    data: Omit<MeterReading, 'id' | 'waterUsage' | 'electricUsage' | 'gasUsage' | 'createdAt'>
  ) => MeterReading;
  getLatestReadingByProperty: (propertyId: string) => MeterReading | undefined;
  getReadingsByProperty: (propertyId: string) => MeterReading[];
  getReadingByPropertyAndMonth: (propertyId: string, month: string) => MeterReading | undefined;

  addBill: (
    data: Omit<Bill, 'id' | 'status' | 'createdAt' | 'dueDate'> & { dueDate?: string }
  ) => Bill;
  updateBillStatus: (id: string, status: Bill['status'], extra?: Partial<Bill>) => void;
  sendBill: (id: string) => void;
  sendAllDraftBills: () => number;
  markBillPaid: (id: string, method?: string) => void;
  checkAndUpdateOverdueBills: () => void;
  getBillById: (id: string) => Bill | undefined;
  getBillsByProperty: (propertyId: string) => Bill[];
  getBillsByTenant: (tenantId: string) => Bill[];
  getBillsByMonth: (month: string) => Bill[];
  getBillsByStatus: (status: Bill['status']) => Bill[];
  getOverdueBills: () => Bill[];
  getTotalReceivable: (landlordId: string) => number;
  getTotalOverdue: (landlordId: string) => number;

  addDeposit: (data: Omit<Deposit, 'id' | 'status' | 'deductions'>) => Deposit;
  refundDeposit: (
    id: string,
    deductions: DeductionItem[],
    remark?: string
  ) => { refundAmount: number; totalDeductions: number };
  getDepositByContract: (contractId: string) => Deposit | undefined;
  getDepositsByLandlord: (landlordId: string) => Deposit[];
  getDepositsByTenant: (tenantId: string) => Deposit[];

  addRepair: (
    data: Omit<Repair, 'id' | 'status' | 'createdAt' | 'timeline'> & {
      tenantId: string;
      propertyId: string;
    }
  ) => Repair;
  updateRepairStatus: (
    id: string,
    status: RepairStatus,
    remark: string,
    operator: string,
    operatorRole: 'landlord' | 'tenant'
  ) => void;
  getRepairById: (id: string) => Repair | undefined;
  getRepairsByProperty: (propertyId: string) => Repair[];
  getRepairsByTenant: (tenantId: string) => Repair[];
  getRepairsByLandlord: (landlordId: string) => Repair[];
  getPendingRepairs: (landlordId: string) => Repair[];
}

const initSeed = (): SeedData => {
  const seeded = localStorage.getItem('rental_business_seeded');
  if (!seeded) {
    const seed = generateAllSeedData();
    localStorage.setItem('rental_business_seeded', 'true');
    return seed;
  }
  return {
    landlords: [],
    tenants: [],
    properties: [],
    contracts: [],
    meterReadings: [],
    bills: [],
    deposits: [],
    repairs: [],
  };
};

export const useBusinessStore = create<BusinessStore>()(
  persist(
    (set, get) => {
      const seed = initSeed();
      return {
        properties: seed.properties,
        contracts: seed.contracts,
        meterReadings: seed.meterReadings,
        bills: seed.bills,
        deposits: seed.deposits,
        repairs: seed.repairs,

        initSeedIfNeeded: () => {
          const currentState = get();
          if (
            currentState.properties.length === 0 &&
            currentState.contracts.length === 0
          ) {
            const seed = generateAllSeedData();
            set({
              properties: seed.properties,
              contracts: seed.contracts,
              meterReadings: seed.meterReadings,
              bills: seed.bills,
              deposits: seed.deposits,
              repairs: seed.repairs,
            });
          }
          get().checkAndUpdateOverdueBills();
        },

        addProperty: (data) => {
          const newProp: Property = {
            ...data,
            id: generateId('prop_'),
            status: 'vacant',
          } as Property;
          set((state) => ({ properties: [...state.properties, newProp] }));
          return newProp;
        },

        updateProperty: (id, data) => {
          set((state) => ({
            properties: state.properties.map((p) =>
              p.id === id ? { ...p, ...data } : p
            ),
          }));
        },

        deleteProperty: (id) => {
          set((state) => ({
            properties: state.properties.filter((p) => p.id !== id),
          }));
        },

        getPropertyById: (id) => get().properties.find((p) => p.id === id),
        getPropertiesByLandlord: (landlordId) =>
          get().properties.filter((p) => p.landlordId === landlordId),
        getPropertiesByTenant: (tenantId) =>
          get().properties.filter((p) => p.tenantId === tenantId),

        addContract: (data) => {
          const newContract: Contract = {
            ...data,
            id: generateId('contract_'),
            status: 'active',
            renewalStatus: 'pending',
          };
          set((state) => ({ contracts: [...state.contracts, newContract] }));
          get().updateProperty(data.propertyId, {
            status: 'rented',
            tenantId: data.tenantId,
          });
          return newContract;
        },

        updateContract: (id, data) => {
          set((state) => ({
            contracts: state.contracts.map((c) =>
              c.id === id ? { ...c, ...data } : c
            ),
          }));
        },

        getContractByProperty: (propertyId) =>
          get().contracts.find(
            (c) => c.propertyId === propertyId && c.status === 'active'
          ),
        getContractByTenant: (tenantId) =>
          get().contracts.find(
            (c) => c.tenantId === tenantId && c.status === 'active'
          ),
        getExpiringContracts: (days = 30) => {
          const now = new Date();
          const deadline = new Date();
          deadline.setDate(deadline.getDate() + days);
          return get().contracts.filter((c) => {
            if (c.status !== 'active') return false;
            const end = new Date(c.endDate);
            return end >= now && end <= deadline;
          });
        },
        updateRenewalStatus: (id, status) => {
          get().updateContract(id, { renewalStatus: status });
        },

        addMeterReading: (data) => {
          const reading: MeterReading = {
            ...data,
            id: generateId('mtr_'),
            waterUsage: +(data.waterReading - data.prevWaterReading).toFixed(2),
            electricUsage: +(data.electricReading - data.prevElectricReading).toFixed(2),
            gasUsage: +(data.gasReading - data.prevGasReading).toFixed(2),
            createdAt: new Date().toISOString(),
          };
          set((state) => ({
            meterReadings: [...state.meterReadings, reading],
          }));
          return reading;
        },

        getLatestReadingByProperty: (propertyId) => {
          const readings = get()
            .getReadingsByProperty(propertyId)
            .sort((a, b) => b.month.localeCompare(a.month));
          return readings[0];
        },
        getReadingsByProperty: (propertyId) =>
          get().meterReadings.filter((m) => m.propertyId === propertyId),
        getReadingByPropertyAndMonth: (propertyId, month) =>
          get().meterReadings.find(
            (m) => m.propertyId === propertyId && m.month === month
          ),

        addBill: (data) => {
          const newBill: Bill = {
            ...data,
            id: generateId('bill_'),
            status: 'draft',
            dueDate: data.dueDate || calculateDueDate(),
            createdAt: new Date().toISOString(),
          };
          set((state) => ({ bills: [...state.bills, newBill] }));
          return newBill;
        },

        updateBillStatus: (id, status, extra = {}) => {
          set((state) => ({
            bills: state.bills.map((b) =>
              b.id === id ? { ...b, status, ...extra } : b
            ),
          }));
        },

        sendBill: (id) => {
          get().updateBillStatus(id, 'sent', {
            sentAt: new Date().toISOString(),
          });
        },
        sendAllDraftBills: () => {
          const drafts = get().bills.filter((b) => b.status === 'draft');
          drafts.forEach((b) => get().sendBill(b.id));
          return drafts.length;
        },
        markBillPaid: (id, method = '在线支付') => {
          get().updateBillStatus(id, 'paid', {
            paidDate: new Date().toISOString().split('T')[0],
            paidMethod: method,
          });
        },
        checkAndUpdateOverdueBills: () => {
          const { bills } = get();
          bills.forEach((b) => {
            const newStatus = checkOverdueAndUpdate(b.dueDate, b.status) as Bill['status'];
            if (newStatus !== b.status) {
              get().updateBillStatus(b.id, newStatus);
            }
          });
        },

        getBillById: (id) => get().bills.find((b) => b.id === id),
        getBillsByProperty: (propertyId) =>
          get().bills.filter((b) => b.propertyId === propertyId).sort((a, b) => b.month.localeCompare(a.month)),
        getBillsByTenant: (tenantId) =>
          get().bills.filter((b) => b.tenantId === tenantId).sort((a, b) => b.month.localeCompare(a.month)),
        getBillsByMonth: (month) => get().bills.filter((b) => b.month === month),
        getBillsByStatus: (status) => get().bills.filter((b) => b.status === status),
        getOverdueBills: () => get().bills.filter((b) => b.status === 'overdue'),

        getTotalReceivable: (landlordId) => {
          const props = get().getPropertiesByLandlord(landlordId);
          const propIds = props.map((p) => p.id);
          return get()
            .bills.filter(
              (b) => propIds.includes(b.propertyId) && b.status !== 'paid'
            )
            .reduce((sum, b) => sum + b.totalAmount, 0);
        },
        getTotalOverdue: (landlordId) => {
          const props = get().getPropertiesByLandlord(landlordId);
          const propIds = props.map((p) => p.id);
          return get()
            .bills.filter(
              (b) => propIds.includes(b.propertyId) && b.status === 'overdue'
            )
            .reduce((sum, b) => sum + b.totalAmount, 0);
        },

        addDeposit: (data) => {
          const deposit: Deposit = {
            ...data,
            id: generateId('dep_'),
            status: 'held',
            deductions: [],
          };
          set((state) => ({ deposits: [...state.deposits, deposit] }));
          return deposit;
        },
        refundDeposit: (id, deductions, remark) => {
          const deposit = get().deposits.find((d) => d.id === id);
          if (!deposit) return { refundAmount: 0, totalDeductions: 0 };
          const { totalDeductions, refundAmount } = calculateDepositRefund(
            deposit.amount,
            deductions
          );
          const newStatus: Deposit['status'] =
            totalDeductions === 0 ? 'refunded' : 'partially_refunded';
          set((state) => ({
            deposits: state.deposits.map((d) =>
              d.id === id
                ? {
                    ...d,
                    status: newStatus,
                    deductions,
                    refundAmount,
                    refundDate: new Date().toISOString().split('T')[0],
                    remark,
                  }
                : d
            ),
          }));
          return { refundAmount, totalDeductions };
        },
        getDepositByContract: (contractId) =>
          get().deposits.find((d) => d.contractId === contractId),
        getDepositsByLandlord: (landlordId) => {
          const props = get().getPropertiesByLandlord(landlordId);
          const propIds = props.map((p) => p.id);
          return get().deposits.filter((d) => propIds.includes(d.propertyId));
        },
        getDepositsByTenant: (tenantId) =>
          get().deposits.filter((d) => d.tenantId === tenantId),

        addRepair: (data) => {
          const repair: Repair = {
            ...data,
            id: generateId('rep_'),
            status: 'pending',
            createdAt: new Date().toISOString(),
            timeline: [
              {
                status: 'pending',
                remark: '租客提交报修申请',
                time: new Date().toISOString(),
                operator: '',
                operatorRole: 'tenant',
              },
            ],
          };
          set((state) => ({ repairs: [...state.repairs, repair] }));
          return repair;
        },
        updateRepairStatus: (id, status, remark, operator, operatorRole) => {
          const timelineItem: RepairTimelineItem = {
            status,
            remark,
            time: new Date().toISOString(),
            operator,
            operatorRole,
          };
          set((state) => ({
            repairs: state.repairs.map((r) =>
              r.id === id
                ? {
                    ...r,
                    status,
                    timeline: [...r.timeline, timelineItem],
                  }
                : r
            ),
          }));
        },
        getRepairById: (id) => get().repairs.find((r) => r.id === id),
        getRepairsByProperty: (propertyId) =>
          get().repairs.filter((r) => r.propertyId === propertyId).sort((a, b) =>
            b.createdAt.localeCompare(a.createdAt)
          ),
        getRepairsByTenant: (tenantId) =>
          get().repairs.filter((r) => r.tenantId === tenantId).sort((a, b) =>
            b.createdAt.localeCompare(a.createdAt)
          ),
        getRepairsByLandlord: (landlordId) => {
          const props = get().getPropertiesByLandlord(landlordId);
          const propIds = props.map((p) => p.id);
          return get()
            .repairs.filter((r) => propIds.includes(r.propertyId))
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        },
        getPendingRepairs: (landlordId) => {
          return get()
            .getRepairsByLandlord(landlordId)
            .filter((r) => r.status === 'pending');
        },
      };
    },
    {
      name: 'rental_business_store',
    }
  )
);
