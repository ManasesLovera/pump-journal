import { router, useFocusEffect } from 'expo-router';
import { Bell, BellOff, Milk, Play, Timer, Zap } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { SessionRow } from '@/components/sessions';
import { Button, Card, EmptyState, Screen, SectionTitle, Stat } from '@/components/ui';
import { colors } from '@/constants/colors';
import { spacing } from '@/constants/spacing';
import { textStyles } from '@/constants/typography';
import { useNow } from '@/hooks/use-now';
import { getPermissionStatus, type PermissionStatus } from '@/services/notifications';
import { lastSession, useApp } from '@/store/app';
import {
  dayKey,
  elapsedMs,
  formatClock,
  formatSpan,
  formatTime,
  greeting,
  intervalLabel,
  sessionsOnDay,
  summarize,
  volumeParts,
} from '@/utils/format';

let resumedOnLaunch = false;

export default function Home() {
  const { settings, sessions, active } = useApp();
  const now = useNow(active ? 1000 : 30_000);
  const [permission, setPermission] = useState<PermissionStatus>('undetermined');

  useFocusEffect(
    useCallback(() => {
      getPermissionStatus().then(setPermission);
    }, []),
  );

  useEffect(() => {
    if (active && !resumedOnLaunch) router.push(active.type === 'power' ? '/power' : '/pump');
    resumedOnLaunch = true;
  }, [active]);

  const today = sessionsOnDay(sessions, dayKey(now)).reverse();
  const stats = summarize(today);
  const last = lastSession(sessions);
  const volume = volumeParts(stats.volumeOz, settings.volumeUnit);

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.greeting}>
          {greeting(new Date(now))}, {settings.name}.
        </Text>
        <Text style={styles.date}>
          {new Date(now).toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
        </Text>
      </View>

      {active ? (
        <Card tone="peach">
          <View style={styles.inline}>
            <Timer size={20} color={colors.primary} />
            <Text style={styles.cardTitle}>
              {active.type === 'power' ? 'Power pumping' : 'Session'}{' '}
              {active.pausedAt ? 'paused' : 'in progress'}
            </Text>
          </View>
          <Text style={styles.activeClock}>{formatClock(elapsedMs(active, now))}</Text>
          <Button
            label="Open session"
            onPress={() => router.push(active.type === 'power' ? '/power' : '/pump')}
          />
        </Card>
      ) : null}

      <Card tone="peach" style={styles.hero}>
        <Stat large value={volume.value} unit={volume.unit} label="Extracted today" />
        <View style={styles.statRow}>
          <Stat value={String(stats.count)} label={stats.count === 1 ? 'Session' : 'Sessions'} />
          <Stat
            value={stats.avgIntervalMs !== null ? formatSpan(stats.avgIntervalMs) : '—'}
            label="Avg. between"
          />
          <Stat
            value={last ? formatSpan(now - new Date(last.endedAt).getTime()) : '—'}
            label="Since last"
          />
        </View>
      </Card>

      {!active ? (
        <View style={styles.actions}>
          <Button label="Start Pumping" icon={Play} onPress={() => router.push('/pump')} />
          <Button
            label="Power Pumping"
            icon={Zap}
            variant="secondary"
            onPress={() => router.push('/power')}
          />
        </View>
      ) : null}

      <ReminderCard
        now={now}
        lastEndedAt={last?.endedAt ?? null}
        permission={permission}
        enabled={settings.remindersEnabled}
        intervalMinutes={settings.reminderIntervalMinutes}
      />

      <View style={styles.section}>
        <SectionTitle>Today&apos;s sessions</SectionTitle>
        <Card>
          {today.length === 0 ? (
            <EmptyState
              icon={Milk}
              title="No sessions yet today"
              body="When you're ready, start a session and it will appear here."
            />
          ) : (
            today.map((s) => <SessionRow key={s.id} session={s} unit={settings.volumeUnit} />)
          )}
        </Card>
      </View>
    </Screen>
  );
}

function ReminderCard({
  now,
  lastEndedAt,
  permission,
  enabled,
  intervalMinutes,
}: {
  now: number;
  lastEndedAt: string | null;
  permission: PermissionStatus;
  enabled: boolean;
  intervalMinutes: number;
}) {
  const due = lastEndedAt ? new Date(lastEndedAt).getTime() + intervalMinutes * 60_000 : null;
  const overdue = due !== null && due <= now;

  let title: string;
  let status: string;
  if (!enabled) {
    title = 'Reminders are off';
    status = 'Turn them on in Settings.';
  } else if (due === null) {
    title = 'No reminder yet';
    status = `Log a session and we'll remind you ${intervalLabel(intervalMinutes)} later.`;
  } else if (overdue) {
    title = 'Time for your next session';
    status = `It's been ${formatSpan(now - new Date(lastEndedAt!).getTime())} since your last one.`;
  } else {
    title = `Next reminder in ${formatSpan(due - now)}`;
    status =
      permission === 'granted'
        ? `Reminder set for ${formatTime(due)}.`
        : `Notifications are off, so you won't get an alert at ${formatTime(due)}.`;
  }

  const Icon = enabled ? Bell : BellOff;
  return (
    <Card tone={overdue && enabled ? 'softPeach' : 'blue'}>
      <View style={styles.inline}>
        <Icon size={20} color={colors.primary} />
        <Text style={styles.cardTitle}>{title}</Text>
      </View>
      <Text style={styles.muted}>{status}</Text>
      {lastEndedAt ? (
        <Text style={styles.muted}>Last extraction at {formatTime(lastEndedAt)}</Text>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.xxs, marginTop: spacing.xs },
  greeting: { ...textStyles.display, fontSize: 30, lineHeight: 38, color: colors.primary },
  date: { ...textStyles.label, color: colors.textSecondary },
  hero: { gap: spacing.lg },
  statRow: { flexDirection: 'row', gap: spacing.sm },
  actions: { gap: spacing.sm },
  inline: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  cardTitle: { ...textStyles.subheading, color: colors.textPrimary, flexShrink: 1 },
  activeClock: { ...textStyles.heading, color: colors.primary, fontVariant: ['tabular-nums'] },
  muted: { ...textStyles.label, color: colors.textSecondary },
  section: { gap: spacing.sm },
});
