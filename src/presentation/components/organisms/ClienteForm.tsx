import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { DatosCliente } from '@/domain/entities/Cliente';
import { normalizarDatosCliente, validarDatosCliente } from '@/domain/services/validaciones';
import { ErrorValidacion, type ErroresPorCampo } from '@/domain/utils/errores';
import { Button } from '@/presentation/components/atoms/Button';
import { Input } from '@/presentation/components/atoms/Input';
import { Banner } from '@/presentation/components/molecules/Banner';
import { mensajeDeError } from '@/presentation/utils/errores';

export interface ClienteFormProps {
  valorInicial?: DatosCliente;
  textoBoton?: string;
  onGuardar: (datos: DatosCliente) => Promise<void>;
}

export function ClienteForm({
  valorInicial,
  textoBoton = 'Guardar cliente',
  onGuardar,
}: ClienteFormProps) {
  const [nombre, setNombre] = useState(valorInicial?.nombre ?? '');
  const [apellidos, setApellidos] = useState(valorInicial?.apellidos ?? '');
  const [telefono, setTelefono] = useState(valorInicial?.telefono ?? '');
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

    const datos: DatosCliente = {
      nombre,
      apellidos,
      telefono: telefono.trim() ? telefono : null,
      email: valorInicial?.email ?? null,
      fechaNacimiento: valorInicial?.fechaNacimiento ?? null,
      contactoEmergencia: valorInicial?.contactoEmergencia ?? null,
      notas: valorInicial?.notas ?? null,
    };

    const erroresLocales = validarDatosCliente(normalizarDatosCliente(datos));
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
        etiqueta="Nombre"
        value={nombre}
        onChangeText={(texto) => {
          setNombre(texto);
          limpiarError('nombre');
        }}
        placeholder="Ej. Ana Sofía"
        icono="person-outline"
        error={errores.nombre}
        autoCapitalize="words"
        autoComplete="name"
      />
      <Input
        etiqueta="Apellido"
        value={apellidos}
        onChangeText={(texto) => {
          setApellidos(texto);
          limpiarError('apellidos');
        }}
        placeholder="Ej. Ramírez Torres"
        icono="person-outline"
        error={errores.apellidos}
        autoCapitalize="words"
      />
      <Input
        etiqueta="Teléfono (opcional)"
        value={telefono}
        onChangeText={(texto) => {
          setTelefono(texto);
          limpiarError('telefono');
        }}
        placeholder="Ej. 477 123 4567"
        icono="call-outline"
        keyboardType="phone-pad"
        error={errores.telefono}
      />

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
  boton: {
    marginTop: 6,
  },
});
