import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/presentation/components/atoms/AppText';
import { colors } from '@/presentation/theme/tokens';

export function LoadingState({ mensaje = 'Cargando...' }: { mensaje?: string }) {
  return (
    <View style={styles.contenedor}>
      <ActivityIndicator color={colors.accent} size="large" />
      <AppText variant="small" color="textMuted">
        {mensaje}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    gap: 12,
  },
});
