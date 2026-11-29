import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/constants/colors';
import { screenPadding, spacing } from '@/constants/spacing';
import { textStyles } from '@/constants/typography';

/**
 * Placeholder entry route. Confirms the foundation (routing, fonts and
 * design tokens) is wired up. Replace with the Dashboard when it is built.
 */
export default function Index() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Pump Journal</Text>
        <Text style={styles.subtitle}>Project foundation is ready.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: screenPadding,
  },
  title: {
    ...textStyles.display,
    color: colors.primary,
  },
  subtitle: {
    ...textStyles.body,
    color: colors.textSecondary,
  },
});
