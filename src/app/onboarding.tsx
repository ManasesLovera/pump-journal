import { router } from 'expo-router';
import { Heart } from 'lucide-react-native';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui';
import { colors } from '@/constants/colors';
import { radius, screenPadding, spacing, touchTarget } from '@/constants/spacing';
import { textStyles } from '@/constants/typography';
import { requestPermission } from '@/services/notifications';
import { useApp } from '@/store/app';

export default function Onboarding() {
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const trimmed = name.trim();

  const start = async () => {
    setSaving(true);
    try {
      await useApp.getState().updateSettings({ name: trimmed });
      await requestPermission();
      await useApp.getState().syncReminder();
      router.replace('/');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.hero}>
          <View style={styles.badge}>
            <Heart size={28} color={colors.primary} strokeWidth={1.75} />
          </View>
          <Text style={styles.title}>Welcome to Pump Journal</Text>
          <Text style={styles.subtitle}>
            Let&apos;s make tracking your pumping journey a little easier.
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>What is your name?</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            placeholderTextColor={colors.textSecondary}
            autoCapitalize="words"
            autoComplete="given-name"
            returnKeyType="done"
            onSubmitEditing={() => trimmed && start()}
            style={styles.input}
          />
          <Button
            label="Get Started"
            onPress={start}
            disabled={!trimmed || saving}
            style={styles.button}
          />
          <Text style={styles.note}>Everything stays on this phone. No account needed.</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { flex: 1, paddingHorizontal: screenPadding, justifyContent: 'space-between' },
  hero: { flex: 1, justifyContent: 'center', gap: spacing.md },
  badge: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAccent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { ...textStyles.display, color: colors.primary },
  subtitle: { ...textStyles.body, fontSize: 18, lineHeight: 26, color: colors.textSecondary },
  form: { gap: spacing.sm, paddingBottom: spacing.xl },
  label: { ...textStyles.label, color: colors.textSecondary },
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
  button: { marginTop: spacing.xs },
  note: { ...textStyles.caption, color: colors.textSecondary, textAlign: 'center' },
});
