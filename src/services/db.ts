import * as SQLite from 'expo-sqlite';

export type BreastSide = 'left' | 'right' | 'both';
export type SessionType = 'single' | 'power';
export type VolumeUnit = 'oz' | 'ml';

export type Settings = {
  name: string | null;
  remindersEnabled: boolean;
  reminderIntervalMinutes: number;
  volumeUnit: VolumeUnit;
};

export type Session = {
  id: number;
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
  volumeOz: number;
  breastSide: BreastSide | null;
  sessionType: SessionType;
};

/** In-progress timer. All values are epoch milliseconds. */
export type ActiveTimer = {
  type: SessionType;
  side: BreastSide | null;
  startedAt: number;
  pausedAt: number | null;
  pausedMs: number;
  stoppedAt: number | null;
};

export type NewSession = Omit<Session, 'id'>;

const SCHEMA_VERSION = 1;

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function getDb() {
  dbPromise ??= SQLite.openDatabaseAsync('pump-journal.db').then(async (db) => {
    const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
    if ((row?.user_version ?? 0) < 1) {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS user_settings (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          name TEXT,
          reminders_enabled INTEGER NOT NULL DEFAULT 1,
          reminder_interval_minutes INTEGER NOT NULL DEFAULT 120,
          volume_unit TEXT NOT NULL DEFAULT 'oz',
          active_timer TEXT
        );
        INSERT OR IGNORE INTO user_settings (id) VALUES (1);
        CREATE TABLE IF NOT EXISTS pumping_sessions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          started_at TEXT NOT NULL,
          ended_at TEXT NOT NULL,
          duration_seconds INTEGER NOT NULL,
          volume_oz REAL NOT NULL DEFAULT 0,
          breast_side TEXT,
          session_type TEXT NOT NULL DEFAULT 'single'
        );
        CREATE INDEX IF NOT EXISTS idx_sessions_started_at ON pumping_sessions (started_at);
        CREATE INDEX IF NOT EXISTS idx_sessions_ended_at ON pumping_sessions (ended_at);
        PRAGMA user_version = ${SCHEMA_VERSION};
      `);
    }
    return db;
  });
  return dbPromise;
}

type SettingsRow = {
  name: string | null;
  reminders_enabled: number;
  reminder_interval_minutes: number;
  volume_unit: VolumeUnit;
  active_timer: string | null;
};

export async function loadAll() {
  const db = await getDb();
  const row = await db.getFirstAsync<SettingsRow>('SELECT * FROM user_settings WHERE id = 1');
  const rows = await db.getAllAsync<{
    id: number;
    started_at: string;
    ended_at: string;
    duration_seconds: number;
    volume_oz: number;
    breast_side: BreastSide | null;
    session_type: SessionType;
  }>('SELECT * FROM pumping_sessions ORDER BY started_at DESC');

  const settings: Settings = {
    name: row?.name ?? null,
    remindersEnabled: (row?.reminders_enabled ?? 1) === 1,
    reminderIntervalMinutes: row?.reminder_interval_minutes ?? 120,
    volumeUnit: row?.volume_unit ?? 'oz',
  };
  const sessions: Session[] = rows.map((r) => ({
    id: r.id,
    startedAt: r.started_at,
    endedAt: r.ended_at,
    durationSeconds: r.duration_seconds,
    volumeOz: r.volume_oz,
    breastSide: r.breast_side,
    sessionType: r.session_type,
  }));
  const active: ActiveTimer | null = row?.active_timer ? JSON.parse(row.active_timer) : null;
  return { settings, sessions, active };
}

export async function updateSettings(patch: Partial<Settings>) {
  const db = await getDb();
  const columns: Record<keyof Settings, string> = {
    name: 'name',
    remindersEnabled: 'reminders_enabled',
    reminderIntervalMinutes: 'reminder_interval_minutes',
    volumeUnit: 'volume_unit',
  };
  for (const [key, value] of Object.entries(patch)) {
    const column = columns[key as keyof Settings];
    const sqlValue = typeof value === 'boolean' ? Number(value) : value;
    await db.runAsync(`UPDATE user_settings SET ${column} = ? WHERE id = 1`, sqlValue ?? null);
  }
}

export async function saveActiveTimer(timer: ActiveTimer | null) {
  const db = await getDb();
  await db.runAsync(
    'UPDATE user_settings SET active_timer = ? WHERE id = 1',
    timer ? JSON.stringify(timer) : null,
  );
}

export async function insertSession(s: NewSession) {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO pumping_sessions
      (started_at, ended_at, duration_seconds, volume_oz, breast_side, session_type)
      VALUES (?, ?, ?, ?, ?, ?)`,
    s.startedAt,
    s.endedAt,
    s.durationSeconds,
    s.volumeOz,
    s.breastSide,
    s.sessionType,
  );
}

export async function deleteSession(id: number) {
  const db = await getDb();
  await db.runAsync('DELETE FROM pumping_sessions WHERE id = ?', id);
}

export async function deleteAllData() {
  const db = await getDb();
  await db.execAsync(`
    DELETE FROM pumping_sessions;
    DELETE FROM user_settings;
    INSERT INTO user_settings (id) VALUES (1);
  `);
}
