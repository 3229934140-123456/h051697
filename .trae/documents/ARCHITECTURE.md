## 1. 架构设计

纯前端SPA架构，使用本地状态管理（Zustand）+ localStorage持久化存储模拟后端数据。演示环境内置Mock数据，无需真实后端服务即可完整体验全部功能。

```mermaid
flowchart LR
    A["浏览器客户端"] --> B["React 18 应用层"]
    B --> C["状态管理层 Zustand"]
    C --> D["工具层 Utils"]
    C --> E["组件层 Components"]
    D --> F["localStorage 持久化"]
    E --> G["UI层 Pages"]
    G --> H["路由层 React Router"]
```

## 2. 技术说明

- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite@5
- **样式方案**：TailwindCSS@3
- **状态管理**：Zustand@4
- **路由管理**：React Router DOM@6
- **图标库**：lucide-react
- **PDF生成**：jsPDF（模拟，实际通过打印样式+下载Blob实现）
- **数据持久化**：localStorage（内置初始化Mock数据）
- **初始化模板**：react-ts（纯前端，不包含Express后端）

## 3. 路由定义

| 路由 | 页面 | 角色权限 | 用途 |
|------|------|----------|------|
| /login | 登录页 | 公开 | 角色选择和账号登录 |
| /landlord/dashboard | 房东控制台 | 房东 | 房源概览、账单状态、快捷操作 |
| /landlord/properties | 房源管理 | 房东 | 房源CRUD、单价配置、合同绑定 |
| /landlord/metering | 水电抄表 | 房东 | 录入抄表数据、自动计算费用 |
| /landlord/bills | 账单中心 | 房东 | 账单列表、推送、状态管理 |
| /landlord/deposits | 押金管理 | 房东 | 押金记录、退房结算、退押流程 |
| /landlord/repairs | 报修管理 | 房东 | 报修跟进、状态更新、处理记录 |
| /landlord/reminders | 合同提醒 | 房东 | 到期提醒、续租确认 |
| /tenant/dashboard | 租客控制台 | 租客 | 我的账单、合同信息、快捷入口 |
| /tenant/bills | 我的账单 | 租客 | 账单列表、详情、历史记录 |
| /tenant/bill/:id | 账单详情 | 租客 | 费用明细、在线支付、PDF下载 |
| /tenant/repairs | 我的报修 | 租客 | 提交报修、查看进度 |
| /tenant/reminders | 合同提醒 | 租客 | 到期提醒、续租确认 |

## 4. 数据模型（无后端API，使用TypeScript类型）

### 4.1 实体关系图

```mermaid
erDiagram
    LANDLORD ||--o{ PROPERTY : 拥有
    PROPERTY ||--o{ CONTRACT : 绑定
    PROPERTY ||--o{ METER_READING : 抄录
    PROPERTY ||--o{ BILL : 生成
    PROPERTY ||--o{ DEPOSIT : 关联
    CONTRACT ||--o| TENANT : 承租
    TENANT ||--o{ BILL : 支付
    TENANT ||--o{ REPAIR : 提交
    PROPERTY ||--o{ REPAIR : 关联

    LANDLORD {
        string id PK
        string name
        string phone
        string avatar
    }

    TENANT {
        string id PK
        string name
        string phone
        string avatar
        string password
    }

    PROPERTY {
        string id PK
        string landlordId FK
        string address
        string type
        number area
        number rentAmount
        number waterPrice
        number electricPrice
        number gasPrice
        number propertyFee
        string status
    }

    CONTRACT {
        string id PK
        string propertyId FK
        string tenantId FK
        date startDate
        date endDate
        number depositAmount
        string status
        string renewalStatus
    }

    METER_READING {
        string id PK
        string propertyId FK
        string month
        number waterReading
        number electricReading
        number gasReading
        number waterUsage
        number electricUsage
        number gasUsage
    }

    BILL {
        string id PK
        string propertyId FK
        string tenantId FK
        string month
        number rentFee
        number waterFee
        number electricFee
        number gasFee
        number propertyFee
        number totalAmount
        string status
        date dueDate
        date paidDate
    }

    DEPOSIT {
        string id PK
        string propertyId FK
        string tenantId FK
        number amount
        string status
        date paidDate
        date refundDate
        number refundAmount
        array deductions
    }

    REPAIR {
        string id PK
        string propertyId FK
        string tenantId FK
        string type
        string title
        string description
        string status
        date createdAt
        array timeline
    }
```

### 4.2 核心类型定义

```typescript
type UserRole = 'landlord' | 'tenant';

interface Landlord {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  password: string;
}

interface Tenant {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  password: string;
}

interface Property {
  id: string;
  landlordId: string;
  address: string;
  type: 'apartment' | 'house' | 'shop' | 'other';
  area: number;
  rentAmount: number;
  waterPrice: number;
  electricPrice: number;
  gasPrice: number;
  propertyFee: number;
  status: 'vacant' | 'rented' | 'maintenance';
  tenantId?: string;
}

interface Contract {
  id: string;
  propertyId: string;
  tenantId: string;
  startDate: string;
  endDate: string;
  depositAmount: number;
  status: 'active' | 'expired' | 'terminated';
  renewalStatus: 'pending' | 'confirmed_renew' | 'confirmed_no_renew';
}

interface MeterReading {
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
}

type BillStatus = 'draft' | 'sent' | 'paid' | 'overdue';

interface Bill {
  id: string;
  propertyId: string;
  tenantId: string;
  month: string;
  rentFee: number;
  waterFee: number;
  electricFee: number;
  gasFee: number;
  propertyFee: number;
  totalAmount: number;
  status: BillStatus;
  dueDate: string;
  paidDate?: string;
  paidMethod?: string;
  createdAt: string;
  sentAt?: string;
}

type DepositStatus = 'held' | 'partially_refunded' | 'refunded';

interface DeductionItem {
  name: string;
  amount: number;
  reason: string;
}

interface Deposit {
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
}

type RepairStatus = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'closed';
type RepairType = 'plumbing' | 'electrical' | 'appliance' | 'structure' | 'other';

interface RepairTimelineItem {
  status: RepairStatus;
  remark: string;
  time: string;
  operator: string;
}

interface Repair {
  id: string;
  propertyId: string;
  tenantId: string;
  type: RepairType;
  title: string;
  description: string;
  status: RepairStatus;
  createdAt: string;
  timeline: RepairTimelineItem[];
}
```

## 5. Zustand Store 设计

### 5.1 Store 模块划分

```
useAuthStore        - 登录状态、角色切换、当前用户
usePropertyStore    - 房源CRUD、单价配置
useContractStore    - 合同管理、到期提醒
useMeterStore       - 抄表记录、用量计算
useBillStore        - 账单生成、推送、支付状态
useDepositStore     - 押金管理、退押结算
useRepairStore      - 报修单、状态流转
useUINotification   - 全局通知、操作反馈
```

## 6. Mock 初始数据

内置以下演示数据（首屏加载时自动注入 localStorage）：

| 数据 | 数量 | 说明 |
|------|------|------|
| 房东账号 | 1 | 张房东 / 123456 |
| 租客账号 | 3 | 分别绑定3套房源 |
| 房源 | 4 | 3套在租、1套空置 |
| 合同 | 3 | 1份30天内到期 |
| 抄表记录 | 6个月 | 覆盖3套在租房源 |
| 账单 | 12条 | 含已支付、待支付、逾期 |
| 押金记录 | 3条 | 与在租合同对应 |
| 报修单 | 4条 | 包含各状态各1条 |

## 7. 项目结构

```
src/
├── components/          # 可复用UI组件
│   ├── ui/             # 基础UI（Button、Card、Modal、Table等）
│   ├── layout/         # 布局组件（Sidebar、Header、RoleBasedLayout）
│   └── features/       # 业务组件（BillCard、PropertyCard、RepairTimeline等）
├── pages/              # 路由页面
│   ├── Login.tsx
│   ├── landlord/
│   │   ├── Dashboard.tsx
│   │   ├── Properties.tsx
│   │   ├── Metering.tsx
│   │   ├── Bills.tsx
│   │   ├── Deposits.tsx
│   │   ├── Repairs.tsx
│   │   └── Reminders.tsx
│   └── tenant/
│       ├── Dashboard.tsx
│       ├── Bills.tsx
│       ├── BillDetail.tsx
│       ├── Repairs.tsx
│       └── Reminders.tsx
├── store/              # Zustand状态管理
│   ├── authStore.ts
│   ├── propertyStore.ts
│   ├── contractStore.ts
│   ├── meterStore.ts
│   ├── billStore.ts
│   ├── depositStore.ts
│   └── repairStore.ts
├── types/              # TypeScript类型定义
│   └── index.ts
├── utils/              # 工具函数
│   ├── formatters.ts   # 金额/日期格式化
│   ├── calculator.ts   # 水电用量/费用计算
│   ├── pdf.ts          # 账单PDF生成
│   └── seedData.ts     # Mock数据生成
├── hooks/              # 自定义Hooks
│   ├── useAuth.ts
│   └── useRoleRoute.ts
├── App.tsx             # 路由入口
├── main.tsx            # 应用入口
└── index.css           # 全局样式与Tailwind
```
