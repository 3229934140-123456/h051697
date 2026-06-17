import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Home as HomeIcon,
  Maximize2,
  Banknote,
  Building2,
  Droplets,
  Zap,
  Flame,
  FileEdit,
  Gauge,
  FileText,
  Phone,
  CalendarDays,
  Clock,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/authStore';
import { useBusinessStore } from '@/store/businessStore';
import { useNotificationStore } from '@/store/notificationStore';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import {
  Modal,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from '@/components/ui/Modal';
import { Select, SelectOption } from '@/components/ui/Select';
import { PropertyStatusBadge } from '@/components/features/StatusBadge';
import {
  cn,
  formatCurrency,
  formatDate,
  getDaysRemaining,
  propertyTypeLabels,
} from '@/utils/formatters';
import type { Property, PropertyType } from '@/types';

type TabType = 'all' | 'rented' | 'vacant';

export default function Properties() {
  const { requireAuth, userId } = useAuth();
  requireAuth('landlord');
  const navigate = useNavigate();
  const landlordId = useAuthStore((s) => s.userId) || userId;
  const getTenantById = useAuthStore((s) => s.getTenantById);
  const success = useNotificationStore((s) => s.success);

  const getPropertiesByLandlord = useBusinessStore((s) => s.getPropertiesByLandlord);
  const addProperty = useBusinessStore((s) => s.addProperty);
  const updateProperty = useBusinessStore((s) => s.updateProperty);
  const getContractByProperty = useBusinessStore((s) => s.getContractByProperty);

  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [editPriceModalOpen, setEditPriceModalOpen] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);

  const [formData, setFormData] = useState({
    address: '',
    building: '',
    room: '',
    type: 'apartment' as PropertyType,
    area: '',
    rentAmount: '',
    waterPrice: '',
    electricPrice: '',
    gasPrice: '',
    propertyFee: '',
  });

  const [editPriceData, setEditPriceData] = useState({
    waterPrice: '',
    electricPrice: '',
    gasPrice: '',
    propertyFee: '',
  });

  const properties = useMemo(
    () => (landlordId ? getPropertiesByLandlord(landlordId) : []),
    [landlordId, getPropertiesByLandlord]
  );

  const filteredProperties = useMemo(() => {
    switch (activeTab) {
      case 'rented':
        return properties.filter((p) => p.status === 'rented');
      case 'vacant':
        return properties.filter((p) => p.status === 'vacant');
      default:
        return properties;
    }
  }, [properties, activeTab]);

  const allCount = properties.length;
  const rentedCount = properties.filter((p) => p.status === 'rented').length;
  const vacantCount = properties.filter((p) => p.status === 'vacant').length;

  const resetForm = () => {
    setFormData({
      address: '',
      building: '',
      room: '',
      type: 'apartment',
      area: '',
      rentAmount: '',
      waterPrice: '',
      electricPrice: '',
      gasPrice: '',
      propertyFee: '',
    });
  };

  const handleAddSubmit = () => {
    if (!landlordId) return;
    if (!formData.address.trim()) {
      return;
    }
    addProperty({
      landlordId,
      address: formData.address.trim(),
      building: formData.building.trim(),
      room: formData.room.trim(),
      type: formData.type,
      area: Number(formData.area) || 0,
      rentAmount: Number(formData.rentAmount) || 0,
      waterPrice: Number(formData.waterPrice) || 0,
      electricPrice: Number(formData.electricPrice) || 0,
      gasPrice: Number(formData.gasPrice) || 0,
      propertyFee: Number(formData.propertyFee) || 0,
    });
    success('新增成功', '房源已添加到您的房源列表');
    setAddModalOpen(false);
    resetForm();
  };

  const openEditPrice = (property: Property) => {
    setEditingProperty(property);
    setEditPriceData({
      waterPrice: String(property.waterPrice),
      electricPrice: String(property.electricPrice),
      gasPrice: String(property.gasPrice),
      propertyFee: String(property.propertyFee),
    });
    setEditPriceModalOpen(true);
  };

  const handleEditPriceSubmit = () => {
    if (!editingProperty) return;
    updateProperty(editingProperty.id, {
      waterPrice: Number(editPriceData.waterPrice) || 0,
      electricPrice: Number(editPriceData.electricPrice) || 0,
      gasPrice: Number(editPriceData.gasPrice) || 0,
      propertyFee: Number(editPriceData.propertyFee) || 0,
    });
    success('配置成功', '房源单价已更新');
    setEditPriceModalOpen(false);
    setEditingProperty(null);
  };

  const getPropertyTenantInfo = (property: Property) => {
    const contract = getContractByProperty(property.id);
    const tenant = property.tenantId ? getTenantById(property.tenantId) : undefined;
    return { contract, tenant };
  };

  const tabs: { key: TabType; label: string; count: number }[] = [
    { key: 'all', label: '全部', count: allCount },
    { key: 'rented', label: '在租', count: rentedCount },
    { key: 'vacant', label: '空置', count: vacantCount },
  ];

  return (
    <div className="flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            房源管理
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            管理您的所有出租房源信息
          </p>
        </div>
        <Button
          size="lg"
          className="bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-700 hover:to-emerald-700 shadow-lg shadow-teal-500/20"
          onClick={() => setAddModalOpen(true)}
        >
          <Plus className="h-5 w-5" />
          新增房源
        </Button>
      </div>

      <div className="inline-flex h-11 w-fit items-center gap-1 rounded-2xl bg-slate-100 p-1">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'inline-flex h-9 items-center gap-1.5 rounded-xl px-5 text-sm font-medium transition-all',
              activeTab === tab.key
                ? 'bg-white text-slate-900 shadow-sm shadow-slate-900/5'
                : 'text-slate-600 hover:text-slate-900'
            )}
          >
            {tab.label}
            <Badge
              variant={activeTab === tab.key ? 'info' : 'default'}
              className={cn(
                '!px-2 !py-0 text-[10px]',
                activeTab === tab.key
                  ? 'bg-teal-50 text-teal-700 border-teal-200'
                  : ''
              )}
            >
              {tab.count}
            </Badge>
          </button>
        ))}
      </div>

      {filteredProperties.length === 0 ? (
        <Card>
          <div className="flex flex-col items-center justify-center py-20 text-slate-400">
            <HomeIcon className="h-16 w-16 mb-4 opacity-40" />
            <p className="text-base font-medium text-slate-600">暂无房源</p>
            <p className="text-sm mt-1">
              {activeTab === 'vacant'
                ? '当前没有空置房源'
                : activeTab === 'rented'
                ? '当前没有在租房源'
                : '点击右上角「新增房源」开始添加'}
            </p>
            {activeTab === 'all' && (
              <Button
                className="mt-4"
                onClick={() => setAddModalOpen(true)}
              >
                <Plus className="h-4 w-4" />
                添加第一个房源
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredProperties.map((property) => {
            const { contract, tenant } = getPropertyTenantInfo(property);
            const daysRemaining = contract
              ? getDaysRemaining(contract.endDate)
              : 0;
            const isContractUrgent = contract && daysRemaining < 30 && daysRemaining >= 0;
            return (
              <Card
                key={property.id}
                className="hover:shadow-lg hover:shadow-slate-900/[0.06] hover:-translate-y-0.5 transition-all duration-200"
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Badge
                        variant="info"
                        className="bg-teal-50 text-teal-700 border-teal-200"
                      >
                        {propertyTypeLabels[property.type]}
                      </Badge>
                      <PropertyStatusBadge status={property.status} />
                    </div>
                  </div>

                  <div className="mb-4">
                    <h3 className="text-lg font-semibold text-slate-900 line-clamp-1 mb-1">
                      {property.address}
                    </h3>
                    <p className="text-sm text-slate-500">
                      {property.building || ''}
                      {property.room ? ` · ${property.room}` : ''}
                    </p>
                  </div>

                  <div className="space-y-2.5 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-slate-500">
                        <Maximize2 className="h-4 w-4" />
                        面积
                      </span>
                      <span className="font-medium text-slate-700">
                        {property.area} ㎡
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-slate-500">
                        <Banknote className="h-4 w-4" />
                        月租
                      </span>
                      <span className="text-xl font-bold text-teal-600">
                        ¥{property.rentAmount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-slate-500">
                        <Building2 className="h-4 w-4" />
                        物业费
                      </span>
                      <span className="font-medium text-slate-700">
                        {formatCurrency(property.propertyFee)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 pb-4 mb-4 text-xs text-slate-400 border-b border-slate-100">
                    <span className="flex items-center gap-1">
                      <Droplets className="h-3.5 w-3.5" />
                      水 ¥{property.waterPrice}/吨
                    </span>
                    <span className="flex items-center gap-1">
                      <Zap className="h-3.5 w-3.5" />
                      电 ¥{property.electricPrice}/度
                    </span>
                    <span className="flex items-center gap-1">
                      <Flame className="h-3.5 w-3.5" />
                      燃 ¥{property.gasPrice}/方
                    </span>
                  </div>

                  {tenant && contract ? (
                    <div className="mb-4 p-3 rounded-xl bg-gradient-to-r from-slate-50 to-teal-50/50 border border-slate-100">
                      <div className="flex items-center gap-3">
                        <div
                          className={cn(
                            'flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold',
                            isContractUrgent
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-teal-100 text-teal-700'
                          )}
                        >
                          {tenant.name.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-semibold text-slate-900 truncate">
                              {tenant.name}
                            </span>
                            {isContractUrgent && (
                              <Badge variant="warning" className="text-[10px] !py-0">
                                剩 {daysRemaining} 天
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                            <Phone className="h-3 w-3" />
                            {tenant.phone}
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 pt-3 border-t border-slate-200/70 text-xs text-slate-500 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1">
                            <CalendarDays className="h-3 w-3" />
                            合同期
                          </span>
                          <span className="text-slate-600">
                            {formatDate(contract.startDate, 'short')} ~{' '}
                            {formatDate(contract.endDate, 'short')}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            剩余
                          </span>
                          <span
                            className={cn(
                              'font-medium',
                              daysRemaining < 0
                                ? 'text-rose-600'
                                : isContractUrgent
                                ? 'text-amber-600'
                                : 'text-slate-600'
                            )}
                          >
                            {daysRemaining < 0 ? '已到期' : `${daysRemaining} 天`}
                          </span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="mb-4 p-3 rounded-xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-400">
                      暂无租客信息
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      className="!px-2 text-xs"
                      onClick={() => openEditPrice(property)}
                    >
                      <FileEdit className="h-3.5 w-3.5" />
                      配置单价
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="!px-2 text-xs"
                      onClick={() => navigate('/landlord/meter-readings')}
                    >
                      <Gauge className="h-3.5 w-3.5" />
                      抄表录入
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="!px-2 text-xs"
                      onClick={() => navigate('/landlord/bills')}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      查看账单
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={addModalOpen}
        onClose={() => {
          setAddModalOpen(false);
          resetForm();
        }}
      >
        <ModalHeader>
          <h2 className="text-xl font-bold text-slate-900">新增房源</h2>
          <p className="text-sm text-slate-500">
            填写房源基本信息，水电单价可后续修改
          </p>
        </ModalHeader>
        <ModalBody>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="address">房源地址 *</Label>
              <Input
                id="address"
                placeholder="例如：朝阳区建国路88号"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="building">楼栋</Label>
                <Input
                  id="building"
                  placeholder="例如：A座"
                  value={formData.building}
                  onChange={(e) =>
                    setFormData({ ...formData, building: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="room">房间号</Label>
                <Input
                  id="room"
                  placeholder="例如：1203"
                  value={formData.room}
                  onChange={(e) =>
                    setFormData({ ...formData, room: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">房源类型</Label>
                <Select
                  id="type"
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      type: e.target.value as PropertyType,
                    })
                  }
                >
                  <SelectOption value="apartment">公寓</SelectOption>
                  <SelectOption value="house">整租住宅</SelectOption>
                  <SelectOption value="shop">商铺</SelectOption>
                  <SelectOption value="other">其他</SelectOption>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="area">面积 (㎡)</Label>
                <Input
                  id="area"
                  type="number"
                  placeholder="例如：68.5"
                  value={formData.area}
                  onChange={(e) =>
                    setFormData({ ...formData, area: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="rentAmount">月租金 (元)</Label>
              <Input
                id="rentAmount"
                type="number"
                placeholder="例如：3500"
                value={formData.rentAmount}
                onChange={(e) =>
                  setFormData({ ...formData, rentAmount: e.target.value })
                }
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="waterPrice">水费单价 (元/吨)</Label>
                <Input
                  id="waterPrice"
                  type="number"
                  step="0.01"
                  placeholder="例如：5.00"
                  value={formData.waterPrice}
                  onChange={(e) =>
                    setFormData({ ...formData, waterPrice: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="electricPrice">电费单价 (元/度)</Label>
                <Input
                  id="electricPrice"
                  type="number"
                  step="0.01"
                  placeholder="例如：0.80"
                  value={formData.electricPrice}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      electricPrice: e.target.value,
                    })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="gasPrice">燃气单价 (元/方)</Label>
                <Input
                  id="gasPrice"
                  type="number"
                  step="0.01"
                  placeholder="例如：2.60"
                  value={formData.gasPrice}
                  onChange={(e) =>
                    setFormData({ ...formData, gasPrice: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="propertyFee">物业费 (元/月)</Label>
                <Input
                  id="propertyFee"
                  type="number"
                  step="0.01"
                  placeholder="例如：150"
                  value={formData.propertyFee}
                  onChange={(e) =>
                    setFormData({ ...formData, propertyFee: e.target.value })
                  }
                />
              </div>
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button
            variant="secondary"
            onClick={() => {
              setAddModalOpen(false);
              resetForm();
            }}
          >
            取消
          </Button>
          <Button onClick={handleAddSubmit}>提交</Button>
        </ModalFooter>
      </Modal>

      <Modal
        open={editPriceModalOpen}
        onClose={() => {
          setEditPriceModalOpen(false);
          setEditingProperty(null);
        }}
      >
        <ModalHeader>
          <h2 className="text-xl font-bold text-slate-900">配置单价</h2>
          <p className="text-sm text-slate-500">
            修改房源的水电燃气单价和物业费
          </p>
          {editingProperty && (
            <p className="text-sm text-teal-600 mt-1 font-medium">
              {editingProperty.address}
              {editingProperty.building ? ` · ${editingProperty.building}` : ''}
              {editingProperty.room ? ` · ${editingProperty.room}` : ''}
            </p>
          )}
        </ModalHeader>
        <ModalBody>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-water">水费单价 (元/吨)</Label>
                <Input
                  id="edit-water"
                  type="number"
                  step="0.01"
                  value={editPriceData.waterPrice}
                  onChange={(e) =>
                    setEditPriceData({
                      ...editPriceData,
                      waterPrice: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-electric">电费单价 (元/度)</Label>
                <Input
                  id="edit-electric"
                  type="number"
                  step="0.01"
                  value={editPriceData.electricPrice}
                  onChange={(e) =>
                    setEditPriceData({
                      ...editPriceData,
                      electricPrice: e.target.value,
                    })
                  }
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-gas">燃气单价 (元/方)</Label>
                <Input
                  id="edit-gas"
                  type="number"
                  step="0.01"
                  value={editPriceData.gasPrice}
                  onChange={(e) =>
                    setEditPriceData({
                      ...editPriceData,
                      gasPrice: e.target.value,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-fee">物业费 (元/月)</Label>
                <Input
                  id="edit-fee"
                  type="number"
                  step="0.01"
                  value={editPriceData.propertyFee}
                  onChange={(e) =>
                    setEditPriceData({
                      ...editPriceData,
                      propertyFee: e.target.value,
                    })
                  }
                />
              </div>
            </div>
          </div>
        </ModalBody>
        <ModalFooter>
          <Button
            variant="secondary"
            onClick={() => {
              setEditPriceModalOpen(false);
              setEditingProperty(null);
            }}
          >
            取消
          </Button>
          <Button onClick={handleEditPriceSubmit}>保存</Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
