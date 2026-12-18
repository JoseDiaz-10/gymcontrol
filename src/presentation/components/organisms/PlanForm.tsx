import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';

import type { DatosPlan, Moneda } from '@/domain/entities/Plan';
import { normalizarDatosPlan, validarDatosPlan } from '@/domain/services/validaciones';
import { ErrorValidacion, type ErroresPorCampo } from '@/domain/utils/errores';
import { AppText } from '@/presentation/components/atoms/AppText';
import { Button } from '@/presentation/components/atoms/Button';
import { Input } from '@/presentation/components/atoms/Input';
import { Banner } from '@/presentation/components/molecules/Banner';
import { colors, coloresPlanes, fonts, radii } from '@/presentation/theme/tokens';
import { mensajeDeError } from '@/presentation/utils/errores';
import { duracionLegible } from '@/presentation/utils/formatters';

export interface PlanFormProps {
  valorInicial?: DatosPlan;
  esEdicion?: boolean;
  textoBoton?: string;
  onGuardar: (datos: DatosPlan) => Promise<void>;
}

const DURACIONES_RAPIDAS = [1, 7, 15, 30, 90, 180, 365];

const OPCIONES_MONEDA: { valor: Moneda; nombre: string; codigo: string; simbolo: string }[] = [
  { valor: 'USD', nombre: 'Dólares', codigo: 'USD', simbolo: '$' },
  { valor: 'VES', nombre: 'Bolívares', codigo: 'VES', simbolo: 'Bs.' },
];

export function PlanForm({
  valorInicial,
  esEdicion = false,
  textoBoton = 'Guardar plan',
  onGuardar,
}: PlanFormProps) {
  const [nombre, setNombre] = useState(valorInicial?.nombre ?? '');
  const [descripcion, setDescripcion] = useState(valorInicial?.descripcion ?? '');
  const [precio, setPrecio] = useState(valorInicial ? String(valorInicial.precio) : '');
  const [duracion, setDuracion] = useState(valorInicial ? String(valorInicial.duracionDias) : '30');
  const [moneda, setMoneda] = useState<Moneda>(valorInicial?.moneda ?? 'USD');
  const [color, setColor] = useState(valorInicial?.color ?? coloresPlanes[0]);
  const [activo, setActivo] = useState(valorInicial?.activo ?? true);
  const [errores, setErrores] = useState<ErroresPorCampo>({});
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  const limpiarError = (campo: string) => {
    setErrores((previos) => {
      if (!previos[campo]) return previos;
      const copia = { ...previos };
      delete copia[campo];
      return copia;
    });
  };

  const guardar = async () => {
    setErrorGeneral(null);

    const precioNumero = Number(precio.replace(',', '.'));
    const duracionNumero = Number(duracion);
    const erroresPrevios: ErroresPorCampo = {};

    if (!precio.trim() || !Number.isFinite(precioNumero) || precioNumero < 0) {
      erroresPrevios.precio = 'Ingresa un precio válido.';
    }
    if (!duracion.trim() || !Number.isFinite(duracionNumero) || duracionNumero <= 0) {
      erroresPrevios.duracionDias = 'Ingresa la duración en días.';
    }
    if (Object.keys(erroresPrevios).length > 0) {
      setErrores(erroresPrevios);
      return;
    }

    const datos = normalizarDatosPlan({
      nombre,
      descripcion: descripcion.trim() || null,
      precio: precioNumero,
      moneda,
      duracionDias: Math.trunc(duracionNumero),
      color,
      activo,
    });

    const erroresLocales = validarDatosPlan(datos);
    if (Object.keys(erroresLocales).length > 0) {
      setErrores(erroresLocales);
      return;
    }

    setErrores({});
    setGuardando(true);
    try {
      await onGuardar(datos);
    } catch (error) {
      if (error instanceof ErrorValidacion) setErrores(error.errores);
      else setErrorGeneral(mensajeDeError(error));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <View style={styles.formulario}>
      {errorGeneral ? (
        <Banner mensaje={errorGeneral} tono="danger" onCerrar={() => setErrorGeneral(null)} />
      ) : null}

      <Input
        etiqueta="Nombre del plan"
        value={nombre}
        onChangeText={(texto) => {
          setNombre(texto);
          limpiarError('nombre');
        }}
        placeholder="Ej. Mensual"
        icono="pricetags-outline"
        error={errores.nombre}
        autoCapitalize="words"
      />
      <Input
        etiqueta="Descripción (opcional)"
        value={descripcion}
        onChangeText={(texto) => {
          setDescripcion(texto);
          limpiarError('descripcion');
        }}
        placeholder="Qué incluye este plan"
        multiline
        numberOfLines={3}
        error={errores.descripcion}
      />
      <Input
        etiqueta="Precio"
        value={precio}
        onChangeText={(texto) => {
          setPrecio(texto);
          limpiarError('precio');
        }}
        placeholder="450"
        icono="cash-outline"
        keyboardType="decimal-pad"
        error={errores.precio}
      />

      <View style={styles.bloque}>
        <AppText variant="caption" color="textMuted" style={styles.etiquetaColor}>
          Moneda
        </AppText>
        <View style={styles.monedas} accessibilityRole="radiogroup">
          {OPCIONES_MONEDA.map((opcion) => {
            const seleccionada = moneda === opcion.valor;
            return (
              <Pressable
                key={opcion.valor}
                onPress={() => setMoneda(opcion.valor)}
                accessibilityRole="radio"
                accessibilityLabel={`Moneda ${opcion.nombre}`}
                accessibilityState={{ selected: seleccionada }}
                style={[styles.monedaOpcion, seleccionada && styles.monedaOpcionActiva]}
              >
                <AppText
                  variant="heading"
                  color={seleccionada ? 'accentText' : 'textMuted'}
                  style={styles.monedaSimbolo}
                >
                  {opcion.simbolo}
                </AppText>
                <View style={styles.monedaTextos}>
                  <AppText
                    variant="bodyStrong"
                    color={seleccionada ? 'accentText' : 'text'}
                    numberOfLines={1}
                  >
                    {opcion.nombre}
                  </AppText>
                  <AppText variant="small" color={seleccionada ? 'accentText' : 'textSubtle'}>
                    {opcion.codigo}
                  </AppText>
                </View>
              </Pressable>
            );
          })}
        </View>
        {errores.moneda ? (
          <AppText variant="small" color="danger">
            {errores.moneda}
          </AppText>
        ) : null}
      </View>

      <View style={styles.bloque}>
        <Input
          etiqueta="Duración (días)"
          value={duracion}
          onChangeText={(texto) => {
            setDuracion(texto.replace(/\D/g, '').slice(0, 4));
            limpiarError('duracionDias');
          }}
          placeholder="30"
          icono="time-outline"
          keyboardType="number-pad"
          error={errores.duracionDias}
        />
        <View style={styles.chips}>
          {DURACIONES_RAPIDAS.map((dias) => {
            const activo = Number(duracion) === dias;
            return (
              <Pressable
                key={dias}
                onPress={() => {
                  setDuracion(String(dias));
                  limpiarError('duracionDias');
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: activo }}
                style={[styles.chip, activo && styles.chipActivo]}
              >
                <AppText
                  style={{
                    fontFamily: fonts.semibold,
                    fontSize: 12,
                    color: activo ? colors.accentText : colors.textMuted,
                  }}
                >
                  {duracionLegible(dias)}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.bloque}>
        <AppText variant="caption" color="textMuted" style={styles.etiquetaColor}>
          Color del plan
        </AppText>
        <View style={styles.colores}>
          {coloresPlanes.map((tono) => {
            const seleccionado = color.toUpperCase() === tono.toUpperCase();
            return (
              <Pressable
                key={tono}
                onPress={() => setColor(tono)}
                accessibilityRole="button"
                accessibilityLabel={`Color ${tono}`}
                accessibilityState={{ selected: seleccionado }}
                style={[
                  styles.muestra,
                  { backgroundColor: tono },
                  seleccionado && styles.muestraSeleccionada,
                ]}
              >
                {seleccionado ? (
                  <Ionicons name="checkmark" size={18} color={colors.accentText} />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      {esEdicion ? (
        <View style={styles.switchFila}>
          <View style={styles.switchTexto}>
            <AppText variant="bodyStrong">Disponible para nuevos clientes</AppText>
            <AppText variant="small" color="textMuted">
              Los planes inactivos no aparecen al asignar membresías.
            </AppText>
          </View>
          <Switch
            value={activo}
            onValueChange={setActivo}
            trackColor={{ false: colors.surfaceHigh, true: colors.accent }}
            thumbColor={colors.bgElevated}
            ios_backgroundColor={colors.surfaceHigh}
          />
        </View>
      ) : null}

      <Button
        titulo={textoBoton}
        icono="checkmark"
        tamano="lg"
        anchoCompleto
        cargando={guardando}
        onPress={guardar}
        style={styles.boton}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  formulario: {
    gap: 14,
  },
  bloque: {
    gap: 8,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActivo: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  monedas: {
    flexDirection: 'row',
    gap: 10,
  },
  monedaOpcion: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  monedaOpcionActiva: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  monedaSimbolo: {
    fontSize: 20,
  },
  monedaTextos: {
    flex: 1,
    gap: 0,
  },
  etiquetaColor: {
    marginLeft: 2,
  },
  colores: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  muestra: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  muestraSeleccionada: {
    borderColor: colors.text,
  },
  switchFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  switchTexto: {
    flex: 1,
    gap: 2,
  },
  boton: {
    marginTop: 6,
  },
});
