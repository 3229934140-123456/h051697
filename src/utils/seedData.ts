import {
  Landlord,
  Tenant,
  Property,
  Contract,
  MeterReading,
  Bill,
  Deposit,
  Repair,
} from '../types';

export const seedLandlords = (): Landlord[] => {
  return [
    {
      id: 'landlord_001',
      name: '张房东',
      phone: '138****8888',
      avatar: '',
      password: '123456',
    },
  ];
};

export const seedTenants = (): Tenant[] => {
  return [
    {
      id: 'tenant_001',
      name: '李明',
      phone: '139****1111',
      avatar: '',
      password: '123456',
    },
    {
      id: 'tenant_002',
      name: '王芳',
      phone: '139****2222',
      avatar: '',
      password: '123456',
    },
    {
      id: 'tenant_003',
      name: '张伟',
      phone: '139****3333',
      avatar: '',
      password: '123456',
    },
  ];
};

export const seedProperties = (): Property[] => {
  return [
    {
      id: 'prop_001',
      landlordId: 'landlord_001',
      address: '北京市朝阳区建国路88号SOHO现代城A座1802室',
      type: 'apartment',
      area: 78,
      rentAmount: 5500,
      waterPrice: 5.5,
      electricPrice: 0.85,
      gasPrice: 2.63,
      propertyFee: 280,
      status: 'rented',
      tenantId: 'tenant_001',
      building: 'A座',
      room: '1802',
    },
    {
      id: 'prop_002',
      landlordId: 'landlord_001',
      address: '北京市海淀区中关村大街1号海龙大厦B座1205室',
      type: 'apartment',
      area: 65,
      rentAmount: 4800,
      waterPrice: 5.5,
      electricPrice: 0.85,
      gasPrice: 2.63,
      propertyFee: 230,
      status: 'rented',
      tenantId: 'tenant_002',
      building: 'B座',
      room: '1205',
    },
    {
      id: 'prop_003',
      landlordId: 'landlord_001',
      address: '北京市丰台区方庄路2号芳城园小区3号楼602室',
      type: 'house',
      area: 95,
      rentAmount: 6800,
      waterPrice: 5.5,
      electricPrice: 0.85,
      gasPrice: 2.63,
      propertyFee: 350,
      status: 'rented',
      tenantId: 'tenant_003',
      building: '3号楼',
      room: '602',
    },
    {
      id: 'prop_004',
      landlordId: 'landlord_001',
      address: '北京市通州区新华大街万达广场C座2201室',
      type: 'apartment',
      area: 88,
      rentAmount: 4200,
      waterPrice: 5.5,
      electricPrice: 0.85,
      gasPrice: 2.63,
      propertyFee: 320,
      status: 'vacant',
      building: 'C座',
      room: '2201',
    },
  ];
};

export const seedContracts = (): Contract[] => {
  return [
    {
      id: 'contract_001',
      propertyId: 'prop_001',
      tenantId: 'tenant_001',
      startDate: '2025-06-01',
      endDate: '2026-07-15',
      depositAmount: 11000,
      status: 'active',
      renewalStatus: 'pending',
    },
    {
      id: 'contract_002',
      propertyId: 'prop_002',
      tenantId: 'tenant_002',
      startDate: '2025-09-01',
      endDate: '2026-09-01',
      depositAmount: 9600,
      status: 'active',
      renewalStatus: 'pending',
    },
    {
      id: 'contract_003',
      propertyId: 'prop_003',
      tenantId: 'tenant_003',
      startDate: '2025-03-15',
      endDate: '2026-07-05',
      depositAmount: 13600,
      status: 'active',
      renewalStatus: 'pending',
    },
  ];
};

const getMonthBefore = (months: number): string => {
  const d = new Date();
  d.setMonth(d.getMonth() - months);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export const seedMeterReadings = (): MeterReading[] => {
  const readings: MeterReading[] = [];
  const configs = [
    {
      propId: 'prop_001',
      baseWater: 120,
      baseElectric: 850,
      baseGas: 180,
      waterDelta: 8,
      electricDelta: 180,
      gasDelta: 15,
    },
    {
      propId: 'prop_002',
      baseWater: 95,
      baseElectric: 620,
      baseGas: 140,
      waterDelta: 6,
      electricDelta: 140,
      gasDelta: 12,
    },
    {
      propId: 'prop_003',
      baseWater: 280,
      baseElectric: 1450,
      baseGas: 320,
      waterDelta: 12,
      electricDelta: 260,
      gasDelta: 22,
    },
  ];

  for (const cfg of configs) {
    for (let i = 6; i >= 0; i--) {
      const month = getMonthBefore(i);
      const multiplier = 6 - i + 1;
      const prevW = cfg.baseWater + (multiplier - 1) * cfg.waterDelta;
      const prevE = cfg.baseElectric + (multiplier - 1) * cfg.electricDelta;
      const prevG = cfg.baseGas + (multiplier - 1) * cfg.gasDelta;
      const curW = cfg.baseWater + multiplier * cfg.waterDelta;
      const curE = cfg.baseElectric + multiplier * cfg.electricDelta;
      const curG = cfg.baseGas + multiplier * cfg.gasDelta;

      readings.push({
        id: `mtr_${cfg.propId}_${month}`,
        propertyId: cfg.propId,
        month,
        waterReading: curW,
        electricReading: curE,
        gasReading: curG,
        prevWaterReading: prevW,
        prevElectricReading: prevE,
        prevGasReading: prevG,
        waterUsage: curW - prevW,
        electricUsage: curE - prevE,
        gasUsage: curG - prevG,
        createdAt: new Date().toISOString(),
      });
    }
  }

  return readings;
};

export const seedBills = (): Bill[] => {
  const now = new Date();
  const properties = seedProperties();
  const contracts = seedContracts();

  const bills: Bill[] = [];

  const billConfigs = [
    { propIdx: 0, tenantIdx: 0, baseRent: 5500, waterPrice: 5.5, electricPrice: 0.85, gasPrice: 2.63, propFee: 280, waterUsage: 8, electricUsage: 180, gasUsage: 15 },
    { propIdx: 1, tenantIdx: 1, baseRent: 4800, waterPrice: 5.5, electricPrice: 0.85, gasPrice: 2.63, propFee: 230, waterUsage: 6, electricUsage: 140, gasUsage: 12 },
    { propIdx: 2, tenantIdx: 2, baseRent: 6800, waterPrice: 5.5, electricPrice: 0.85, gasPrice: 2.63, propFee: 350, waterUsage: 12, electricUsage: 260, gasUsage: 22 },
  ];

  for (const cfg of billConfigs) {
    for (let i = 4; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const dueDate = new Date(d.getFullYear(), d.getMonth(), 15);

      const waterFee = +(cfg.waterUsage * cfg.waterPrice).toFixed(2);
      const electricFee = +(cfg.electricUsage * cfg.electricPrice).toFixed(2);
      const gasFee = +(cfg.gasUsage * cfg.gasPrice).toFixed(2);
      const total = +(cfg.baseRent + waterFee + electricFee + gasFee + cfg.propFee).toFixed(2);

      let status: Bill['status'];
      if (i >= 3) status = 'paid';
      else if (i === 2) status = 'paid';
      else if (i === 1) status = 'sent';
      else {
        status = dueDate < now ? 'overdue' : 'sent';
      }

      bills.push({
        id: `bill_${properties[cfg.propIdx].id}_${month}`,
        propertyId: properties[cfg.propIdx].id,
        tenantId: contracts[cfg.tenantIdx].tenantId,
        month,
        rentFee: cfg.baseRent,
        waterFee,
        electricFee,
        gasFee,
        propertyFee: cfg.propFee,
        waterUsage: cfg.waterUsage,
        electricUsage: cfg.electricUsage,
        gasUsage: cfg.gasUsage,
        totalAmount: total,
        status,
        dueDate: dueDate.toISOString().split('T')[0],
        paidDate: status === 'paid' ? new Date(dueDate.getTime() - 86400000 * 3).toISOString().split('T')[0] : undefined,
        paidMethod: status === 'paid' ? '微信支付' : undefined,
        createdAt: new Date(d.getFullYear(), d.getMonth() - 1, 28).toISOString(),
        sentAt: i < 4 ? new Date(d.getFullYear(), d.getMonth() - 1, 30).toISOString() : undefined,
      });
    }
  }

  return bills;
};

export const seedDeposits = (): Deposit[] => {
  const contracts = seedContracts();
  return contracts.map((c, idx) => ({
    id: `deposit_00${idx + 1}`,
    propertyId: c.propertyId,
    tenantId: c.tenantId,
    contractId: c.id,
    amount: c.depositAmount,
    status: 'held' as const,
    paidDate: c.startDate,
    deductions: [],
  }));
};

export const seedRepairs = (): Repair[] => {
  const now = new Date();
  const threeDaysAgo = new Date(now.getTime() - 86400000 * 3);
  const sevenDaysAgo = new Date(now.getTime() - 86400000 * 7);
  const fourteenDaysAgo = new Date(now.getTime() - 86400000 * 14);
  const oneDayAgo = new Date(now.getTime() - 86400000 * 1);

  return [
    {
      id: 'repair_001',
      propertyId: 'prop_001',
      tenantId: 'tenant_001',
      type: 'plumbing',
      title: '厨房水龙头漏水',
      description: '厨房水槽的水龙头关闭后仍然持续滴水，水量越来越大，怀疑是阀芯损坏。已尝试拧紧，但没有效果。',
      status: 'completed',
      createdAt: fourteenDaysAgo.toISOString(),
      urgency: 'medium',
      timeline: [
        { status: 'pending', remark: '租客提交报修', time: fourteenDaysAgo.toISOString(), operator: '李明', operatorRole: 'tenant' },
        { status: 'accepted', remark: '房东已受理，已联系维修师傅', time: new Date(fourteenDaysAgo.getTime() + 3600000 * 5).toISOString(), operator: '张房东', operatorRole: 'landlord' },
        { status: 'in_progress', remark: '维修师傅上门，更换阀芯', time: new Date(fourteenDaysAgo.getTime() + 86400000).toISOString(), operator: '张房东', operatorRole: 'landlord' },
        { status: 'completed', remark: '已修复完毕，测试正常', time: new Date(sevenDaysAgo.getTime() + 3600000 * 2).toISOString(), operator: '张房东', operatorRole: 'landlord' },
        { status: 'closed', remark: '租客确认验收无误', time: sevenDaysAgo.toISOString(), operator: '李明', operatorRole: 'tenant' },
      ],
      cost: 120,
    },
    {
      id: 'repair_002',
      propertyId: 'prop_002',
      tenantId: 'tenant_002',
      type: 'appliance',
      title: '空调制冷效果差',
      description: '卧室的壁挂式空调开制冷模式后出风不够凉，晚上室内温度降不下来，已清洗过滤网但没有改善。',
      status: 'in_progress',
      createdAt: threeDaysAgo.toISOString(),
      urgency: 'high',
      timeline: [
        { status: 'pending', remark: '租客提交报修', time: threeDaysAgo.toISOString(), operator: '王芳', operatorRole: 'tenant' },
        { status: 'accepted', remark: '已受理，安排空调师傅明天上午上门检修', time: new Date(threeDaysAgo.getTime() + 3600000 * 2).toISOString(), operator: '张房东', operatorRole: 'landlord' },
        { status: 'in_progress', remark: '师傅检测后发现缺氟，正在加氟处理', time: new Date(oneDayAgo.getTime() + 3600000 * 3).toISOString(), operator: '张房东', operatorRole: 'landlord' },
      ],
      cost: 300,
    },
    {
      id: 'repair_003',
      propertyId: 'prop_003',
      tenantId: 'tenant_003',
      type: 'electrical',
      title: '客厅灯开关失灵',
      description: '客厅主灯的墙壁开关按压后没有反应，需要按好几次才能开灯，偶尔还会有火花。',
      status: 'pending',
      createdAt: oneDayAgo.toISOString(),
      urgency: 'medium',
      timeline: [
        { status: 'pending', remark: '租客提交报修', time: oneDayAgo.toISOString(), operator: '张伟', operatorRole: 'tenant' },
      ],
    },
    {
      id: 'repair_004',
      propertyId: 'prop_001',
      tenantId: 'tenant_001',
      type: 'appliance',
      title: '冰箱不制冷',
      description: '冰箱冷冻室的东西都化了，冷藏也不凉，运行声音比平时大很多。',
      status: 'accepted',
      createdAt: new Date(now.getTime() - 3600000 * 8).toISOString(),
      urgency: 'high',
      timeline: [
        { status: 'pending', remark: '租客提交报修', time: new Date(now.getTime() - 3600000 * 8).toISOString(), operator: '李明', operatorRole: 'tenant' },
        { status: 'accepted', remark: '已联系维修师傅，预计今日下午上门', time: new Date(now.getTime() - 3600000 * 6).toISOString(), operator: '张房东', operatorRole: 'landlord' },
      ],
    },
  ];
};

export interface SeedData {
  landlords: Landlord[];
  tenants: Tenant[];
  properties: Property[];
  contracts: Contract[];
  meterReadings: MeterReading[];
  bills: Bill[];
  deposits: Deposit[];
  repairs: Repair[];
}

export const generateAllSeedData = (): SeedData => ({
  landlords: seedLandlords(),
  tenants: seedTenants(),
  properties: seedProperties(),
  contracts: seedContracts(),
  meterReadings: seedMeterReadings(),
  bills: seedBills(),
  deposits: seedDeposits(),
  repairs: seedRepairs(),
});
