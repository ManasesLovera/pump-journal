import { CalendarDays } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { SessionRow } from '@/components/sessions';
import { Card, confirm, EmptyState, Screen } from '@/components/ui';
import { colors } from '@/constants/colors';
import { spacing } from '@/constants/spacing';
import { textStyles } from '@/constants/typography';
import type { Session } from '@/services/db';
import { useApp } from '@/store/app';
import { dayKey, dayLabel, formatTime, formatVolume, summarize } from '@/utils/format';

export default function HistoryScreen() {
  const { sessions, settings, deleteSession } = useApp();

  const days = new Map<string, Session[]>();
  for (const s of sessions) {
    const key = dayKey(s.startedAt);
    days.set(key, [...(days.get(key) ?? []), s]);
  }

  const remove = async (s: Session) => {
    const ok = await confirm(
      'Delete session?',
      `The session from ${formatTime(s.startedAt)} will be permanently removed.`,
      'Delete',
    );
    if (ok) await deleteSession(s.id);
  };

  return (
    <Screen title="History">
      {sessions.length === 0 ? (
        <Card>
          <EmptyState
            icon={CalendarDays}
            title="Your history starts here"
            body="Every session you save will be listed here, grouped by day."
          />
        </Card>
      ) : (
        [...days].map(([key, daySessions]) => {
          const total = summarize(daySessions);
          return (
            <View key={key} style={styles.day}>
              <View style={styles.dayHeader}>
                <Text style={styles.dayTitle}>{dayLabel(key)}</Text>
                <Text style={styles.dayTotal}>
                  {formatVolume(total.volumeOz, settings.volumeUnit)} · {total.count}{' '}
                  {total.count === 1 ? 'session' : 'sessions'}
                </Text>
              </View>
              <Card>
                {daySessions.map((s) => (
                  <SessionRow
                    key={s.id}
                    session={s}
                    unit={settings.volumeUnit}
                    showType
                    onDelete={() => remove(s)}
                  />
                ))}
              </Card>
            </View>
          );
        })
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  day: { gap: spacing.sm },
  dayHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  dayTitle: { ...textStyles.subheading, color: colors.textPrimary },
  dayTotal: { ...textStyles.label, color: colors.textSecondary },
});
