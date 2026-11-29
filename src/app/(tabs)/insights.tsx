import { DMSans_400Regular } from '@expo-google-fonts/dm-sans';
import { useFont } from '@shopify/react-native-skia';
import { ChartColumn } from 'lucide-react-native';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { Bar, CartesianChart } from 'victory-native';

import { Card, EmptyState, Screen, SectionTitle, Stat } from '@/components/ui';
import { colors } from '@/constants/colors';
import { spacing } from '@/constants/spacing';
import { textStyles } from '@/constants/typography';
import { useNow } from '@/hooks/use-now';
import type { VolumeUnit } from '@/services/db';
import { useApp } from '@/store/app';
import {
  dayKey,
  formatSpan,
  formatVolume,
  lastDays,
  ML_PER_OZ,
  sessionsOnDay,
  summarize,
  volumeParts,
} from '@/utils/format';

export default function Insights() {
  const { sessions, settings } = useApp();
  const unit = settings.volumeUnit;
  const now = useNow(60_000);

  const today = summarize(sessionsOnDay(sessions, dayKey(now)));
  const week = lastDays(7).map((key, i) => {
    const s = summarize(sessionsOnDay(sessions, key));
    const [y, m, d] = key.split('-').map(Number);
    return {
      x: i,
      label: new Date(y, m - 1, d).toLocaleDateString([], { weekday: 'short' }),
      volume: unit === 'ml' ? s.volumeOz * ML_PER_OZ : s.volumeOz,
      volumeOz: s.volumeOz,
      count: s.count,
    };
  });
  const weekOz = week.reduce((sum, d) => sum + d.volumeOz, 0);
  const weekCount = week.reduce((sum, d) => sum + d.count, 0);
  const todayVolume = volumeParts(today.volumeOz, unit);

  if (sessions.length === 0) {
    return (
      <Screen title="Insights">
        <Card>
          <EmptyState
            icon={ChartColumn}
            title="Insights will appear here"
            body="Save a few sessions to see your daily and weekly production."
          />
        </Card>
      </Screen>
    );
  }

  return (
    <Screen title="Insights">
      <View style={styles.section}>
        <SectionTitle>Today</SectionTitle>
        <Card tone="lavender" style={styles.grid}>
          <View style={styles.gridRow}>
            <Stat value={todayVolume.value} unit={todayVolume.unit} label="Total volume" />
            <Stat value={String(today.count)} label="Sessions" />
          </View>
          <View style={styles.gridRow}>
            <Stat
              value={today.avgDurationMs !== null ? formatSpan(today.avgDurationMs) : '—'}
              label="Avg. duration"
            />
            <Stat
              value={today.avgIntervalMs !== null ? formatSpan(today.avgIntervalMs) : '—'}
              label="Avg. interval"
            />
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <SectionTitle>Last 7 days</SectionTitle>
        <Card>
          {/* Skia needs CanvasKit loaded on web, so the chart is native-only. */}
          {Platform.OS !== 'web' ? <WeeklyChart week={week} unit={unit} /> : null}
          {week.map((d) => (
            <View key={d.x} style={styles.dayRow}>
              <Text style={styles.dayLabel}>{d.label}</Text>
              <Text style={styles.dayValue}>
                {d.count} {d.count === 1 ? 'session' : 'sessions'}
              </Text>
              <Text style={[styles.dayValue, styles.dayVolume]}>
                {formatVolume(d.volumeOz, unit)}
              </Text>
            </View>
          ))}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionTitle>Weekly summary</SectionTitle>
        <Card tone="blue" style={styles.gridRow}>
          <Stat value={formatVolume(weekOz, unit)} label="Weekly total" />
          <Stat value={formatVolume(weekOz / 7, unit)} label="Daily average" />
          <Stat value={`${Number((weekCount / 7).toFixed(1))}`} label="Sessions per day" />
        </Card>
      </View>
    </Screen>
  );
}

function WeeklyChart({
  week,
  unit,
}: {
  week: { x: number; label: string; volume: number }[];
  unit: VolumeUnit;
}) {
  const font = useFont(DMSans_400Regular, 12);
  const maxVolume = Math.max(...week.map((d) => d.volume));
  return (
    <View style={styles.chart} accessibilityLabel="Daily production chart for the last 7 days">
      <CartesianChart
        data={week}
        xKey="x"
        yKeys={['volume']}
        domain={{ y: [0, maxVolume > 0 ? maxVolume * 1.2 : 1] }}
        domainPadding={{ left: 24, right: 24 }}
        frame={{ lineWidth: 0 }}
        xAxis={{
          font,
          tickCount: 7,
          tickValues: week.map((d) => d.x),
          formatXLabel: (x) => week[x]?.label ?? '',
          labelColor: colors.textSecondary,
          lineWidth: 0,
        }}
        yAxis={[
          {
            font,
            tickCount: 4,
            labelColor: colors.textSecondary,
            lineColor: colors.border,
            formatYLabel: (v) => String(Math.round(Number(v) * 10) / 10),
          },
        ]}
      >
        {({ points, chartBounds }) => (
          <Bar
            points={points.volume}
            chartBounds={chartBounds}
            color={colors.primary}
            roundedCorners={{ topLeft: 8, topRight: 8 }}
            innerPadding={0.4}
          />
        )}
      </CartesianChart>
      <Text style={styles.chartCaption}>Daily production ({unit})</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  grid: { gap: spacing.lg },
  gridRow: { flexDirection: 'row', gap: spacing.sm },
  chart: { height: 220, gap: spacing.xs },
  chartCaption: { ...textStyles.caption, color: colors.textSecondary, textAlign: 'center' },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  dayLabel: { ...textStyles.bodyStrong, color: colors.textPrimary, width: 56 },
  dayValue: { ...textStyles.label, color: colors.textSecondary, flex: 1 },
  dayVolume: { color: colors.primary, textAlign: 'right' },
});
