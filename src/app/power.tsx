import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Pause, Play } from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { VolumeEntry } from '@/components/sessions';
import { Button, CloseButton, confirm } from '@/components/ui';
import { colors } from '@/constants/colors';
import { radius, screenPadding, spacing } from '@/constants/spacing';
import { textStyles } from '@/constants/typography';
import { useNow } from '@/hooks/use-now';
import type { ActiveTimer } from '@/services/db';
import { cancelPhaseAlerts, schedulePhaseAlerts } from '@/services/notifications';
import { useApp } from '@/store/app';
import { elapsedMs, formatClock } from '@/utils/format';

const MIN = 60_000;
const PHASES = [
  { kind: 'pump', ms: 20 * MIN },
  { kind: 'rest', ms: 10 * MIN },
  { kind: 'pump', ms: 20 * MIN },
  { kind: 'rest', ms: 10 * MIN },
] as const;
const TOTAL_MS = PHASES.reduce((sum, p) => sum + p.ms, 0);
const PHASE_STARTS = PHASES.map((_, i) => PHASES.slice(0, i).reduce((sum, p) => sum + p.ms, 0));

function progress(elapsed: number) {
  let phaseStart = 0;
  for (let index = 0; index < PHASES.length; index++) {
    const phaseEnd = phaseStart + PHASES[index].ms;
    if (elapsed < phaseEnd) {
      return { index, phaseElapsed: elapsed - phaseStart, phaseRemaining: phaseEnd - elapsed };
    }
    phaseStart = phaseEnd;
  }
  return { index: PHASES.length - 1, phaseElapsed: PHASES.at(-1)!.ms, phaseRemaining: 0 };
}

/** Native notifications for each upcoming phase change, so alerts fire even in the background. */
function scheduleAlerts(timer: ActiveTimer, now: number) {
  const elapsed = elapsedMs(timer, now);
  let boundary = 0;
  const alerts = PHASES.map((phase, i) => {
    boundary += phase.ms;
    const last = i === PHASES.length - 1;
    return {
      at: now + (boundary - elapsed),
      title: last ? 'Power pumping complete' : phase.kind === 'pump' ? 'Rest time' : 'Time to pump',
      body: last
        ? 'Great work. Log how much milk you extracted.'
        : `Next: ${PHASES[i + 1].kind === 'pump' ? 'pump' : 'rest'} for ${PHASES[i + 1].ms / MIN} minutes.`,
    };
  });
  return schedulePhaseAlerts(alerts);
}

export default function PowerPumping() {
  const stored = useApp((s) => s.active);
  const unit = useApp((s) => s.settings.volumeUnit);
  const { setActive, saveSession } = useApp.getState();
  const active = stored?.type === 'power' ? stored : null;
  const running = !!active && !active.pausedAt && !active.stoppedAt;
  const now = useNow(running ? 500 : 60_000);

  const elapsed = active ? Math.min(elapsedMs(active, now), TOTAL_MS) : 0;
  const { index, phaseElapsed, phaseRemaining } = progress(elapsed);
  const phase = PHASES[index];
  const isRest = phase.kind === 'rest';

  const lastIndex = useRef(index);
  useEffect(() => {
    if (running && index !== lastIndex.current) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    lastIndex.current = index;
  }, [index, running]);

  useEffect(() => {
    if (active && running && elapsedMs(active, now) >= TOTAL_MS) {
      setActive({ ...active, stoppedAt: active.startedAt + active.pausedMs + TOTAL_MS });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  }, [active, running, now, setActive]);

  const start = () => {
    const t = Date.now();
    const timer: ActiveTimer = {
      type: 'power',
      side: null,
      startedAt: t,
      pausedAt: null,
      pausedMs: 0,
      stoppedAt: null,
    };
    setActive(timer);
    scheduleAlerts(timer, t);
  };

  const togglePause = () => {
    if (!active) return;
    const t = Date.now();
    if (active.pausedAt) {
      const resumed = {
        ...active,
        pausedAt: null,
        pausedMs: active.pausedMs + (t - active.pausedAt),
      };
      setActive(resumed);
      scheduleAlerts(resumed, t);
    } else {
      setActive({ ...active, pausedAt: t });
      cancelPhaseAlerts();
    }
  };

  const finishNow = () => {
    if (!active) return;
    const t = Date.now();
    const pausedMs = active.pausedMs + (active.pausedAt ? t - active.pausedAt : 0);
    setActive({ ...active, pausedAt: null, pausedMs, stoppedAt: t });
    cancelPhaseAlerts();
  };

  const cancel = async () => {
    if (
      await confirm('Cancel power pumping?', 'This routine will not be saved.', 'Cancel routine')
    ) {
      cancelPhaseAlerts();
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
      breastSide: null,
      sessionType: 'power',
    });
    router.back();
  };

  const ringColor = isRest ? colors.primaryMuted : colors.primary;
  const SIZE = 260;
  const STROKE = 14;
  const r = (SIZE - STROKE) / 2;
  const circumference = 2 * Math.PI * r;
  const phaseFraction = active ? phaseElapsed / phase.ms : 0;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Power pumping</Text>
          <CloseButton onPress={() => router.back()} />
        </View>

        {active?.stoppedAt ? (
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <Text style={styles.summary}>Routine finished · {formatClock(elapsed)}</Text>
            <VolumeEntry
              unit={unit}
              onSave={save}
              onDiscard={async () => {
                if (await confirm('Discard routine?', 'It will not be saved.', 'Discard')) {
                  await setActive(null);
                  router.back();
                }
              }}
            />
          </ScrollView>
        ) : (
          <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.routine}>2 rounds of 20 min pumping and 10 min rest · 60 min</Text>

            <View style={[styles.ringCard, isRest && active ? styles.restCard : null]}>
              <View style={[styles.chip, isRest && active ? styles.restChip : null]}>
                <Text style={styles.chipText}>
                  {!active
                    ? 'Ready'
                    : active.pausedAt
                      ? 'Paused'
                      : `${isRest ? 'Resting' : 'Pumping'} · ${index + 1} of ${PHASES.length}`}
                </Text>
              </View>
              <View style={styles.ring}>
                <Svg width={SIZE} height={SIZE}>
                  <Circle
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={r}
                    stroke={colors.surface}
                    strokeWidth={STROKE}
                    fill="none"
                  />
                  <Circle
                    cx={SIZE / 2}
                    cy={SIZE / 2}
                    r={r}
                    stroke={ringColor}
                    strokeWidth={STROKE}
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - phaseFraction)}
                    transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
                  />
                </Svg>
                <View style={styles.ringCenter}>
                  <Text style={styles.timer} accessibilityRole="timer">
                    {formatClock(active ? phaseRemaining : phase.ms)}
                  </Text>
                  <Text style={styles.caption}>
                    {active ? 'left in this phase' : 'first pumping phase'}
                  </Text>
                </View>
              </View>
              <Text style={styles.total}>{formatClock(TOTAL_MS - elapsed)} total remaining</Text>
            </View>

            <Timeline elapsed={elapsed} />

            {active ? (
              <View style={styles.controls}>
                <Button
                  label={active.pausedAt ? 'Resume' : 'Pause'}
                  icon={active.pausedAt ? Play : Pause}
                  onPress={togglePause}
                />
                <Button label="Finish and log" variant="secondary" onPress={finishNow} />
                <Button label="Cancel routine" variant="tertiary" onPress={cancel} />
              </View>
            ) : (
              <Button label="Start" icon={Play} onPress={start} />
            )}
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Timeline({ elapsed }: { elapsed: number }) {
  return (
    <View style={styles.timeline} accessibilityLabel="Routine progress">
      {PHASES.map((p, i) => {
        const fill = Math.min(1, Math.max(0, (elapsed - PHASE_STARTS[i]) / p.ms));
        return (
          <View
            key={i}
            style={[
              styles.segment,
              {
                flex: p.ms,
                backgroundColor: p.kind === 'pump' ? colors.surfaceAccent : colors.surfaceSupport,
              },
            ]}
          >
            <View
              style={[
                styles.segmentFill,
                {
                  width: `${fill * 100}%`,
                  backgroundColor: p.kind === 'pump' ? colors.primary : colors.primaryMuted,
                },
              ]}
            />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: screenPadding,
    paddingVertical: spacing.xs,
  },
  title: { ...textStyles.subheading, color: colors.textPrimary },
  content: { paddingHorizontal: screenPadding, paddingBottom: spacing.xl, gap: spacing.xl },
  summary: { ...textStyles.label, color: colors.textSecondary, marginTop: spacing.md },
  routine: { ...textStyles.label, color: colors.textSecondary, textAlign: 'center' },
  ringCard: {
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xl,
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceAccent,
  },
  restCard: { backgroundColor: colors.surfaceSupport },
  chip: {
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xxs,
  },
  restChip: { backgroundColor: colors.surfaceHighlight },
  chipText: { ...textStyles.label, color: colors.primary },
  ring: { alignItems: 'center', justifyContent: 'center' },
  ringCenter: { position: 'absolute', alignItems: 'center' },
  timer: { ...textStyles.timer, color: colors.primary },
  caption: { ...textStyles.caption, color: colors.textSecondary },
  total: { ...textStyles.bodyStrong, color: colors.textEmphasis, fontVariant: ['tabular-nums'] },
  timeline: { flexDirection: 'row', gap: spacing.xxs, height: 12 },
  segment: { borderRadius: radius.pill, overflow: 'hidden' },
  segmentFill: { height: '100%' },
  controls: { gap: spacing.sm },
});
