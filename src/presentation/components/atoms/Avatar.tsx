import { StyleSheet, View } from 'react-native';

import { colorDeNombre, iniciales } from '@/presentation/utils/formatters';
import { fonts, radii } from '@/presentation/theme/tokens';
import { AppText } from './AppText';

export interface AvatarProps {
  nombre: string;
  apellidos: string;
  tamano?: number;
  color?: string;
}

export function Avatar({ nombre, apellidos, tamano = 46, color }: AvatarProps) {
  const fondo = color ?? colorDeNombre(`${nombre} ${apellidos}`);
  return (
    <View
      style={[
        styles.base,
        {
          width: tamano,
          height: tamano,
          borderRadius: tamano * 0.32,
          backgroundColor: `${fondo}26`,
          borderColor: `${fondo}40`,
        },
      ]}
    >
      <AppText
        style={{
          fontFamily: fonts.extrabold,
          fontSize: tamano * 0.36,
          lineHeight: tamano * 0.48,
          color: fondo,
        }}
      >
        {iniciales(nombre, apellidos)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: radii.md,
  },
});
