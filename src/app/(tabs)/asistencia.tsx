import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import type { AsistenciaDetalle } from '@/domain/entities/Asistencia';
import type { ClienteResumen } from '@/domain/entities/Cliente';
import { nombreCompleto } from '@/domain/entities/Cliente';
import { filtrarClientes } from '@/domain/services/clienteFiltros';
import { hoyISO } from '@/domain/utils/fecha';
import { AppText } from '@/presentation/components/atoms/AppText';
import { Avatar } from '@/presentation/components/atoms/Avatar';
import { Badge } from '@/presentation/components/atoms/Badge';
import { Button } from '@/presentation/components/atoms/Button';
import { Card } from '@/presentation/components/atoms/Card';
import { Divider } from '@/presentation/components/atoms/Divider';
import { IconButton } from '@/presentation/components/atoms/IconButton';
import { AppHeader } from '@/presentation/components/molecules/AppHeader';
import { AsistenciaRow } from '@/presentation/components/molecules/AsistenciaRow';
import { Banner, type TonoBanner } from '@/presentation/components/molecules/Banner';
import { ConfirmDialog } from '@/presentation/components/molecules/ConfirmDialog';
import { EmptyState } from '@/presentation/components/molecules/EmptyState';
import { ErrorState } from '@/presentation/components/molecules/ErrorState';
import { LoadingState } from '@/presentation/components/molecules/LoadingState';
import { SearchBar } from '@/presentation/components/molecules/SearchBar';
import { SectionHeader } from '@/presentation/components/molecules/SectionHeader';
import { StatCard } from '@/presentation/components/molecules/StatCard';
import { Screen } from '@/presentation/components/templates/Screen';
import { useAsistenciasHoy } from '@/presentation/hooks/useAsistenciasHoy';
import { useClientes } from '@/presentation/hooks/useClientes';
import { useServicios } from '@/presentation/providers/ServiciosProvider';
import { colors } from '@/presentation/theme/tokens';
import { mensajeDeError } from '@/presentation/utils/errores';
import {
  capitalizar,
  formatearFechaCorta,
  formatearFechaLarga,
  formatearHora,
} from '@/presentation/utils/formatters';

interface Aviso {
  tono: TonoBanner;
  texto: string;
}

export default function AsistenciaScreen() {
  const router = useRouter();
  const {
    registrarAsistencia,
    registrarSalida,
    deshacerAsistencia: casoDeshacerAsistencia,
  } = useServicios();
  const [texto, setTexto] = useState('');
  const [procesandoId, setProcesandoId] = useState<number | null>(null);
  const [porDeshacer, setPorDeshacer] = useState<ClienteResumen | null>(null);
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const hoy = hoyISO();

  const {
    datos: clientes,
    cargando: cargandoClientes,
    error: errorClientes,
    recargar: recargarClientes,
  } = useClientes('', 'todos');
  const {
    datos: asistencias,
    cargando: cargandoAsistencias,
    error: errorAsistencias,
    recargar: recargarAsistencias,
  } = useAsistenciasHoy();

  const recargarTodo = () => {
    recargarClientes();
    recargarAsistencias();
  };

  const visitasPorCliente = useMemo(() => {
    const mapa = new Map<number, AsistenciaDetalle>();
    for (const asistencia of asistencias) {
      if (!mapa.has(asistencia.clienteId)) {
        mapa.set(asistencia.clienteId, asistencia);
      }
    }
    return mapa;
  }, [asistencias]);

  const presentes = useMemo(
    () => asistencias.filter((asistencia) => asistencia.fechaHoraSalida === null),
    [asistencias],
  );

  const hayBusqueda = texto.trim().length > 0;
  const socios = useMemo(() => {
    if (hayBusqueda) return filtrarClientes(clientes, { texto }, hoy);
    return clientes.filter((cliente) => cliente.membresiaVigente !== null);
  }, [clientes, texto, hoy, hayBusqueda]);

  const cargandoInicial =
    (cargandoClientes && clientes.length === 0) ||
    (cargandoAsistencias && asistencias.length === 0);
  const errorCarga = errorClientes ?? errorAsistencias;

  const registrarEntrada = async (cliente: ClienteResumen) => {
    setProcesandoId(cliente.id);
    try {
      const resultado = await registrarAsistencia.ejecutar(cliente.id);
      switch (resultado.estado) {
        case 'registrada':
          setAviso({
            tono: 'success',
            texto: `Entrada registrada: ${nombreCompleto(cliente)} · ${formatearHora(resultado.asistencia.fechaHoraEntrada)}`,
          });
          break;
        case 'ya_en_gimnasio':
          setAviso({
            tono: 'info',
            texto: `${nombreCompleto(cliente)} ya está registrado dentro del gimnasio.`,
          });
          break;
        case 'ya_asistio': {
          const salida = resultado.asistencia.fechaHoraSalida;
          setAviso({
            tono: 'info',
            texto: `${nombreCompleto(cliente)} ya registró su visita hoy${salida ? ` (salió a las ${formatearHora(salida)})` : ''}.`,
          });
          break;
        }
        case 'sin_membresia':
          setAviso({
            tono: 'warning',
            texto: `${nombreCompleto(cliente)} no tiene una membresía vigente. Renueva su plan para permitir el acceso.`,
          });
          break;
        case 'cliente_no_encontrado':
          setAviso({ tono: 'danger', texto: 'El cliente ya no existe.' });
          break;
      }
      recargarTodo();
    } catch (error) {
      setAviso({ tono: 'danger', texto: mensajeDeError(error) });
    } finally {
      setProcesandoId(null);
    }
  };

  const registrarSalidaCliente = async (cliente: ClienteResumen) => {
    setProcesandoId(cliente.id);
    try {
      const resultado = await registrarSalida.ejecutar(cliente.id);
      if (resultado.estado === 'salida_registrada') {
        setAviso({
          tono: 'success',
          texto: `Salida registrada: ${nombreCompleto(cliente)} · ${formatearHora(resultado.fechaHoraSalida)}`,
        });
      } else {
        setAviso({
          tono: 'info',
          texto: `${nombreCompleto(cliente)} no tenía una entrada abierta hoy.`,
        });
      }
      recargarTodo();
    } catch (error) {
      setAviso({ tono: 'danger', texto: mensajeDeError(error) });
    } finally {
      setProcesandoId(null);
    }
  };

  const confirmarDeshacer = async () => {
    if (!porDeshacer) return;
    const cliente = porDeshacer;
    setProcesandoId(cliente.id);
    try {
      const resultado = await casoDeshacerAsistencia.ejecutar(cliente.id);
      setAviso({
        tono: resultado.estado === 'deshecha' ? 'success' : 'info',
        texto:
          resultado.estado === 'deshecha'
            ? `Asistencia de ${nombreCompleto(cliente)} deshecha. Ya puedes registrarlo de nuevo.`
            : `${nombreCompleto(cliente)} no tenía asistencia hoy.`,
      });
      setPorDeshacer(null);
      recargarTodo();
    } catch (error) {
      setAviso({ tono: 'danger', texto: mensajeDeError(error) });
      setPorDeshacer(null);
    } finally {
      setProcesandoId(null);
    }
  };

  const renderSocio = ({ item }: { item: ClienteResumen }) => {
    const visita = visitasPorCliente.get(item.id) ?? null;
    const salida = visita?.fechaHoraSalida ?? null;
    const enGimnasio = visita !== null && salida === null;
    const vigente = item.membresiaVigente;
    const procesando = procesandoId === item.id;
    const otroEnProceso = procesandoId !== null && !procesando;

    return (
      <Card padding={12}>
        <View style={styles.socioFila}>
          <Avatar nombre={item.nombre} apellidos={item.apellidos} tamano={40} />
          <View style={styles.socioInfo}>
            <AppText variant="bodyStrong" numberOfLines={1}>
              {nombreCompleto(item)}
            </AppText>
            {visita && salida === null ? (
              <AppText variant="small" color="accent" numberOfLines={1}>
                Dentro desde {formatearHora(visita.fechaHoraEntrada)}
              </AppText>
            ) : visita && salida !== null ? (
              <AppText variant="small" color="textMuted" numberOfLines={1}>
                Visitó hoy · salida {formatearHora(salida)}
              </AppText>
            ) : vigente ? (
              <AppText variant="small" color="textMuted" numberOfLines={1}>
                {vigente.planNombre} · vence {formatearFechaCorta(vigente.fechaFin)}
              </AppText>
            ) : (
              <AppText variant="small" color="danger" numberOfLines={1}>
                Sin membresía vigente
              </AppText>
            )}
          </View>

          <View style={styles.accionesFila}>
            {enGimnasio ? (
              <>
                <Button
                  titulo="Salir"
                  variante="secondary"
                  tamano="sm"
                  icono="log-out-outline"
                  onPress={() => registrarSalidaCliente(item)}
                  cargando={procesando}
                  deshabilitado={otroEnProceso}
                />
                <IconButton
                  icono="arrow-undo-outline"
                  etiquetaAccesible={`Deshacer asistencia de ${nombreCompleto(item)}`}
                  onPress={() => setPorDeshacer(item)}
                  tamano={34}
                  tamanoIcono={16}
                  deshabilitado={procesandoId !== null}
                />
              </>
            ) : visita ? (
              <>
                <Badge etiqueta="Visitó hoy" tono="neutral" icono="checkmark" />
                <IconButton
                  icono="arrow-undo-outline"
                  etiquetaAccesible={`Deshacer asistencia de ${nombreCompleto(item)}`}
                  onPress={() => setPorDeshacer(item)}
                  tamano={34}
                  tamanoIcono={16}
                  deshabilitado={procesandoId !== null}
                />
              </>
            ) : vigente ? (
              <Button
                titulo="Entrar"
                tamano="sm"
                icono="log-in-outline"
                onPress={() => registrarEntrada(item)}
                cargando={procesando}
                deshabilitado={otroEnProceso}
              />
            ) : (
              <Button
                titulo="Renovar"
                variante="secondary"
                tamano="sm"
                onPress={() =>
                  router.push({ pathname: '/cliente/membresia/[id]', params: { id: String(item.id) } })
                }
              />
            )}
          </View>
        </View>
      </Card>
    );
  };

  return (
    <Screen scroll={false} conPadding={false} edges={['top']}>
      <FlatList
        data={socios}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderSocio}
        contentContainerStyle={styles.lista}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ItemSeparatorComponent={() => <View style={styles.separador} />}
        ListHeaderComponent={
          <View style={styles.encabezado}>
            <AppHeader
              titulo="Asistencia"
              eyebrow="Control de acceso"
              subtitulo={capitalizar(formatearFechaLarga(hoy))}
            />

            <View style={styles.statsFila}>
              <StatCard
                style={styles.stat}
                etiqueta="Asistencias hoy"
                valor={String(asistencias.length)}
                icono="today-outline"
                pista={presentes.length > 0 ? `${presentes.length} dentro ahora` : 'Sin nadie dentro'}
              />
              <StatCard
                style={styles.stat}
                etiqueta="En el gimnasio"
                valor={String(presentes.length)}
                icono="barbell-outline"
                color={colors.accent}
                pista="Entradas sin salida"
              />
            </View>

            <SearchBar
              valor={texto}
              onChangeText={setTexto}
              placeholder="Buscar cliente por nombre o teléfono"
            />

            {aviso ? (
              <Banner mensaje={aviso.texto} tono={aviso.tono} onCerrar={() => setAviso(null)} />
            ) : null}

            <SectionHeader
              titulo={hayBusqueda ? 'Resultados' : 'Clientes con membresía vigente'}
            />
          </View>
        }
        ListEmptyComponent={
          cargandoInicial ? (
            <LoadingState />
          ) : errorCarga && clientes.length === 0 && asistencias.length === 0 ? (
            <ErrorState mensaje={errorCarga} onReintentar={recargarTodo} />
          ) : (
            <EmptyState
              icono={hayBusqueda ? 'search' : 'people-outline'}
              titulo={hayBusqueda ? 'Sin coincidencias' : 'No hay clientes activos'}
              mensaje={
                hayBusqueda
                  ? 'Prueba con otro nombre o teléfono. También puedes buscar clientes sin plan para renovarlos.'
                  : 'Cuando un cliente tenga una membresía vigente aparecerá aquí para registrar su entrada.'
              }
            />
          )
        }
        ListFooterComponent={
          <View style={styles.pie}>
            <SectionHeader titulo="Movimientos de hoy" />
            {asistencias.length === 0 ? (
              <Card padding={14}>
                <AppText variant="small" color="textMuted">
                  Aún no hay registros de asistencia hoy.
                </AppText>
              </Card>
            ) : (
              <Card padding={14}>
                {asistencias.map((asistencia, indice) => (
                  <View key={asistencia.id}>
                    {indice > 0 ? <Divider /> : null}
                    <AsistenciaRow
                      asistencia={asistencia}
                      onPress={() =>
                        router.push({
                          pathname: '/cliente/[id]',
                          params: { id: String(asistencia.clienteId) },
                        })
                      }
                    />
                  </View>
                ))}
              </Card>
            )}
          </View>
        }
      />

      <ConfirmDialog
        visible={porDeshacer !== null}
        titulo="¿Deshacer asistencia?"
        mensaje={
          porDeshacer
            ? `Se eliminará el registro de asistencia de hoy de ${nombreCompleto(porDeshacer)}. Después podrás marcarlo de nuevo si lo necesitas.`
            : ''
        }
        textoConfirmar="Deshacer"
        peligro
        cargando={porDeshacer !== null && procesandoId === porDeshacer.id}
        onConfirmar={confirmarDeshacer}
        onCancelar={() => setPorDeshacer(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  lista: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 40,
  },
  encabezado: {
    gap: 14,
    marginBottom: 14,
  },
  statsFila: {
    flexDirection: 'row',
    gap: 10,
  },
  stat: {
    flex: 1,
  },
  separador: {
    height: 10,
  },
  socioFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  socioInfo: {
    flex: 1,
    gap: 1,
  },
  accionesFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  pie: {
    gap: 10,
    marginTop: 20,
  },
});
