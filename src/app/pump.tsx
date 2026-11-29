import { router } from 'expo-router';
import { Pause, Play, Square } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { VolumeEntry } from '@/components/sessions';
import { Button, confirm, ModalScreen, Segmented } from '@/components/ui';
import { colors } from '@/constants/colors';
import { radius, screenPadding, spacing } from '@/constants/spacing';
import { textStyles } from '@/constants/typography';
import { useNow } from '@/hooks/use-now';
import type { BreastSide } from '@/services/db';
import { useApp } from '@/store/app';
import { elapsedMs, formatClock } from '@/utils/format';

const SIDES: { value: BreastSide; label: string }[] = [
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
  { value: 'both', label: 'Both' },
];

export default function PumpSession() {
  const stored = useApp((s) => s.active);
  const unit = useApp((s) => s.settings.volumeUnit);
  const { setActive, saveSession } = useApp.getState();
  const active = stored?.type === 'single' ? stored : null;
  const now = useNow(active && !active.pausedAt ? 500 : 60_000);

  const elapsed = active ? elapsedMs(active, now) : 0;
  const [pendingSide, setPendingSide] = useState<BreastSide>('both');
  const side = active?.side ?? pendingSide;

  const start = () =>
    setActive({
      type: 'single',
      side,
      startedAt: Date.now(),
      pausedAt: null,
      pausedMs: 0,
      stoppedAt: null,
    });

  const togglePause = () => {
    if (!active) return;
    const t = Date.now();
    setActive(
      active.pausedAt
        ? { ...active, pausedAt: null, pausedMs: active.pausedMs + (t - active.pausedAt) }
        : { ...active, pausedAt: t },
    );
  };

  const stop = () => {
    if (!active) return;
    const t = Date.now();
    const pausedMs = active.pausedMs + (active.pausedAt ? t - active.pausedAt : 0);
    setActive({ ...active, pausedAt: null, pausedMs, stoppedAt: t });
  };

  const discard = async () => {
    if (await confirm('Discard session?', 'This session will not be saved.', 'Discard')) {
      await setActive(null);
      router.back();
    }
  };

  const save = async (volumeOz: number) => {
    if (!active?.stoppedAt) return;
    await saveSession({
      startedAt: new Date(active.startedAt).toISOString(),
      endedAt: new Date(active.stoppedAt).toISOString(),
      durationSeconds: Math.floor(elapsedMs(active, active.stoppedAt) / 1000),
      volumeOz,
      breastSide: active.side,
      sessionType: 'single',
    });
    router.back();
  };

  const status = !active ? 'Ready' : active.pausedAt ? 'Paused' : 'Pumping';

  return (
    <ModalScreen title="Pumping session" onClose={() => router.back()}>
      {active?.stoppedAt ? (
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.summary}>
            {formatClock(elapsed)} · {SIDES.find((s) => s.value === active.side)?.label}
          </Text>
          <VolumeEntry unit={unit} onSave={save} onDiscard={discard} />
        </ScrollView>
      ) : (
        <View style={[styles.content, styles.flex]}>
          <View style={styles.timerArea}>
            <View style={[styles.chip, active?.pausedAt ? styles.chipPaused : null]}>
              <Text style={styles.chipText}>{status}</Text>
            </View>
            <Text style={styles.timer} accessibilityRole="timer">
              {formatClock(elapsed)}
            </Text>
          </View>

          <View style={styles.controls}>
            <Text style={styles.label}>Breast</Text>
            <Segmented
              options={SIDES}
              value={side}
              onChange={(value) =>
                active ? setActive({ ...active, side: value }) : setPendingSide(value)
              }
            />
            {active ? (
              <>
                <Button
                  label={active.pausedAt ? 'Resume' : 'Pause'}
                  icon={active.pausedAt ? Play : Pause}
                  variant="secondary"
                  onPress={togglePause}
                />
                <Button label="Stop" icon={Square} onPress={stop} />
              </>
            ) : (
              <Button label="Start" icon={Play} onPress={start} />
            )}
          </View>
        </View>
      )}
    </ModalScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: screenPadding, paddingBottom: spacing.xl, gap: spacing.xl },
  summary: { ...textStyles.label, color: colors.textSecondary, marginTop: spacing.md },
  timerArea: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
  chip: {
    backgroundColor: colors.surfaceAccent,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xxs,
  },
  chipPaused: { backgroundColor: colors.surfaceSupport },
  chipText: { ...textStyles.label, color: colors.primary },
  timer: { ...textStyles.timer, fontSize: 64, lineHeight: 72, color: colors.primary },
  controls: { gap: spacing.sm },
  label: { ...textStyles.label, color: colors.textSecondary },
});
