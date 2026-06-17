import { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useNotificationStore } from '@/store/notificationStore';
import { cn } from '@/lib/utils';
import type { NotificationItem } from '@/types';

type ToastVariant = NotificationItem['type'];

interface ToastStyleConfig {
  container: string;
  icon: string;
  IconComponent: typeof CheckCircle;
}

const variantStyles: Record<ToastVariant, ToastStyleConfig> = {
  success: {
    container: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    icon: 'text-emerald-500',
    IconComponent: CheckCircle,
  },
  error: {
    container: 'bg-rose-50 border-rose-200 text-rose-800',
    icon: 'text-rose-500',
    IconComponent: XCircle,
  },
  warning: {
    container: 'bg-amber-50 border-amber-200 text-amber-800',
    icon: 'text-amber-500',
    IconComponent: AlertTriangle,
  },
  info: {
    container: 'bg-sky-50 border-sky-200 text-sky-800',
    icon: 'text-sky-500',
    IconComponent: Info,
  },
};

function SingleToast({
  notification,
  onClose,
}: {
  notification: NotificationItem;
  onClose: (id: string) => void;
}) {
  const [isVisible, setIsVisible] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const style = variantStyles[notification.type];
  const { IconComponent } = style;

  useEffect(() => {
    const timer = requestAnimationFrame(() => setIsVisible(true));
    return () => cancelAnimationFrame(timer);
  }, []);

  const handleClose = () => {
    setIsLeaving(true);
    setTimeout(() => {
      onClose(notification.id);
    }, 200);
  };

  return (
    <div
      className={cn(
        'flex w-80 items-start gap-3 rounded-lg border shadow-lg backdrop-blur-sm',
        'transform transition-all duration-200 ease-out',
        style.container,
        isVisible && !isLeaving ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0',
        'p-4'
      )}
      role="alert"
    >
      <div className="flex-shrink-0 pt-0.5">
        <IconComponent className={cn('h-5 w-5', style.icon)} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold leading-tight">{notification.title}</p>
        {notification.message && (
          <p className="mt-1 text-sm opacity-80 leading-relaxed">{notification.message}</p>
        )}
      </div>
      <button
        onClick={handleClose}
        className={cn(
          'flex-shrink-0 rounded-md p-1 transition-colors',
          'hover:bg-black/5 active:bg-black/10'
        )}
        aria-label="关闭通知"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export function NotificationToast() {
  const { notifications, removeNotification } = useNotificationStore();

  return (
    <div className="pointer-events-none fixed top-4 right-4 z-[100] flex flex-col gap-3">
      {notifications.map((notification) => (
        <div key={notification.id} className="pointer-events-auto">
          <SingleToast
            notification={notification}
            onClose={removeNotification}
          />
        </div>
      ))}
    </div>
  );
}

export default NotificationToast;
