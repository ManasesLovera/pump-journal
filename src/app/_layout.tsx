import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_600SemiBold,
  DMSans_700Bold,
} from '@expo-google-fonts/dm-sans';
import { Lora_400Regular_Italic, Lora_500Medium, Lora_600SemiBold } from '@expo-google-fonts/lora';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/colors';
import { spacing } from '@/constants/spacing';
import { textStyles } from '@/constants/typography';
import { useApp } from '@/store/app';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
    Lora_400Regular_Italic,
    Lora_500Medium,
    Lora_600SemiBold,
  });
  const dataReady = useApp((s) => s.ready);
  const error = useApp((s) => s.error);

  useEffect(() => {
    const { load, syncReminder } = useApp.getState();
    load().then(syncReminder);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') syncReminder();
    });
    return () => sub.remove();
  }, []);

  const ready = (fontsLoaded || fontError !== null) && dataReady;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  if (error) {
    return (
      <View style={styles.error}>
        <Text style={styles.errorTitle}>Something went wrong</Text>
        <Text style={styles.errorBody}>Pump Journal could not open its local data. {error}</Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        <Stack.Screen name="pump" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="power" options={{ presentation: 'fullScreenModal' }} />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  error: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.xs,
    backgroundColor: colors.background,
  },
  errorTitle: { ...textStyles.heading, color: colors.textPrimary },
  errorBody: { ...textStyles.body, color: colors.textSecondary },
});
