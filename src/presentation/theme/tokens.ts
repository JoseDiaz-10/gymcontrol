export const colors = {
  bg: '#0B0D0A',
  bgElevated: '#10130E',
  surface: '#151912',
  surfaceAlt: '#1B2017',
  surfaceHigh: '#22281D',
  border: '#293023',
  borderStrong: '#3B4432',
  text: '#F2F5EA',
  textMuted: '#A6B09B',
  textSubtle: '#6E7A64',
  accent: '#D4FF3F',
  accentPressed: '#B9E62C',
  accentText: '#0B0D0A',
  accentSoft: 'rgba(212, 255, 63, 0.12)',
  warning: '#FFB020',
  warningSoft: 'rgba(255, 176, 32, 0.14)',
  danger: '#FF5C5C',
  dangerSoft: 'rgba(255, 92, 92, 0.14)',
  info: '#4FD1C5',
  infoSoft: 'rgba(79, 209, 197, 0.14)',
  violet: '#B18CFF',
  violetSoft: 'rgba(177, 140, 255, 0.14)',
  orange: '#FF8A3D',
  pink: '#FF5C9A',
  overlay: 'rgba(4, 6, 3, 0.78)',
  white: '#FFFFFF',
  black: '#000000',
} as const;

export type ColorToken = keyof typeof colors;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 44,
} as const;

export const radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
} as const;

export const fonts = {
  display: 'BebasNeue_400Regular',
  regular: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
  extrabold: 'Manrope_800ExtraBold',
} as const;

export const layout = {
  screenPadding: 20,
  maxContentWidth: 720,
  tabBarHeight: 62,
} as const;

export const coloresPlanes = [
  '#D4FF3F',
  '#FF8A3D',
  '#4FD1C5',
  '#B18CFF',
  '#FF5C9A',
  '#FFB020',
  '#5AC8FA',
  '#FF5C5C',
];
