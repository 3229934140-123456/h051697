import * as React from "react";
import { cn } from "@/utils/formatters";

type BadgeVariant = "default" | "success" | "warning" | "danger" | "info";

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", ...props }, ref) => {
    const variants: Record<BadgeVariant, string> = {
      default:
        "bg-slate-100 text-slate-700 border-slate-200",
      success:
        "bg-emerald-50 text-emerald-700 border-emerald-200",
      warning:
        "bg-amber-50 text-amber-700 border-amber-200",
      danger:
        "bg-rose-50 text-rose-700 border-rose-200",
      info:
        "bg-sky-50 text-sky-700 border-sky-200",
    };

    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
          variants[variant],
          className
        )}
        {...props}
      />
    );
  }
);

Badge.displayName = "Badge";

export { Badge };
