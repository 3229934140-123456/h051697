import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/utils/formatters";

export interface ModalProps extends React.HTMLAttributes<HTMLDivElement> {
  open: boolean;
  onClose?: () => void;
  closeOnOverlayClick?: boolean;
}

interface IModalContext {
  onClose?: () => void;
}

const ModalContext = React.createContext<IModalContext>({});

export function Modal({
  className,
  children,
  open,
  onClose,
  closeOnOverlayClick = true,
  ...props
}: ModalProps) {
  React.useEffect(() => {
    if (open) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
    return undefined;
  }, [open]);

  const handleKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Escape" && onClose) {
        onClose();
      }
    },
    [onClose]
  );

  if (!open) {
    return null;
  }

  const handleOverlayClick = () => {
    if (closeOnOverlayClick && onClose) {
      onClose();
    }
  };

  return (
    <ModalContext.Provider value={{ onClose }}>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        onKeyDown={handleKeyDown}
        {...props}
      >
        <div
          className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm animate-fade-in duration-200"
          onClick={handleOverlayClick}
          aria-hidden="true"
        />
        <div
          className={cn(
            "relative z-10 w-full max-w-lg bg-white rounded-2xl shadow-xl border border-slate-200/60 animate-scale-in duration-200",
            className
          )}
          onClick={(e) => e.stopPropagation()}
        >
          {children}
        </div>
      </div>
    </ModalContext.Provider>
  );
}

export interface ModalHeaderProps
  extends React.HTMLAttributes<HTMLDivElement> {}

export function ModalHeader({
  className,
  children,
  ...props
}: ModalHeaderProps) {
  const ctx = React.useContext(ModalContext);
  const showClose = !!ctx.onClose;
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 p-6 pb-4",
        className
      )}
      {...props}
    >
      <div className="flex-1 flex flex-col gap-1.5">{children}</div>
      {showClose && (
        <button
          type="button"
          onClick={ctx.onClose}
          aria-label="关闭"
          className="inline-flex items-center justify-center h-8 w-8 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 -mt-1 -mr-2 shrink-0"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export interface ModalBodyProps
  extends React.HTMLAttributes<HTMLDivElement> {}

export function ModalBody({ className, ...props }: ModalBodyProps) {
  return (
    <div
      className={cn("p-6 pt-0 text-slate-600 text-sm", className)}
      {...props}
    />
  );
}

export interface ModalFooterProps
  extends React.HTMLAttributes<HTMLDivElement> {}

export function ModalFooter({ className, ...props }: ModalFooterProps) {
  return (
    <div
      className={cn(
        "flex flex-col-reverse sm:flex-row sm:justify-end gap-2 p-6 pt-4",
        className
      )}
      {...props}
    />
  );
}
