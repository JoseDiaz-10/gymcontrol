import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/presentation/components/atoms/AppText';
import { Button } from '@/presentation/components/atoms/Button';
import { colors } from '@/presentation/theme/tokens';

export interface ErrorStateProps {
  mensaje: string;
  onReintentar?: () => void;
}

export function ErrorState({ mensaje, onReintentar }: ErrorStateProps) {
  return (
    <View style={styles.contenedor}>
      <Ionicons name="alert-circle-outline" size={34} color={colors.danger} />
      <AppText variant="subtitle" align="center">
        No se pudo cargar
      </AppText>
      <AppText variant="body" color="textMuted" align="center" style={styles.mensaje}>
        {mensaje}
      </AppText>
      {onReintentar ? (
        <Button
          titulo="Reintentar"
          variante="secondary"
          tamano="sm"
          icono="refresh"
          onPress={onReintentar}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
    gap: 8,
  },
  mensaje: {
    maxWidth: 300,
  },
});
