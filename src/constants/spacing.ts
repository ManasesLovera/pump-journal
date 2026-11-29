/**
 * Pump Journal layout tokens: spacing (4 pt base), corner radii and
 * touch-target sizes. See DESIGN.md › Layout.
 */
export const spacing = {
  none: 0,
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 40,
  huge: 56,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

/** Minimum interactive sizes (Apple HIG: 44 pt). */
export const touchTarget = {
  min: 44,
  comfortable: 52,
  primaryAction: 56,
} as const;

/** Horizontal padding applied to screen content. */
export const screenPadding = spacing.lg;

export type SpacingToken = keyof typeof spacing;
export type RadiusToken = keyof typeof radius;
