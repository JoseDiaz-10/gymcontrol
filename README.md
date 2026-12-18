# GymControl

Aplicación móvil para el **control de clientes de un gimnasio**: directorio de clientes, planes, membresías, control de asistencia (entradas y salidas) y un panel con indicadores del negocio. Todo funciona de forma local con **Expo SQLite**, sin necesidad de servidor.

Proyecto base para prácticas profesionales, construido con **React Native + Expo (SDK 58) + TypeScript**.

## Funcionalidades

- **Panel de inicio**: asistencias de hoy (con comparativa vs. ayer y gráfico de los últimos 7 días), clientes vigentes, próximos vencimientos, clientes sin plan, ingresos del mes, quién está entrenando ahora y accesos rápidos.
- **Clientes**: directorio con búsqueda (sin distinguir acentos ni mayúsculas) y filtros (todos, vigentes, por vencer, sin plan). Alta y edición con **nombre, apellido y teléfono (opcional)**; el detalle muestra además correo, fecha de nacimiento, contacto de emergencia y notas si el cliente los tiene. Eliminación con confirmación.
- **Perfil del cliente**: membresía actual con barra de progreso, renovaciones programadas, historial de membresías, últimas asistencias e información personal.
- **Planes**: catálogo con precio, **moneda (Dólares o Bolívares)**, duración, color y número de clientes activos. Crear, editar, activar/desactivar o eliminar planes (si tiene membresías asociadas se desactiva en lugar de borrarse para conservar el historial). Al crear o editar un plan hay opciones rápidas de duración: **1 día, Semanal (7 días), Quincenal (15 días)**, 1 mes, 3 meses, 6 meses y 1 año. Los precios en dólares se muestran como `$450` y en bolívares como `Bs. 450`; la tarjeta de ingresos del mes en el panel muestra siempre ambos totales por separado (`$3,750 USD` y `Bs. 0 VES`), sin mezclar monedas.
- **Membresías**:
  - **Nueva**: el cliente no tiene membresía vigente; empieza hoy.
  - **Renovación**: mismo plan vigente; la nueva membresía se agenda justo después del fin más lejano, sin perder días.
  - **Cambio de plan**: reemplaza las membresías activas y empieza hoy.
  - **Cancelación** de todas las membresías activas del cliente.
- **Asistencia**: registro de entrada y salida del día. Solo permite la entrada con una membresía vigente y una visita por cliente al día: al registrar la salida, el cliente queda como «Visitó hoy» y no vuelve a sumar en el contador hasta el día siguiente. Si se marcó por error, el botón de deshacer (icono de flecha curva, con confirmación) elimina la asistencia de hoy —esté abierta o cerrada— y deja al cliente disponible para registrarlo de nuevo.
- **Datos de ejemplo**: en el primer arranque se crean 7 planes (1 Día, Semanal, Quincenal, Mensual, Trimestral, Semestral y Anual) y 9 clientes con membresías y asistencias para que la app se vea con datos reales.

## Diseño de la interfaz

La app usa un tema oscuro con acento verde volt (`#D4FF3F`), tipografía **Bebas Neue** para títulos y números, y **Manrope** para el texto. Los componentes siguen Atomic Design (`atoms`, `molecules`, `organisms`, `templates`) y todos los estilos parten de los tokens de `src/presentation/theme/tokens.ts`.

## Requisitos

- Node.js 22 LTS, 24 LTS o 26+ (Expo SDK 58 no soporta Node 25).
- Un teléfono con **Expo Go** o un emulador de Android / simulador de iOS.
- En Windows, iOS solo se puede probar desde un iPhone físico con Expo Go (o con EAS Build).

## Puesta en marcha

```bash
npm install
npx expo start
```

Escanea el código QR con Expo Go o pulsa `a` para abrir Android. `expo-sqlite`, `expo-font` y `@expo/vector-icons` están incluidos en Expo Go, así que no hace falta un development build.

También puedes abrirla en el navegador:

```bash
npm run web
```

La app funciona igual en web: `expo-sqlite` usa su build de WebAssembly, que requiere que Metro reconozca los archivos `.wasm` y que el servidor envíe los headers `Cross-Origin-Embedder-Policy: credentialless` y `Cross-Origin-Opener-Policy: same-origin` (para `SharedArrayBuffer`). Eso ya está configurado en `metro.config.js` y en el plugin de `expo-router` en `app.json`, con `web.output` en `single` (SPA). Si despliegas la versión web en un hosting propio, configura esos dos headers en el servidor.

### Comandos

| Comando | Descripción |
| --- | --- |
| `npm start` | Inicia el servidor de desarrollo de Expo. |
| `npm run android` | Abre la app en un emulador o dispositivo Android. |
| `npm run ios` | Abre la app en el simulador de iOS (macOS) o Expo Go. |
| `npm run web` | Abre la app en el navegador (SQLite vía WebAssembly). |
| `npm test` | Ejecuta las pruebas unitarias con Jest. |
| `npm run test:watch` | Ejecuta las pruebas en modo watch. |
| `npm run lint` | Analiza el código con ESLint. |
| `npm run typecheck` | Comprueba los tipos con TypeScript. |
| `node scripts/generar-iconos.js` | Regenera iconos y splash a partir del diseño de la mancuerna. |

## Arquitectura

El proyecto sigue **Clean Architecture** combinada con **Atomic Design** en la interfaz y principios **SOLID** (cada caso de uso recibe sus dependencias por constructor a través de interfaces del dominio).

```
src/
├── domain/                  # Reglas de negocio puras (sin dependencias de Expo/React)
│   ├── entities/            # Cliente, Plan, Membresia, Asistencia
│   ├── repositories/        # Puertos (interfaces) de persistencia
│   ├── services/            # Política de membresías, filtros y validaciones
│   └── utils/               # Fechas y errores de dominio
├── application/             # Casos de uso (un archivo por caso de uso)
│   ├── clientes/            # Crear, actualizar, listar, obtener, eliminar
│   ├── planes/              # Crear, actualizar, listar, obtener, eliminar
│   ├── membresias/          # Asignar/renovar/cambiar y cancelar
│   ├── asistencias/         # Registrar entrada/salida y listar las de hoy
│   └── dashboard/           # Obtener resumen del panel
├── infrastructure/
│   └── database/            # expo-sqlite: esquema, migraciones, seed y repositorios SQLite
├── di/
│   └── contenedor.ts        # Composition root: crea repositorios y casos de uso
├── presentation/
│   ├── components/
│   │   ├── atoms/           # AppText, Button, Input, Badge, Card, Avatar...
│   │   ├── molecules/       # ClienteCard, PlanCard, StatCard, ConfirmDialog...
│   │   ├── organisms/       # ClienteForm, PlanForm, MembresiaSelector
│   │   └── templates/       # Screen
│   ├── hooks/               # useClientes, usePlanes, useDashboard...
│   ├── providers/           # ServiciosProvider (inyecta los casos de uso)
│   ├── theme/               # Tokens de color, tipografía, espaciado y radios
│   └── utils/               # Formateadores y helpers de estado/UI
├── app/                     # Rutas de Expo Router
│   ├── _layout.tsx          # SQLiteProvider + fuentes + Stack raíz
│   ├── (tabs)/              # Inicio, Clientes, Asistencia y Planes
│   ├── cliente/             # nuevo, [id], editar/[id], membresia/[id]
│   └── plan/                # nuevo, editar/[id]
├── testing/                 # Fakes en memoria y adaptador SQLite para pruebas
└── __tests__/               # Pruebas unitarias y de integración
```

### Flujo de dependencias

`app (pantallas) → hooks → ServiciosProvider → casos de uso → interfaces del dominio ← repositorios SQLite`.

Los casos de uso no conocen SQLite ni React: reciben las interfaces `ClienteRepository`, `PlanRepository`, `MembresiaRepository` y `AsistenciaRepository`. En producción el contenedor inyecta los repositorios SQLite; en las pruebas se usan repositorios en memoria (`src/testing/almacenEnMemoria.ts`).

### Base de datos

Archivo local `gymcontrol.db` gestionado con `expo-sqlite` (`SQLiteProvider` + `useSQLiteContext`).

| Tabla | Columnas principales |
| --- | --- |
| `planes` | nombre, descripción, precio, moneda (USD/VES), duración en días, color, activo, creado_en |
| `clientes` | nombre, apellidos, teléfono (opcional), email, fecha de nacimiento, contacto de emergencia, notas, creado_en |
| `membresias` | cliente_id, plan_id, fecha_inicio, fecha_fin, precio_pagado, estado (`activa`, `vencida`, `cancelada`, `reemplazada`), creado_en |
| `asistencias` | cliente_id, fecha_hora_entrada, fecha_hora_salida, fecha, creado_en |

- Las fechas de calendario se guardan como `YYYY-MM-DD` y las marcas de tiempo como `YYYY-MM-DDTHH:mm:ss` en hora local.
- `PRAGMA foreign_keys = ON` con `ON DELETE CASCADE` en membresías y asistencias al eliminar un cliente.
- Una asistencia (visita) por cliente y día: `RegistrarAsistencia` consulta `obtenerDelDia` antes de crear una fila; si la visita ya está cerrada devuelve `ya_asistio`. Así el contador de asistencias del día cuenta personas, no check-ins repetidos.
- Las migraciones usan `PRAGMA user_version` (`src/infrastructure/database/migraciones.ts`). La versión 2 hace opcional `clientes.telefono` reconstruyendo la tabla con `PRAGMA foreign_keys = OFF` para conservar los datos y los ids; la versión 3 agrega los planes 1 Día, Semanal y Quincenal si aún no existen en el catálogo; la versión 4 agrega `planes.moneda` (los planes existentes quedan en dólares y puedes cambiarlos al editar cada plan).
- Al iniciar se marcan como `vencida` las membresías activas cuya fecha fin ya pasó.

### Datos de ejemplo

El seed se controla en `src/infrastructure/database/seed.ts`:

```ts
export const SEMBRAR_DATOS_DEMO = true; // false para iniciar sin clientes de ejemplo
```

Los planes base se crean siempre que la tabla esté vacía. Los clientes, membresías y asistencias de ejemplo solo se insertan si no existe ningún cliente y `SEMBRAR_DATOS_DEMO` es `true`. Para ver los cambios en desarrollo, borra la base desde la app o desinstala Expo Go / limpia los datos de la app.

## Brand book y auditoría de diseño

- **Brand book**: [`docs/brand/BRAND.md`](docs/brand/BRAND.md) — identidad, personalidad, tono de voz, logo/iconografía, paleta con contraste WCAG, tipografía, espaciado, componentes, movimiento, accesibilidad y do/don't.
- **Skill de auditoría**: `.devin/skills/auditoria-diseno/` — se invoca con `/auditoria-diseno [pantalla|todo] [--rapido]`. Sigue la rúbrica de `references/checklist.md`, el benchmark de `references/market-references.md` y la plantilla `references/report-template.md`; genera un informe en `docs/audits/` **sin modificar el código**.
- **Diagnóstico automático**: `npm run audit:design` (`scripts/auditar-diseno.js`) — contraste WCAG de los tokens, colores y `fontSize` hardcodeados, iconos de Ionicons, textos en inglés y etiquetas de accesibilidad básicas. Admite `--json`.
- **Informes**: `docs/audits/` (el primero es `2026-12-17-auditoria-inicial.md`).

## Pruebas

Las pruebas cubren la lógica de negocio sin tocar SQLite ni React:

- `fecha.test.ts`: utilidades de fechas.
- `membresiaPolicy.test.ts`: nueva membresía, renovación y cambio de plan.
- `membresias.test.ts`: asignación, renovación, cambio, cancelación y planes inactivos.
- `asistencias.test.ts`: registro de entrada/salida, bloqueo sin membresía, doble entrada, visita única diaria y deshacer asistencia.
- `clientes.test.ts`: validaciones, normalización, teléfonos duplicados, filtros y planes.
- `dashboard.test.ts`: métricas del panel.
- `sqlite.integracion.test.ts`: ejecuta el esquema real, el seed y los repositorios SQLite sobre una base en memoria con `node:sqlite` (adaptador en `src/testing/sqliteEnMemoria.ts`).

Los casos de uso se prueban con repositorios en memoria (`src/testing/almacenEnMemoria.ts`), por lo que las pruebas de lógica no dependen de SQLite ni de React. La prueba de integración valida las consultas SQL reales.

```bash
npm test
```

## Notas y siguientes pasos

- La app funciona en **Android, iOS y web**. En web la base SQLite vive en el almacenamiento del navegador (OPFS), separada de la de cada dispositivo móvil.
- No hay autenticación ni sincronización en la nube: es un sistema local de un solo dispositivo.
- `metro.config.js` es necesario para web: añade `.wasm` a los assets y los headers COEP/COOP. No lo elimines ni cambies `web.output` a `server` (el SSR no es compatible con SQLite en el navegador).
- Posibles extensiones para las prácticas: registro de pagos por membresía, recordatorios de vencimiento, exportación de datos, tema claro y pruebas de componentes con `@testing-library/react-native`.
- Iconos generados con `scripts/generar-iconos.js` (mancuerna volt sobre fondo oscuro).
