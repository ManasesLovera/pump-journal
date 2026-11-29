import Constants from 'expo-constants';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Linking, StyleSheet, Switch, Text, TextInput, View } from 'react-native';

import { Button, Card, Chip, confirm, Screen, SectionTitle, Segmented } from '@/components/ui';
import { colors } from '@/constants/colors';
import { radius, spacing, touchTarget } from '@/constants/spacing';
import { textStyles } from '@/constants/typography';
import type { VolumeUnit } from '@/services/db';
import {
  cancelPhaseAlerts,
  getPermissionStatus,
  requestPermission,
  type PermissionStatus,
} from '@/services/notifications';
import { useApp } from '@/store/app';
import { intervalLabel } from '@/utils/format';

const INTERVALS = [60, 90, 120, 150, 180, 240];

const PERMISSION_TEXT: Record<PermissionStatus, string> = {
  granted: 'Allowed',
  denied: 'Not allowed. You can turn them on in iOS Settings.',
  undetermined: 'Not asked yet',
  unavailable: 'Not available on this device',
};

export default function SettingsScreen() {
  const { settings, updateSettings, resetAll } = useApp();
  const [name, setName] = useState(settings.name ?? '');
  const [permission, setPermission] = useState<PermissionStatus>('undetermined');

  useFocusEffect(
    useCallback(() => {
      getPermissionStatus().then(setPermission);
    }, []),
  );

  const saveName = () => {
    const trimmed = name.trim();
    if (trimmed && trimmed !== settings.name) updateSettings({ name: trimmed });
    else setName(settings.name ?? '');
  };

  const allowNotifications = async () => {
    setPermission(await requestPermission());
    await useApp.getState().syncReminder();
  };

  const deleteAll = async () => {
    const ok = await confirm(
      'Delete all data?',
      'All sessions and settings will be permanently removed from this phone. This cannot be undone.',
      'Delete everything',
    );
    if (ok) {
      await cancelPhaseAlerts();
      await resetAll();
    }
  };

  return (
    <Screen title="Settings">
      <View style={styles.section}>
        <SectionTitle>Your name</SectionTitle>
        <TextInput
          value={name}
          onChangeText={setName}
          onEndEditing={saveName}
          onSubmitEditing={saveName}
          onBlur={saveName}
          autoCapitalize="words"
          returnKeyType="done"
          placeholder="Your name"
          placeholderTextColor={colors.textSecondary}
          style={styles.input}
          accessibilityLabel="Your name"
        />
      </View>

      <View style={styles.section}>
        <SectionTitle>Reminders</SectionTitle>
        <Card>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Pumping reminders</Text>
            <Switch
              value={settings.remindersEnabled}
              onValueChange={(v) => updateSettings({ remindersEnabled: v })}
              trackColor={{ true: colors.primary, false: colors.border }}
              accessibilityLabel="Pumping reminders"
            />
          </View>
          <Text style={styles.rowLabel}>Remind me after</Text>
          <View style={styles.chips}>
            {INTERVALS.map((m) => (
              <Chip
                key={m}
                label={m % 60 === 0 ? `${m / 60}h` : `${Math.floor(m / 60)}h 30m`}
                selected={settings.reminderIntervalMinutes === m}
                onPress={() => updateSettings({ reminderIntervalMinutes: m })}
              />
            ))}
          </View>
          <Text style={styles.hint}>
            You&apos;ll get a reminder {intervalLabel(settings.reminderIntervalMinutes)} after your
            last session.
          </Text>
          <View style={[styles.row, styles.divider]}>
            <View style={styles.flex}>
              <Text style={styles.rowLabel}>Notifications</Text>
              <Text style={styles.hint}>{PERMISSION_TEXT[permission]}</Text>
            </View>
            {permission === 'undetermined' ? (
              <Button label="Allow" variant="secondary" onPress={allowNotifications} />
            ) : null}
            {permission === 'denied' ? (
              <Button label="Open" variant="secondary" onPress={() => Linking.openSettings()} />
            ) : null}
          </View>
        </Card>
      </View>

      <View style={styles.section}>
        <SectionTitle>Units</SectionTitle>
        <Segmented<VolumeUnit>
          options={[
            { value: 'oz', label: 'Ounces (oz)' },
            { value: 'ml', label: 'Milliliters (ml)' },
          ]}
          value={settings.volumeUnit}
          onChange={(volumeUnit) => updateSettings({ volumeUnit })}
        />
      </View>

      <View style={styles.section}>
        <SectionTitle>About</SectionTitle>
        <Card>
          <Text style={styles.rowLabel}>Pump Journal {Constants.expoConfig?.version ?? ''}</Text>
          <Text style={styles.hint}>
            Your data is stored only on this phone. No account, no cloud, no tracking.
          </Text>
        </Card>
      </View>

      <Button label="Delete all data" variant="secondary" onPress={deleteAll} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  flex: { flex: 1 },
  input: {
    minHeight: touchTarget.comfortable,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    ...textStyles.body,
    color: colors.textPrimary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    minHeight: touchTarget.min,
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm },
  rowLabel: { ...textStyles.bodyStrong, color: colors.textPrimary },
  hint: { ...textStyles.caption, color: colors.textSecondary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
});
