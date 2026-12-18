import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/presentation/components/atoms/AppText';
import { IconButton } from '@/presentation/components/atoms/IconButton';

export interface AppHeaderProps {
  titulo: string;
  eyebrow?: string;
  subtitulo?: string;
  onBack?: () => void;
  accionDerecha?: ReactNode;
}

export function AppHeader({ titulo, eyebrow, subtitulo, onBack, accionDerecha }: AppHeaderProps) {
  if (onBack) {
    return (
      <View style={styles.compacto}>
        <IconButton
          icono="chevron-back"
          etiquetaAccesible="Volver"
          onPress={onBack}
          tamano={40}
          tamanoIcono={22}
        />
        <AppText variant="subtitle" numberOfLines={1} style={styles.tituloCompacto}>
          {titulo}
        </AppText>
        {accionDerecha ? <View style={styles.accionCompacta}>{accionDerecha}</View> : null}
      </View>
    );
  }

  return (
    <View style={styles.grande}>
      <View style={styles.columnaTitulo}>
        {eyebrow ? (
          <AppText variant="caption" color="accent" style={styles.eyebrow}>
            {eyebrow}
          </AppText>
        ) : null}
        <AppText variant="display" numberOfLines={1} adjustsFontSizeToFit>
          {titulo}
        </AppText>
        {subtitulo ? (
          <AppText variant="small" color="textMuted" style={styles.subtitulo}>
            {subtitulo}
          </AppText>
        ) : null}
      </View>
      {accionDerecha ? <View style={styles.accionGrande}>{accionDerecha}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  grande: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  columnaTitulo: {
    flex: 1,
  },
  eyebrow: {
    marginBottom: 4,
  },
  subtitulo: {
    marginTop: 2,
  },
  accionGrande: {
    marginTop: 8,
  },
  compacto: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 44,
  },
  tituloCompacto: {
    flex: 1,
  },
  accionCompacta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
