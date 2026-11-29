import { Trash2, Zap } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, Chip } from '@/components/ui';
import { colors } from '@/constants/colors';
import { radius, spacing, touchTarget } from '@/constants/spacing';
import { fontFamily, textStyles } from '@/constants/typography';
import type { Session, VolumeUnit } from '@/services/db';
import { formatSpan, formatTime, formatVolume, sideLabel, toOz, typeLabel } from '@/utils/format';

export function SessionRow({
  session,
  unit,
  showType,
  onDelete,
}: {
  session: Session;
  unit: VolumeUnit;
  showType?: boolean;
  onDelete?: () => void;
}) {
  const details = [
    formatSpan(session.durationSeconds * 1000),
    sideLabel(session.breastSide),
    showType ? typeLabel(session.sessionType) : null,
  ].filter(Boolean);

  return (
    <View style={styles.row}>
      <View style={styles.rowMain}>
        <View style={styles.rowTitle}>
          <Text style={styles.time}>{formatTime(session.startedAt)}</Text>
          {session.sessionType === 'power' ? (
            <Zap size={14} color={colors.primaryMuted} accessibilityLabel="Power pumping" />
          ) : null}
        </View>
        <Text style={styles.meta}>{details.join(' · ')}</Text>
      </View>
      <Text style={styles.volume}>{formatVolume(session.volumeOz, unit)}</Text>
      {onDelete ? (
        <Pressable
          onPress={onDelete}
          accessibilityRole="button"
          accessibilityLabel="Delete session"
          hitSlop={8}
          style={styles.delete}
        >
          <Trash2 size={18} color={colors.textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const QUICK = {
  oz: [0, 0.5, 1, 1.5, 2],
  ml: [0, 15, 30, 45, 60],
};

export function VolumeEntry({
  unit,
  onSave,
  onDiscard,
}: {
  unit: VolumeUnit;
  onSave: (volumeOz: number) => Promise<void>;
  onDiscard: () => void;
}) {
  const [choice, setChoice] = useState<number | 'custom' | null>(null);
  const [custom, setCustom] = useState('');
  const [saving, setSaving] = useState(false);

  const customValue = Number(custom.replace(',', '.'));
  const value =
    choice === 'custom' ? (custom && customValue >= 0 ? customValue : NaN) : (choice ?? NaN);
  const valid = Number.isFinite(value);

  const save = async () => {
    setSaving(true);
    try {
      await onSave(toOz(value, unit));
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.entry}>
      <Text style={styles.question}>How much milk did you extract?</Text>
      <View style={styles.chips}>
        {QUICK[unit].map((v) => (
          <Chip
            key={v}
            label={v === 0 ? 'Nothing' : `${v} ${unit}`}
            selected={choice === v}
            onPress={() => setChoice(v)}
          />
        ))}
        <Chip label="Custom" selected={choice === 'custom'} onPress={() => setChoice('custom')} />
      </View>
      {choice === 'custom' ? (
        <View style={styles.inputWrap}>
          <TextInput
            autoFocus
            value={custom}
            onChangeText={setCustom}
            keyboardType="decimal-pad"
            placeholder="0"
            placeholderTextColor={colors.textSecondary}
            style={styles.input}
            accessibilityLabel={`Custom amount in ${unit}`}
          />
          <Text style={styles.inputUnit}>{unit}</Text>
        </View>
      ) : null}
      <Button
        label={saving ? 'Saving…' : 'Save session'}
        onPress={save}
        disabled={!valid || saving}
      />
      <Button label="Discard session" variant="tertiary" onPress={onDiscard} disabled={saving} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    minHeight: touchTarget.comfortable,
  },
  rowMain: { flex: 1, gap: 2 },
  rowTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxs },
  time: { ...textStyles.bodyStrong, color: colors.textPrimary },
  meta: { ...textStyles.caption, color: colors.textSecondary },
  volume: { ...textStyles.bodyStrong, color: colors.primary },
  delete: { padding: spacing.xxs },
  entry: { gap: spacing.lg },
  question: {
    fontFamily: fontFamily.serifSemiBold,
    fontSize: 24,
    lineHeight: 32,
    color: colors.textPrimary,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: touchTarget.comfortable,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.primary,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
  },
  input: { flex: 1, ...textStyles.body, color: colors.textPrimary, paddingVertical: spacing.sm },
  inputUnit: { ...textStyles.label, color: colors.textSecondary },
});
