import { create } from 'zustand';

import * as db from '@/services/db';
import type { ActiveTimer, NewSession, Session, Settings } from '@/services/db';
import { syncReminder } from '@/services/notifications';

type AppState = {
  ready: boolean;
  error: string | null;
  settings: Settings;
  sessions: Session[];
  active: ActiveTimer | null;
  load: () => Promise<void>;
  updateSettings: (patch: Partial<Settings>) => Promise<void>;
  setActive: (timer: ActiveTimer | null) => Promise<void>;
  saveSession: (session: NewSession) => Promise<void>;
  deleteSession: (id: number) => Promise<void>;
  resetAll: () => Promise<void>;
  syncReminder: () => Promise<void>;
};

/**
 * SQLite is the source of truth; this store holds the last loaded snapshot so
 * every screen re-renders after a write.
 */
export const useApp = create<AppState>((set, get) => ({
  ready: false,
  error: null,
  settings: { name: null, remindersEnabled: true, reminderIntervalMinutes: 120, volumeUnit: 'oz' },
  sessions: [],
  active: null,

  load: async () => {
    try {
      set({ ...(await db.loadAll()), ready: true, error: null });
    } catch (e) {
      set({ ready: true, error: e instanceof Error ? e.message : String(e) });
    }
  },

  updateSettings: async (patch) => {
    await db.updateSettings(patch);
    await get().load();
    await get().syncReminder();
  },

  setActive: async (timer) => {
    set({ active: timer });
    await db.saveActiveTimer(timer);
  },

  saveSession: async (session) => {
    await db.insertSession(session);
    await db.saveActiveTimer(null);
    await get().load();
    await get().syncReminder();
  },

  deleteSession: async (id) => {
    await db.deleteSession(id);
    await get().load();
    await get().syncReminder();
  },

  resetAll: async () => {
    await db.deleteAllData();
    await get().load();
    await get().syncReminder();
  },

  syncReminder: async () => {
    const { settings, sessions } = get();
    const lastEndedAt = sessions.reduce<string | null>(
      (latest, s) => (!latest || s.endedAt > latest ? s.endedAt : latest),
      null,
    );
    await syncReminder(settings, lastEndedAt);
  },
}));

export function lastSession(sessions: Session[]) {
  return sessions.reduce<Session | null>(
    (latest, s) => (!latest || s.endedAt > latest.endedAt ? s : latest),
    null,
  );
}
