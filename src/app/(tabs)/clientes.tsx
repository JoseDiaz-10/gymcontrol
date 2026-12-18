import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import type { FiltroEstadoCliente } from '@/domain/services/clienteFiltros';
import { hoyISO } from '@/domain/utils/fecha';
import { AppHeader } from '@/presentation/components/molecules/AppHeader';
import { ClienteCard } from '@/presentation/components/molecules/ClienteCard';
import { EmptyState } from '@/presentation/components/molecules/EmptyState';
import { ErrorState } from '@/presentation/components/molecules/ErrorState';
import { FilterChips, type OpcionChip } from '@/presentation/components/molecules/FilterChips';
import { LoadingState } from '@/presentation/components/molecules/LoadingState';
import { SearchBar } from '@/presentation/components/molecules/SearchBar';
import { Screen } from '@/presentation/components/templates/Screen';
import { useClientes } from '@/presentation/hooks/useClientes';
import { colors } from '@/presentation/theme/tokens';

const OPCIONES_FILTRO: OpcionChip<FiltroEstadoCliente>[] = [
  { valor: 'todos', etiqueta: 'Todos' },
  { valor: 'vigentes', etiqueta: 'Vigentes' },
  { valor: 'por_vencer', etiqueta: 'Por vencer' },
  { valor: 'sin_plan', etiqueta: 'Sin plan' },
];

export default function ClientesScreen() {
  const router = useRouter();
  const [texto, setTexto] = useState('');
  const [estado, setEstado] = useState<FiltroEstadoCliente>('todos');
  const { datos: clientes, cargando, error, recargar } = useClientes(texto, estado);
  const hoy = hoyISO();

  const hayFiltro = texto.trim().length > 0 || estado !== 'todos';
  const subtitulo = hayFiltro
    ? `${clientes.length} ${clientes.length === 1 ? 'resultado' : 'resultados'}`
    : `${clientes.length} ${clientes.length === 1 ? 'cliente registrado' : 'clientes registrados'}`;

  const abrirNuevo = () => router.push('/cliente/nuevo');

  return (
    <Screen scroll={false} conPadding={false} edges={['top']}>
      <FlatList
        data={clientes}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.lista}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ItemSeparatorComponent={() => <View style={styles.separador} />}
        ListHeaderComponent={
          <View style={styles.encabezado}>
            <AppHeader titulo="Clientes" eyebrow="Directorio" subtitulo={subtitulo} />
            <SearchBar
              valor={texto}
              onChangeText={setTexto}
              placeholder="Buscar por nombre o teléfono"
            />
            <FilterChips opciones={OPCIONES_FILTRO} valor={estado} onChange={setEstado} />
          </View>
        }
        renderItem={({ item }) => (
          <ClienteCard
            cliente={item}
            hoy={hoy}
            onPress={() =>
              router.push({ pathname: '/cliente/[id]', params: { id: String(item.id) } })
            }
          />
        )}
        ListEmptyComponent={
          cargando && clientes.length === 0 ? (
            <LoadingState />
          ) : error && clientes.length === 0 ? (
            <ErrorState mensaje={error} onReintentar={recargar} />
          ) : (
            <EmptyState
              icono={hayFiltro ? 'search' : 'people-outline'}
              titulo={hayFiltro ? 'Sin resultados' : 'Aún no hay clientes'}
              mensaje={
                hayFiltro
                  ? 'Prueba con otro nombre, teléfono o cambia el filtro.'
                  : 'Registra a tu primer cliente para empezar a controlar membresías y asistencias.'
              }
              accion={
                hayFiltro
                  ? undefined
                  : { etiqueta: 'Registrar cliente', icono: 'person-add-outline', onPress: abrirNuevo }
              }
            />
          )
        }
        ListFooterComponent={<View style={styles.pie} />}
      />

      <Pressable
        onPress={abrirNuevo}
        accessibilityRole="button"
        accessibilityLabel="Nuevo cliente"
        style={({ pressed }) => [styles.fab, pressed && styles.fabPresionado]}
      >
        <Ionicons name="add" size={28} color={colors.accentText} />
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  lista: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 120,
  },
  encabezado: {
    gap: 14,
    marginBottom: 14,
  },
  separador: {
    height: 10,
  },
  pie: {
    height: 16,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 18,
    width: 56,
    height: 56,
    borderRadius: 20,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.black,
    shadowOpacity: 0.45,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  fabPresionado: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
});
