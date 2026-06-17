import * as React from "react";
import { cn } from "@/utils/formatters";

type StatusDotVariant = "default" | "success" | "warning" | "danger" | "info";

export interface StatusDotProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: StatusDotVariant;
  pulse?: boolean;
}

const StatusDot = React.forwardRef<HTMLSpanElement, StatusDotProps>(
  ({ className, variant = "default", pulse = false, ...props }, ref) => {
    const variants: Record<StatusDotVariant, string> = {
      default: "bg-slate-400",
      success: "bg-emerald-500",
      warning: "bg-amber-500",
      danger: "bg-rose-500",
      info: "bg-sky-500",
    };

    return (
      <span
        ref={ref}
        className={cn(
          "relative inline-flex items-center justify-center",
          className
        )}
        {...props}
      >
        {pulse && (
          <span
            className={cn(
              "absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping",
              variants[variant]
            )}
            aria-hidden="true"
          />
        )}
        <span
          className={cn(
            "relative inline-flex rounded-full h-2.5 w-2.5 shrink-0",
            variants[variant]
          )}
        />
      </span>
    );
  }
);

StatusDot.displayName = "StatusDot";

export { StatusDot };
