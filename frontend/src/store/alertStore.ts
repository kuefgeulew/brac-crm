import { create } from 'zustand';

interface AlertState {
  clientReadIds: Record<string, true>;
  unreadCount: number;
  setUnreadCount?: (count: number) => void;
  markAlertRead: (id: string) => void;
  isAlertRead: (alert: { id: string; is_read: boolean }) => boolean;
}

export const useAlertStore = create<AlertState>((set, get) => ({
  clientReadIds: {},
  unreadCount: 4,
  setUnreadCount: (count: number) => set({ unreadCount: count }),
  markAlertRead: (id) => {
    if (get().clientReadIds[id]) return;
    set((s) => ({ clientReadIds: { ...s.clientReadIds, [id]: true } }));
  },
  isAlertRead: (alert) => alert.is_read || !!get().clientReadIds[alert.id],
}));
