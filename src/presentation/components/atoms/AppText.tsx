import type { ComponentProps, ReactNode } from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';

import { colors, fonts, type ColorToken } from '@/presentation/theme/tokens';

export type VarianteTexto =
  | 'display'
  | 'title'
  | 'heading'
  | 'subtitle'
  | 'body'
  | 'bodyMedium'
  | 'bodyStrong'
  | 'label'
  | 'caption'
  | 'small'
  | 'stat'
  | 'price';

const VARIANTES: Record<VarianteTexto, TextStyle> = {
  display: { fontFamily: fonts.display, fontSize: 44, lineHeight: 46, letterSpacing: 0.6 },
  title: { fontFamily: fonts.display, fontSize: 32, lineHeight: 34, letterSpacing: 0.5 },
  heading: { fontFamily: fonts.display, fontSize: 24, lineHeight: 26, letterSpacing: 0.4 },
  subtitle: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  bodyMedium: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22 },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 21 },
  label: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18 },
  caption: {
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  small: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
  stat: { fontFamily: fonts.display, fontSize: 40, lineHeight: 40, letterSpacing: 0.5 },
  price: { fontFamily: fonts.display, fontSize: 34, lineHeight: 36, letterSpacing: 0.5 },
};

export interface AppTextProps extends Omit<ComponentProps<typeof Text>, 'style'> {
  variant?: VarianteTexto;
  color?: ColorToken | (string & {});
  align?: TextStyle['textAlign'];
  style?: StyleProp<TextStyle>;
  children?: ReactNode;
}

export function AppText({
  variant = 'body',
  color = 'text',
  align,
  style,
  children,
  ...resto
}: AppTextProps) {
  const colorResuelto = (colors as Record<string, string>)[color] ?? color;
  return (
    <Text
      {...resto}
      style={[
        VARIANTES[variant],
        { color: colorResuelto },
        align ? { textAlign: align } : null,
        style,
      ]}
    >
      {children}
    </Text>
  );
}
