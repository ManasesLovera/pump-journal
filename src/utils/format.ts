import type { ActiveTimer, BreastSide, Session, SessionType, VolumeUnit } from '@/services/db';

export const ML_PER_OZ = 29.5735;

export function formatVolume(oz: number, unit: VolumeUnit) {
  return unit === 'ml' ? `${Math.round(oz * ML_PER_OZ)} ml` : `${Number(oz.toFixed(2))} oz`;
}

/** Splits a volume into number and unit for large stat displays. */
export function volumeParts(oz: number, unit: VolumeUnit) {
  const [value, label] = formatVolume(oz, unit).split(' ');
  return { value, unit: label };
}

export function toOz(value: number, unit: VolumeUnit) {
  return unit === 'ml' ? value / ML_PER_OZ : value;
}

/** Stopwatch format: 04:09 or 1:04:09. */
export function formatClock(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/** Human span: 45s, 18 min, 2h 05m. */
export function formatSpan(ms: number) {
  const totalMin = Math.floor(Math.max(0, ms) / 60_000);
  if (totalMin < 1) return `${Math.max(0, Math.round(ms / 1000))}s`;
  if (totalMin < 60) return `${totalMin} min`;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return m === 0 ? `${h}h` : `${h}h ${String(m).padStart(2, '0')}m`;
}

/** Reminder interval in words: 2 hours, 90 minutes. */
export function intervalLabel(minutes: number) {
  if (minutes % 60 === 0) return `${minutes / 60} hour${minutes === 60 ? '' : 's'}`;
  return `${minutes} minutes`;
}

export function formatTime(iso: string | number) {
  return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

/** Local calendar day key, YYYY-MM-DD. */
export function dayKey(date: string | number | Date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function dayLabel(key: string) {
  const today = new Date();
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  if (key === dayKey(today)) return 'Today';
  if (key === dayKey(yesterday)) return 'Yesterday';
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString([], {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

/** Keys for the last `days` local days, oldest first. */
export function lastDays(days: number) {
  const now = new Date();
  return Array.from({ length: days }, (_, i) =>
    dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1 - i))),
  );
}

export function sideLabel(side: BreastSide | null) {
  if (!side) return null;
  return { left: 'Left', right: 'Right', both: 'Both' }[side];
}

export function typeLabel(type: SessionType) {
  return type === 'power' ? 'Power pumping' : 'Pumping';
}

export function greeting(date = new Date()) {
  const h = date.getHours();
  if (h >= 5 && h < 12) return 'Good morning';
  if (h >= 12 && h < 17) return 'Good afternoon';
  if (h >= 17 && h < 22) return 'Good evening';
  return 'Hello';
}

export function elapsedMs(timer: ActiveTimer, now: number) {
  const end = timer.stoppedAt ?? timer.pausedAt ?? now;
  return Math.max(0, end - timer.startedAt - timer.pausedMs);
}

/** Totals for a group of sessions. Interval is the mean gap between consecutive starts. */
export function summarize(sessions: Session[]) {
  const count = sessions.length;
  const volumeOz = sessions.reduce((sum, s) => sum + s.volumeOz, 0);
  const avgDurationMs = count
    ? (sessions.reduce((sum, s) => sum + s.durationSeconds, 0) / count) * 1000
    : null;
  const starts = sessions.map((s) => new Date(s.startedAt).getTime()).sort((a, b) => a - b);
  const avgIntervalMs = count > 1 ? (starts[count - 1] - starts[0]) / (count - 1) : null;
  return { count, volumeOz, avgDurationMs, avgIntervalMs };
}

export function sessionsOnDay(sessions: Session[], key: string) {
  return sessions.filter((s) => dayKey(s.startedAt) === key);
}
