import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { mensajeDeError } from '@/presentation/utils/errores';

export interface ResultadoConsulta<T> {
  datos: T;
  cargando: boolean;
  error: string | null;
  recargar: () => void;
}

/**
 * Ejecuta una consulta asíncrona cada vez que la pantalla gana foco y expone
 * el estado de carga/error. `consulta` debe estar memorizada con useCallback.
 */
export function useConsulta<T>(
  consulta: (intento: number) => Promise<T>,
  valorInicial: T,
): ResultadoConsulta<T> {
  const [datos, setDatos] = useState<T>(valorInicial);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  const recargar = useCallback(() => setIntento((actual) => actual + 1), []);

  useFocusEffect(
    useCallback(() => {
      let activo = true;
      setCargando(true);
      consulta(intento)
        .then((resultado) => {
          if (!activo) return;
          setDatos(resultado);
          setError(null);
        })
        .catch((fallo: unknown) => {
          if (!activo) return;
          setError(mensajeDeError(fallo));
        })
        .finally(() => {
          if (activo) setCargando(false);
        });

      return () => {
        activo = false;
      };
    }, [consulta, intento]),
  );

  return { datos, cargando, error, recargar };
}
