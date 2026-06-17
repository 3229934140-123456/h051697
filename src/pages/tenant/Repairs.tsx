import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useBusinessStore } from '@/store/businessStore';
import { useNotificationStore } from '@/store/notificationStore';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  Button,
  Input,
  Textarea,
  Select,
  SelectOption,
  Label,
  Badge,
} from '@/components/ui';
import {
  RepairStatusBadge,
  RepairUrgencyBadge,
} from '@/components/features/StatusBadge';
import {
  cn,
  formatDateTime,
  repairTypeLabels,
  repairStatusLabels,
} from '@/utils/formatters';
import {
  Wrench,
  Plus,
  List,
  Upload,
  X,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Flame,
  Droplets,
  Zap,
  Home as HomeIcon,
  HelpCircle,
  FileImage,
} from 'lucide-react';
import {
  RepairType,
  Repair,
  RepairStatus,
} from '@/types';

type TabType = 'list' | 'create';

type UrgencyType = 'low' | 'medium' | 'high';

const urgencyOptions: {
  value: UrgencyType;
  label: string;
  icon: typeof Clock;
  color: string;
}[] = [
  {
    value: 'low',
    label: '普通',
    icon: Clock,
    color: 'bg-slate-500',
  },
  {
    value: 'medium',
    label: '较急',
    icon: AlertTriangle,
    color: 'bg-orange-500',
  },
  {
    value: 'high',
    label: '紧急',
    icon: Flame,
    color: 'bg-rose-500',
  },
];

const repairTypeIconMap: Record<RepairType, typeof Wrench> = {
  plumbing: Droplets,
  electrical: Zap,
  appliance: Wrench,
  structure: HomeIcon,
  other: HelpCircle,
};

export default function TenantRepairs() {
  const { requireAuth, userId, user } = useAuth();
  requireAuth('tenant');

  const [activeTab, setActiveTab] = useState<TabType>('list');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    type: 'plumbing' as RepairType,
    urgency: 'low' as UrgencyType,
    title: '',
    description: '',
  });
  const [uploadedImages, setUploadedImages] = useState<
    { id: string; name: string }[]
  >([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    getRepairsByTenant,
    getPropertyById,
    getContractByTenant,
    addRepair,
    updateRepairStatus,
    initSeedIfNeeded,
  } = useBusinessStore();
  const { addNotification } = useNotificationStore();

  useEffect(() => {
    initSeedIfNeeded();
  }, [initSeedIfNeeded]);

  const repairs = userId ? getRepairsByTenant(userId) : [];
  const contract = userId ? getContractByTenant(userId) : undefined;
  const property = contract ? getPropertyById(contract.propertyId) : undefined;

  const resetForm = () => {
    setFormData({
      type: 'plumbing',
      urgency: 'low',
      title: '',
      description: '',
    });
    setUploadedImages([]);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newImages = Array.from(files).map((file) => ({
      id: `${Date.now()}-${Math.random()}`,
      name: file.name,
    }));
    setUploadedImages((prev) => [...prev, ...newImages]);
    e.target.value = '';
  };

  const removeImage = (id: string) => {
    setUploadedImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      addNotification({
        type: 'error',
        title: '提交失败',
        message: '请填写报修标题',
      });
      return;
    }
    if (!formData.description.trim()) {
      addNotification({
        type: 'error',
        title: '提交失败',
        message: '请填写问题描述',
      });
      return;
    }
    if (!contract || !property) {
      addNotification({
        type: 'error',
        title: '提交失败',
        message: '未找到关联的租房合同',
      });
      return;
    }

    setIsSubmitting(true);
    await new Promise((r) => setTimeout(r, 800));

    addRepair({
      type: formData.type,
      title: formData.title,
      description: formData.description,
      urgency: formData.urgency,
      images: uploadedImages.map((img) => img.name),
      tenantId: userId!,
      propertyId: property.id,
    });

    setIsSubmitting(false);
    addNotification({
      type: 'success',
      title: '提交成功',
      message: '报修申请已提交，房东会尽快处理',
    });
    resetForm();
    setActiveTab('list');
  };

  const handleConfirmCompletion = (repairId: string) => {
    updateRepairStatus(
      repairId,
      'closed',
      '租客确认验收通过',
      user?.name || '租客',
      'tenant'
    );
    addNotification({
      type: 'success',
      title: '验收完成',
      message: '感谢您的反馈，报修单已关闭',
    });
  };

  const renderCreateForm = () => (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="h-10 w-10 rounded-xl bg-teal-50 flex items-center justify-center">
            <Plus className="h-5 w-5 text-teal-600" />
          </div>
          <div>
            <CardTitle className="text-lg">提交新报修</CardTitle>
            <p className="text-sm text-slate-500 mt-0.5">
              请详细描述问题，我们会尽快安排维修
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-2">
            <Label htmlFor="repair-type">报修类型 *</Label>
            <Select
              id="repair-type"
              value={formData.type}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  type: e.target.value as RepairType,
                }))
              }
            >
              <SelectOption value="plumbing">水电管道</SelectOption>
              <SelectOption value="electrical">电器设备</SelectOption>
              <SelectOption value="appliance">家电故障</SelectOption>
              <SelectOption value="structure">房屋结构</SelectOption>
              <SelectOption value="other">其他问题</SelectOption>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>紧急程度 *</Label>
            <div className="grid grid-cols-3 gap-2">
              {urgencyOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    setFormData((prev) => ({
                      ...prev,
                      urgency: opt.value,
                    }))
                  }
                  className={cn(
                    'flex flex-col items-center gap-1.5 rounded-xl border-2 p-3 transition-all',
                    formData.urgency === opt.value
                      ? opt.value === 'high'
                        ? 'border-rose-500 bg-rose-50 shadow-sm shadow-rose-100'
                        : opt.value === 'medium'
                        ? 'border-orange-500 bg-orange-50'
                        : 'border-teal-500 bg-teal-50'
                      : 'border-slate-200 hover:border-slate-300'
                  )}
                >
                  <opt.icon
                    className={cn(
                      'h-5 w-5',
                      formData.urgency === opt.value
                        ? opt.value === 'high'
                          ? 'text-rose-500'
                          : opt.value === 'medium'
                          ? 'text-orange-500'
                          : 'text-teal-600'
                        : 'text-slate-400'
                    )}
                  />
                  <span
                    className={cn(
                      'text-xs font-medium',
                      formData.urgency === opt.value
                        ? opt.value === 'high'
                          ? 'text-rose-700'
                          : opt.value === 'medium'
                          ? 'text-orange-700'
                          : 'text-teal-700'
                        : 'text-slate-600'
                    )}
                  >
                    {opt.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="repair-title">报修标题 *</Label>
          <Input
            id="repair-title"
            placeholder="请简要描述问题，例如：厨房水龙头漏水"
            value={formData.title}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, title: e.target.value }))
            }
            maxLength={50}
          />
          <p className="text-xs text-slate-400 text-right">
            {formData.title.length}/50
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="repair-desc">问题描述 *</Label>
          <Textarea
            id="repair-desc"
            rows={10}
            placeholder={`请详细描述问题：

示例：
- 问题位置：厨房水槽下方
- 具体现象：水龙头关闭后仍有水滴，持续约2天
- 发生时间：约3天前开始
- 其他说明：已关闭水阀临时处理，希望尽快维修`}
            value={formData.description}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                description: e.target.value,
              }))
            }
            className="resize-none"
          />
        </div>

        <div className="space-y-2">
          <Label>上传图片（可选）</Label>
          <label className="block">
            <div className="border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center cursor-pointer hover:border-teal-400 hover:bg-teal-50/30 transition-colors">
              <FileImage className="h-10 w-10 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-700">
                点击上传图片
              </p>
              <p className="text-xs text-slate-500 mt-1">
                支持 JPG、PNG 格式，可多选
              </p>
            </div>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleImageUpload}
            />
          </label>
          {uploadedImages.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {uploadedImages.map((img) => (
                <div
                  key={img.id}
                  className="flex items-center gap-2 bg-slate-50 rounded-xl px-3 py-2 border border-slate-200"
                >
                  <FileImage className="h-4 w-4 text-slate-400 shrink-0" />
                  <span className="text-sm text-slate-700 truncate max-w-[160px]">
                    {img.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeImage(img.id)}
                    className="shrink-0 h-5 w-5 rounded-full bg-slate-200 hover:bg-rose-100 flex items-center justify-center text-slate-500 hover:text-rose-500 transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {property && (
          <div className="rounded-xl bg-slate-50 p-4 flex items-center gap-3">
            <HomeIcon className="h-5 w-5 text-slate-400 shrink-0" />
            <div className="text-sm">
              <span className="text-slate-500">报修房源：</span>
              <span className="font-medium text-slate-900">
                {property.address}
              </span>
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="border-t border-slate-100 pt-4 gap-2">
        <Button
          variant="secondary"
          onClick={resetForm}
          className="w-full sm:w-auto"
        >
          重置表单
        </Button>
        <Button
          variant="primary"
          onClick={handleSubmit}
          loading={isSubmitting}
          className="flex-1 sm:flex-none"
        >
          <Wrench className="h-4 w-4" />
          提交报修申请
        </Button>
      </CardFooter>
    </Card>
  );

  const renderTimeline = (repair: Repair) => {
    const statusOrder: RepairStatus[] = [
      'pending',
      'accepted',
      'in_progress',
      'completed',
      'closed',
    ];

    return (
      <div className="space-y-4 pl-2">
        {repair.timeline.map((item, idx) => {
          const statusIdx = statusOrder.indexOf(item.status);
          const isLast = idx === repair.timeline.length - 1;
          return (
            <div key={idx} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    'h-8 w-8 rounded-full flex items-center justify-center shrink-0',
                    isLast
                      ? 'bg-teal-500 text-white'
                      : 'bg-slate-200 text-slate-500'
                  )}
                >
                  {statusIdx + 1}
                </div>
                {idx < repair.timeline.length - 1 && (
                  <div className="w-0.5 flex-1 bg-slate-200 mt-1 min-h-[20px]" />
                )}
              </div>
              <div className="flex-1 pb-4">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-slate-900 text-sm">
                    {repairStatusLabels[item.status]}
                  </span>
                  <span className="text-xs text-slate-500">
                    {formatDateTime(item.time)}
                  </span>
                  {item.operator && (
                    <Badge variant="default" className="text-xs">
                      {item.operatorRole === 'landlord' ? '房东' : '租客'} ·{' '}
                      {item.operator}
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-slate-600 mt-1">{item.remark}</p>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderRepairCard = (repair: Repair) => {
    const repairProperty = getPropertyById(repair.propertyId);
    const TypeIcon = repairTypeIconMap[repair.type] || Wrench;
    const isExpanded = expandedId === repair.id;

    return (
      <Card
        key={repair.id}
        className="overflow-hidden hover:shadow-md transition-shadow"
      >
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <div
                  className={cn(
                    'h-8 w-8 rounded-lg flex items-center justify-center shrink-0',
                    repair.urgency === 'high'
                      ? 'bg-rose-50 text-rose-500'
                      : repair.urgency === 'medium'
                      ? 'bg-orange-50 text-orange-500'
                      : 'bg-teal-50 text-teal-600'
                  )}
                >
                  <TypeIcon className="h-4 w-4" />
                </div>
                <h3 className="font-semibold text-slate-900 truncate">
                  {repair.title}
                </h3>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <RepairStatusBadge status={repair.status} />
                <RepairUrgencyBadge status={repair.urgency || 'low'} />
                <Badge variant="default" className="text-xs">
                  {repairTypeLabels[repair.type]}
                </Badge>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm text-slate-500 mb-3">
            <HomeIcon className="h-3.5 w-3.5" />
            <span className="truncate">{repairProperty?.address || '-'}</span>
            <span className="text-slate-300">·</span>
            <span>{formatDateTime(repair.createdAt)}</span>
          </div>

          <button
            onClick={() =>
              setExpandedId(isExpanded ? null : repair.id)
            }
            className="w-full flex items-center justify-between text-sm text-teal-600 font-medium hover:text-teal-700 py-2 -my-2"
          >
            <span>{isExpanded ? '收起详情' : '展开查看详情'}</span>
            {isExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>

          {isExpanded && (
            <div className="mt-4 pt-4 border-t border-slate-100 space-y-4">
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1">
                  问题描述
                </p>
                <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                  {repair.description}
                </p>
                {repair.images && repair.images.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {repair.images.map((img, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1 bg-slate-50 rounded-lg px-2.5 py-1 text-xs text-slate-600 border border-slate-200"
                      >
                        <FileImage className="h-3 w-3" />
                        {img}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 mb-3">
                  处理进度
                </p>
                {renderTimeline(repair)}
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="border-t border-slate-100 pt-4 gap-2">
          {repair.status === 'completed' ? (
            <>
              <Button
                variant="primary"
                size="sm"
                className="flex-1"
                onClick={() => handleConfirmCompletion(repair.id)}
              >
                <CheckCircle2 className="h-4 w-4" />
                确认验收
              </Button>
            </>
          ) : (
            <Button variant="secondary" size="sm" className="flex-1" disabled>
              <Clock className="h-4 w-4" />
              {repair.status === 'pending' && '等待房东受理'}
              {repair.status === 'accepted' && '维修人员即将上门'}
              {repair.status === 'in_progress' && '维修进行中'}
              {repair.status === 'closed' && '已完成关闭'}
            </Button>
          )}
        </CardFooter>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">我的报修</h1>
        <p className="text-sm text-slate-500 mt-1">
          提交维修申请，跟踪处理进度
        </p>
      </div>

      <div className="flex gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('list')}
          className={cn(
            'px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors flex items-center gap-2',
            activeTab === 'list'
              ? 'border-teal-600 text-teal-700'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          )}
        >
          <List className="h-4 w-4" />
          我的报修列表
          <Badge variant="info">{repairs.length}</Badge>
        </button>
        <button
          onClick={() => setActiveTab('create')}
          className={cn(
            'px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors flex items-center gap-2',
            activeTab === 'create'
              ? 'border-teal-600 text-teal-700'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          )}
        >
          <Plus className="h-4 w-4" />
          提交新报修
        </button>
      </div>

      {activeTab === 'create' ? (
        renderCreateForm()
      ) : (
        <div className="space-y-4">
          {repairs.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <Wrench className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 mb-4">您还没有提交过报修申请</p>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setActiveTab('create')}
                >
                  <Plus className="h-4 w-4" />
                  提交第一个报修
                </Button>
              </CardContent>
            </Card>
          ) : (
            repairs.map(renderRepairCard)
          )}
        </div>
      )}
    </div>
  );
}
