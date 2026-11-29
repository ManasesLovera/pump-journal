import type { TextStyle } from 'react-native';

/**
 * Pump Journal typography tokens.
 *
 * Font family names match the keys registered with `useFonts` in
 * `src/app/_layout.tsx`. See DESIGN.md › Typography.
 */
export const fontFamily = {
  sansRegular: 'DMSans_400Regular',
  sansMedium: 'DMSans_500Medium',
  sansSemiBold: 'DMSans_600SemiBold',
  sansBold: 'DMSans_700Bold',
  serifMedium: 'Lora_500Medium',
  serifSemiBold: 'Lora_600SemiBold',
  serifItalic: 'Lora_400Regular_Italic',
} as const;

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  display: 34,
  timer: 56,
} as const;

export const lineHeight = {
  xs: 16,
  sm: 20,
  md: 24,
  lg: 26,
  xl: 30,
  xxl: 36,
  display: 42,
  timer: 64,
} as const;

/** Named text styles. Prefer these over ad-hoc combinations. */
export const textStyles = {
  display: {
    fontFamily: fontFamily.serifSemiBold,
    fontSize: fontSize.display,
    lineHeight: lineHeight.display,
  },
  title: {
    fontFamily: fontFamily.sansBold,
    fontSize: fontSize.xxl,
    lineHeight: lineHeight.xxl,
  },
  heading: {
    fontFamily: fontFamily.sansSemiBold,
    fontSize: fontSize.xl,
    lineHeight: lineHeight.xl,
  },
  subheading: {
    fontFamily: fontFamily.sansSemiBold,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.lg,
  },
  body: {
    fontFamily: fontFamily.sansRegular,
    fontSize: fontSize.md,
    lineHeight: lineHeight.md,
  },
  bodyStrong: {
    fontFamily: fontFamily.sansMedium,
    fontSize: fontSize.md,
    lineHeight: lineHeight.md,
  },
  label: {
    fontFamily: fontFamily.sansMedium,
    fontSize: fontSize.sm,
    lineHeight: lineHeight.sm,
  },
  caption: {
    fontFamily: fontFamily.sansRegular,
    fontSize: fontSize.xs,
    lineHeight: lineHeight.xs,
  },
  editorial: {
    fontFamily: fontFamily.serifItalic,
    fontSize: fontSize.lg,
    lineHeight: lineHeight.lg,
  },
  timer: {
    fontFamily: fontFamily.sansSemiBold,
    fontSize: fontSize.timer,
    lineHeight: lineHeight.timer,
    fontVariant: ['tabular-nums'],
  },
} as const satisfies Record<string, TextStyle>;

export type TextStyleToken = keyof typeof textStyles;
