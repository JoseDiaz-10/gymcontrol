import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/presentation/components/atoms/AppText';
import { Button } from '@/presentation/components/atoms/Button';
import { colors, radii } from '@/presentation/theme/tokens';

export interface ConfirmDialogProps {
  visible: boolean;
  titulo: string;
  mensaje: string;
  textoConfirmar?: string;
  textoCancelar?: string;
  peligro?: boolean;
  cargando?: boolean;
  onConfirmar: () => void;
  onCancelar: () => void;
}

export function ConfirmDialog({
  visible,
  titulo,
  mensaje,
  textoConfirmar = 'Confirmar',
  textoCancelar = 'Cancelar',
  peligro,
  cargando,
  onConfirmar,
  onCancelar,
}: ConfirmDialogProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancelar}
    >
      <View style={styles.fondo}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={cargando ? undefined : onCancelar}
          accessibilityLabel="Cerrar diálogo"
        />
        <View style={styles.dialogo} accessibilityViewIsModal>
          <View
            style={[
              styles.icono,
              { backgroundColor: peligro ? colors.dangerSoft : colors.accentSoft },
            ]}
          >
            <Ionicons
              name={peligro ? 'warning-outline' : 'alert-circle'}
              size={24}
              color={peligro ? colors.danger : colors.accent}
            />
          </View>
          <AppText variant="subtitle" align="center">
            {titulo}
          </AppText>
          <AppText variant="body" color="textMuted" align="center">
            {mensaje}
          </AppText>
          <View style={styles.botones}>
            <Button
              titulo={textoCancelar}
              variante="secondary"
              onPress={onCancelar}
              deshabilitado={cargando}
              style={styles.boton}
            />
            <Button
              titulo={textoConfirmar}
              variante={peligro ? 'danger' : 'primary'}
              onPress={onConfirmar}
              cargando={cargando}
              style={styles.boton}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  dialogo: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.bgElevated,
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 22,
    gap: 8,
    alignItems: 'center',
  },
  icono: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  botones: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    alignSelf: 'stretch',
  },
  boton: {
    flex: 1,
  },
});
