import { X, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import {
  initialWindowMetrics,
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { colors } from '@/constants/colors';
import { radius, screenPadding, spacing, touchTarget } from '@/constants/spacing';
import { fontFamily, textStyles } from '@/constants/typography';

export function Screen({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {title ? <Text style={styles.screenTitle}>{title}</Text> : null}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

const tones = {
  white: colors.surface,
  peach: colors.surfaceAccent,
  softPeach: colors.surfaceAccentSoft,
  lavender: colors.surfaceHighlight,
  blue: colors.surfaceSupport,
};

export function Card({
  children,
  tone = 'white',
  style,
}: {
  children: ReactNode;
  tone?: keyof typeof tones;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: tones[tone] },
        tone === 'white' && styles.cardOutline,
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon: Icon,
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'tertiary';
  icon?: LucideIcon;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const textColor = variant === 'primary' ? colors.textOnPrimary : colors.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[variant],
        pressed && variant === 'primary' && { backgroundColor: colors.primaryMuted },
        pressed && variant !== 'primary' && { backgroundColor: colors.surfaceAccentSoft },
        disabled && styles.disabled,
        style,
      ]}
    >
      {Icon ? <Icon size={20} color={textColor} strokeWidth={2} /> : null}
      <Text style={[styles.buttonText, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      <Text style={[styles.chipText, selected && { color: colors.textOnPrimary }]}>{label}</Text>
    </Pressable>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.segmented} accessibilityRole="tablist">
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(o.value)}
            style={[styles.segment, selected && styles.segmentSelected]}
          >
            <Text style={[styles.segmentText, selected && { color: colors.primary }]}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Stat({
  value,
  unit,
  label,
  large,
}: {
  value: string;
  unit?: string;
  label: string;
  large?: boolean;
}) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValueRow}>
        <Text style={large ? styles.statValueLarge : styles.statValue}>{value}</Text>
        {unit ? <Text style={styles.statUnit}> {unit}</Text> : null}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}

export function EmptyState({
  icon: Icon,
  title,
  body,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
}) {
  return (
    <View style={styles.empty}>
      <Icon size={40} color={colors.primaryMuted} strokeWidth={1.75} />
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyBody}>{body}</Text>
    </View>
  );
}

/** Destructive confirmation dialog; resolves true when confirmed. */
export function confirm(title: string, message: string, confirmLabel: string) {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  return new Promise<boolean>((resolve) =>
    Alert.alert(title, message, [
      { text: 'Keep', style: 'cancel', onPress: () => resolve(false) },
      { text: confirmLabel, style: 'destructive', onPress: () => resolve(true) },
    ]),
  );
}

export function CloseButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Close"
      hitSlop={8}
      style={styles.close}
    >
      <X size={24} color={colors.textPrimary} />
    </Pressable>
  );
}

/**
 * Full-screen modal layout with a title and close button. Pads by the device's safe
 * area explicitly: SafeAreaView can measure zero insets inside iOS full-screen modals,
 * which put the header under the status bar.
 */
export function ModalScreen({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  const top = Math.max(insets.top, initialWindowMetrics?.insets.top ?? 0);
  const bottom = Math.max(insets.bottom, initialWindowMetrics?.insets.bottom ?? 0);

  return (
    <View style={[styles.safe, { paddingTop: top, paddingBottom: bottom }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>{title}</Text>
          <CloseButton onPress={onClose} />
        </View>
        {children}
      </KeyboardAvoidingView>
    </View>
  );
}

export const styles = StyleSheet.create({
  flex: { flex: 1 },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: screenPadding,
    paddingVertical: spacing.xs,
  },
  modalTitle: { ...textStyles.subheading, color: colors.textPrimary },
  close: {
    width: touchTarget.min,
    height: touchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: {
    paddingHorizontal: screenPadding,
    paddingTop: spacing.md,
    paddingBottom: spacing.huge,
    gap: spacing.xl,
  },
  screenTitle: { ...textStyles.title, color: colors.textPrimary },
  card: { borderRadius: radius.xl, padding: spacing.lg, gap: spacing.sm },
  cardOutline: { borderWidth: 1, borderColor: colors.border },
  button: {
    minHeight: touchTarget.primaryAction,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  primary: { backgroundColor: colors.primary },
  secondary: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: touchTarget.comfortable,
  },
  tertiary: { backgroundColor: 'transparent', minHeight: touchTarget.min },
  disabled: { opacity: 0.4 },
  buttonText: { fontFamily: fontFamily.sansSemiBold, fontSize: 16, lineHeight: 22 },
  chip: {
    minHeight: touchTarget.comfortable,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { ...textStyles.bodyStrong, color: colors.textPrimary },
  segmented: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceSupport,
    borderRadius: radius.pill,
    padding: spacing.xxs,
  },
  segment: {
    flex: 1,
    minHeight: touchTarget.min,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentSelected: { backgroundColor: colors.surface },
  segmentText: { ...textStyles.label, color: colors.textSecondary },
  stat: { flex: 1, gap: spacing.xxs },
  statValueRow: { color: colors.textPrimary },
  statValue: { ...textStyles.heading, color: colors.textPrimary },
  statValueLarge: { ...textStyles.title, fontSize: 34, lineHeight: 42, color: colors.primary },
  statUnit: { ...textStyles.label, color: colors.textSecondary },
  statLabel: { ...textStyles.caption, color: colors.textSecondary },
  sectionTitle: { ...textStyles.subheading, color: colors.textPrimary },
  empty: { alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.xl },
  emptyTitle: {
    fontFamily: fontFamily.serifSemiBold,
    fontSize: 20,
    lineHeight: 28,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  emptyBody: { ...textStyles.body, color: colors.textSecondary, textAlign: 'center' },
});
