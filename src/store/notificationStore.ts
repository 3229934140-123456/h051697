import { create } from 'zustand';
import { NotificationItem } from '../types';
import { generateId } from '../utils/formatters';

interface NotificationStore {
  notifications: NotificationItem[];
  addNotification: (notification: Omit<NotificationItem, 'id'>) => void;
  removeNotification: (id: string) => void;
  clearAll: () => void;

  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  warning: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],

  addNotification: (notification) => {
    const id = generateId('notif_');
    const duration = notification.duration || 3000;
    set((state) => ({
      notifications: [
        ...state.notifications,
        { ...notification, id },
      ],
    }));
    if (duration > 0) {
      setTimeout(() => {
        get().removeNotification(id);
      }, duration);
    }
  },

  removeNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },

  clearAll: () => set({ notifications: [] }),

  success: (title, message) => {
    get().addNotification({ type: 'success', title, message });
  },
  error: (title, message) => {
    get().addNotification({ type: 'error', title, message, duration: 5000 });
  },
  warning: (title, message) => {
    get().addNotification({ type: 'warning', title, message });
  },
  info: (title, message) => {
    get().addNotification({ type: 'info', title, message });
  },
}));
