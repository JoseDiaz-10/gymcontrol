import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { colors, fonts, radii } from '@/presentation/theme/tokens';
import { AppText } from './AppText';

export interface InputProps extends TextInputProps {
  etiqueta?: string;
  error?: string;
  ayuda?: string;
  icono?: keyof typeof Ionicons.glyphMap;
  containerStyle?: StyleProp<ViewStyle>;
}

export function Input({
  etiqueta,
  error,
  ayuda,
  icono,
  multiline,
  style,
  containerStyle,
  onFocus,
  onBlur,
  ...resto
}: InputProps) {
  const [enfocado, setEnfocado] = useState(false);

  return (
    <View style={[styles.contenedor, containerStyle]}>
      {etiqueta ? (
        <AppText variant="caption" color="textMuted" style={styles.etiqueta}>
          {etiqueta}
        </AppText>
      ) : null}
      <View
        style={[
          styles.caja,
          multiline && styles.cajaMultilinea,
          enfocado && styles.cajaEnfocada,
          error ? styles.cajaError : null,
        ]}
      >
        {icono ? (
          <Ionicons
            name={icono}
            size={18}
            color={enfocado ? colors.accent : colors.textSubtle}
            style={styles.icono}
          />
        ) : null}
        <TextInput
          placeholderTextColor={colors.textSubtle}
          selectionColor={colors.accent}
          multiline={multiline}
          style={[styles.entrada, multiline && styles.entradaMultilinea, style]}
          onFocus={(evento) => {
            setEnfocado(true);
            onFocus?.(evento);
          }}
          onBlur={(evento) => {
            setEnfocado(false);
            onBlur?.(evento);
          }}
          {...resto}
        />
      </View>
      {error ? (
        <AppText variant="small" color="danger" style={styles.ayuda}>
          {error}
        </AppText>
      ) : ayuda ? (
        <AppText variant="small" color="textSubtle" style={styles.ayuda}>
          {ayuda}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    gap: 6,
  },
  etiqueta: {
    marginLeft: 2,
  },
  caja: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    minHeight: 50,
  },
  cajaMultilinea: {
    alignItems: 'flex-start',
    paddingVertical: 10,
  },
  cajaEnfocada: {
    borderColor: colors.accent,
    backgroundColor: colors.surfaceAlt,
  },
  cajaError: {
    borderColor: colors.danger,
  },
  icono: {
    marginRight: 10,
  },
  entrada: {
    flex: 1,
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 15,
    paddingVertical: 12,
  },
  entradaMultilinea: {
    minHeight: 84,
    textAlignVertical: 'top',
    paddingVertical: 0,
  },
  ayuda: {
    marginLeft: 2,
  },
});
