import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/presentation/components/atoms/AppText';
import { Button } from '@/presentation/components/atoms/Button';
import { colors } from '@/presentation/theme/tokens';

export interface EmptyStateProps {
  titulo: string;
  mensaje: string;
  icono?: keyof typeof Ionicons.glyphMap;
  accion?: {
    etiqueta: string;
    onPress: () => void;
    icono?: keyof typeof Ionicons.glyphMap;
  };
  style?: StyleProp<ViewStyle>;
}

export function EmptyState({
  titulo,
  mensaje,
  icono = 'sparkles',
  accion,
  style,
}: EmptyStateProps) {
  return (
    <View style={[styles.contenedor, style]}>
      <View style={styles.circulo}>
        <Ionicons name={icono} size={28} color={colors.textSubtle} />
      </View>
      <AppText variant="subtitle" align="center">
        {titulo}
      </AppText>
      <AppText variant="body" color="textMuted" align="center" style={styles.mensaje}>
        {mensaje}
      </AppText>
      {accion ? (
        <Button
          titulo={accion.etiqueta}
          icono={accion.icono}
          tamano="sm"
          onPress={accion.onPress}
          style={styles.boton}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    alignItems: 'center',
    paddingVertical: 36,
    paddingHorizontal: 20,
    gap: 6,
  },
  circulo: {
    width: 64,
    height: 64,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  mensaje: {
    maxWidth: 300,
  },
  boton: {
    marginTop: 12,
  },
});
