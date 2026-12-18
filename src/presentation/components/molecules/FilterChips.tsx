import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { AppText } from '@/presentation/components/atoms/AppText';
import { colors, fonts, radii } from '@/presentation/theme/tokens';

export interface OpcionChip<T extends string = string> {
  valor: T;
  etiqueta: string;
}

export interface FilterChipsProps<T extends string> {
  opciones: OpcionChip<T>[];
  valor: T;
  onChange: (valor: T) => void;
}

export function FilterChips<T extends string>({
  opciones,
  valor,
  onChange,
}: FilterChipsProps<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.lista}
    >
      {opciones.map((opcion) => {
        const activo = opcion.valor === valor;
        return (
          <Pressable
            key={opcion.valor}
            onPress={() => onChange(opcion.valor)}
            accessibilityRole="button"
            accessibilityState={{ selected: activo }}
            style={({ pressed }) => [
              styles.chip,
              activo && styles.chipActivo,
              pressed && styles.presionado,
            ]}
          >
            <AppText
              style={{
                fontFamily: fonts.semibold,
                fontSize: 12.5,
                color: activo ? colors.accentText : colors.textMuted,
              }}
            >
              {opcion.etiqueta}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  lista: {
    gap: 8,
    paddingRight: 4,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActivo: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  presionado: {
    opacity: 0.8,
  },
});
