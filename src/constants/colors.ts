/**
 * Pump Journal color tokens.
 *
 * `palette` holds the raw brand values. Components should consume the
 * semantic `colors` map so intent stays stable if a raw value changes.
 * See DESIGN.md › Color.
 */
export const palette = {
  primaryNavy: '#29365F',
  softNavy: '#414F78',
  peach: '#F8E5E1',
  softPeach: '#FBEFEB',
  lavender: '#EAE5F1',
  softBlue: '#E7ECF5',
  cream: '#FFFAF7',
  white: '#FFFFFF',
  textPrimary: '#34384A',
  textSecondary: '#858493',
  border: '#EEE8E8',
} as const;

export const colors = {
  background: palette.cream,
  surface: palette.white,
  surfaceAccent: palette.peach,
  surfaceAccentSoft: palette.softPeach,
  surfaceHighlight: palette.lavender,
  surfaceSupport: palette.softBlue,

  textPrimary: palette.textPrimary,
  textSecondary: palette.textSecondary,
  textOnPrimary: palette.white,
  textEmphasis: palette.softNavy,

  primary: palette.primaryNavy,
  primaryMuted: palette.softNavy,

  border: palette.border,
} as const;

export type ColorToken = keyof typeof colors;
