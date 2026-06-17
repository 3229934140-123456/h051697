import * as React from "react";
import { LucideIcon, TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/utils/formatters";

export interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  value: React.ReactNode;
  icon?: LucideIcon;
  description?: string;
  trend?: {
    value: number;
    label?: string;
  };
  iconClassName?: string;
}

const StatCard = React.forwardRef<HTMLDivElement, StatCardProps>(
  (
    {
      className,
      title,
      value,
      icon: Icon,
      description,
      trend,
      iconClassName,
      ...props
    },
    ref
  ) => {
    const isPositiveTrend = trend ? trend.value >= 0 : null;

    return (
      <div
        ref={ref}
        className={cn(
          "rounded-2xl bg-white border border-slate-200/80 shadow-sm shadow-slate-900/[0.04] p-6",
          className
        )}
        {...props}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-slate-500 truncate">{title}</p>
            <div className="mt-2 flex items-baseline gap-2">
              <div className="text-3xl font-bold text-slate-900 tracking-tight">
                {value}
              </div>
              {trend && (
                <div
                  className={cn(
                    "inline-flex items-center gap-0.5 text-xs font-semibold",
                    isPositiveTrend ? "text-emerald-600" : "text-rose-600"
                  )}
                >
                  {isPositiveTrend ? (
                    <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{Math.abs(trend.value)}%</span>
                  {trend.label && (
                    <span className="text-slate-500 font-normal ml-1">
                      {trend.label}
                    </span>
                  )}
                </div>
              )}
            </div>
            {description && (
              <p className="mt-2 text-xs text-slate-500 line-clamp-2">
                {description}
              </p>
            )}
          </div>
          {Icon && (
            <div
              className={cn(
                "shrink-0 inline-flex items-center justify-center h-12 w-12 rounded-xl bg-teal-50 text-teal-600",
                iconClassName
              )}
            >
              <Icon className="h-6 w-6" aria-hidden="true" />
            </div>
          )}
        </div>
      </div>
    );
  }
);

StatCard.displayName = "StatCard";

export { StatCard };
