import {
  billStatusColors,
  billStatusDotColors,
  billStatusLabels,
  propertyStatusColors,
  propertyStatusLabels,
  depositStatusColors,
  depositStatusLabels,
  repairStatusColors,
  repairStatusLabels,
  repairUrgencyColors,
  repairUrgencyLabels,
  cn,
} from '@/utils/formatters';

export type StatusBadgeVariant =
  | 'bill'
  | 'property'
  | 'deposit'
  | 'repair'
  | 'repair-urgency';

interface StatusBadgeProps {
  label?: string;
  status: string;
  variant: StatusBadgeVariant;
  className?: string;
  showDot?: boolean;
}

const variantConfig: Record<
  StatusBadgeVariant,
  {
    colors: Record<string, string>;
    labels?: Record<string, string>;
    dotColors?: Record<string, string>;
  }
> = {
  bill: {
    colors: billStatusColors,
    labels: billStatusLabels,
    dotColors: billStatusDotColors,
  },
  property: {
    colors: propertyStatusColors,
    labels: propertyStatusLabels,
  },
  deposit: {
    colors: depositStatusColors,
    labels: depositStatusLabels,
  },
  repair: {
    colors: repairStatusColors,
    labels: repairStatusLabels,
  },
  'repair-urgency': {
    colors: repairUrgencyColors,
    labels: repairUrgencyLabels,
  },
};

const defaultDotColors: Record<string, Record<string, string>> = {
  property: {
    vacant: 'bg-slate-400',
    rented: 'bg-emerald-500',
    maintenance: 'bg-amber-500',
  },
  deposit: {
    held: 'bg-teal-500',
    partially_refunded: 'bg-amber-500',
    refunded: 'bg-slate-400',
  },
  repair: {
    pending: 'bg-amber-500',
    accepted: 'bg-sky-500',
    in_progress: 'bg-indigo-500',
    completed: 'bg-emerald-500',
    closed: 'bg-slate-400',
  },
  'repair-urgency': {
    low: 'bg-slate-400',
    medium: 'bg-orange-500',
    high: 'bg-rose-500',
  },
};

export function StatusBadge({
  label,
  status,
  variant,
  className,
  showDot = true,
}: StatusBadgeProps) {
  const config = variantConfig[variant];
  const colorClass = config.colors[status] || 'bg-slate-100 text-slate-600';
  const displayLabel = label || config.labels?.[status] || status;
  const dotColorMap = config.dotColors || defaultDotColors[variant] || {};
  const dotColor = dotColorMap[status] || 'bg-slate-400';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5',
        'text-xs font-medium leading-none',
        colorClass,
        className
      )}
    >
      {showDot && (
        <span
          className={cn('h-1.5 w-1.5 rounded-full', dotColor)}
          aria-hidden="true"
        />
      )}
      {displayLabel}
    </span>
  );
}

export function BillStatusBadge({
  status,
  label,
  className,
}: Omit<StatusBadgeProps, 'variant'>) {
  return (
    <StatusBadge
      status={status}
      label={label}
      variant="bill"
      className={className}
    />
  );
}

export function PropertyStatusBadge({
  status,
  label,
  className,
}: Omit<StatusBadgeProps, 'variant'>) {
  return (
    <StatusBadge
      status={status}
      label={label}
      variant="property"
      className={className}
    />
  );
}

export function DepositStatusBadge({
  status,
  label,
  className,
}: Omit<StatusBadgeProps, 'variant'>) {
  return (
    <StatusBadge
      status={status}
      label={label}
      variant="deposit"
      className={className}
    />
  );
}

export function RepairStatusBadge({
  status,
  label,
  className,
}: Omit<StatusBadgeProps, 'variant'>) {
  return (
    <StatusBadge
      status={status}
      label={label}
      variant="repair"
      className={className}
    />
  );
}

export function RepairUrgencyBadge({
  status,
  label,
  className,
}: Omit<StatusBadgeProps, 'variant'>) {
  return (
    <StatusBadge
      status={status}
      label={label}
      variant="repair-urgency"
      className={className}
    />
  );
}

export default StatusBadge;
