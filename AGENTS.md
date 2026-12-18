# GymControl — guía para agentes

Aplicación móvil Expo/React Native (SDK 58, React 19, TypeScript) para controlar clientes de un gimnasio: clientes, planes, membresías y asistencias con base de datos local `expo-sqlite`. UI en español, tema oscuro con acento volt.

## Expo ha cambiado — no confíes en tu memoria

Expo publica cambios rompientes en cada SDK. Antes de escribir código que use APIs de Expo, EAS o React Native:

1. Lee la versión mayor de `expo` en `package.json` (actualmente 58).
2. Consulta la documentación versionada: `https://docs.expo.dev/versions/v<mayor>.0.0/` (o añade `.md` a la URL).
3. Para el resto, usa `https://docs.expo.dev/llms.txt` como índice. No respondas de memoria.

En SDK 58: `Stack` se importa de `expo-router`; `Tabs` de `expo-router/js-tabs` (el `Tabs` raíz está deprecado); las rutas viven en `src/app/`; las APIs de SQLite son `SQLiteProvider`, `useSQLiteContext`, `getFirstAsync`, `getAllAsync`, `runAsync`, `execAsync`, `withTransactionAsync`.

## Web y expo-sqlite

La app también corre en web (`npm run web`). `expo-sqlite` en web usa WebAssembly y `SharedArrayBuffer`, por lo que:

- `metro.config.js` añade `wasm` a `resolver.assetExts` y los headers `Cross-Origin-Embedder-Policy: credentialless` + `Cross-Origin-Opener-Policy: same-origin` en `server.enhanceMiddleware`. Sin esto, Metro falla con `Unable to resolve "./wa-sqlite/wa-sqlite.wasm"`.
- `app.json` usa `web.output: "single"` (SPA). No lo cambies a `"server"`: el SSR no es compatible con SQLite en el navegador. El plugin de `expo-router` también declara los headers COEP/COOP para hosting.
- En web la base se guarda en el almacenamiento del navegador (OPFS), no en `gymcontrol.db` del dispositivo.

## Comandos

```bash
npx expo install <paquete>   # SIEMPRE en lugar de npm install para dependencias de Expo
npm start                    # servidor de desarrollo
npm run android              # Android
npm test                     # Jest (lógica de dominio y casos de uso)
npm run lint                 # ESLint (expo lint)
npm run typecheck            # tsc --noEmit
npx expo-doctor              # diagnóstico del proyecto
```

Antes de dar una tarea por terminada: `npm run typecheck`, `npm run lint` y `npm test` deben pasar. Para cambios que toquen rutas o assets, valida el bundle con `npx expo export --platform android --output-dir dist-verificacion` y borra la carpeta al terminar.

Nota: Expo SDK 58 requiere Node 22 LTS, 24 LTS o 26+. Con Node 25 aparecen warnings de engine pero los comandos funcionan.

## Arquitectura (Clean Architecture + Atomic Design + SOLID)

```
src/
├── domain/          Entidades, puertos de repositorio, servicios y utils. SIN imports de Expo/React.
├── application/     Casos de uso: una clase por archivo con método `ejecutar`.
├── infrastructure/  Implementaciones SQLite de los puertos + esquema, migraciones y seed.
├── di/              `crearServicios(db)`: composition root que inyecta repositorios en casos de uso.
├── presentation/    Tema, componentes (atoms/molecules/organisms/templates), hooks, providers y utils.
├── app/             Rutas de Expo Router (solo pantallas y layouts).
├── testing/         Fakes en memoria para pruebas (no los importes desde la app).
└── __tests__/       Pruebas Jest de dominio y casos de uso.
```

Reglas:

- El dominio no importa de `application`, `infrastructure` ni `presentation`.
- Los casos de uso reciben interfaces del dominio por constructor; nunca instancian repositorios ni usan `expo-sqlite` directamente.
- Las pantallas no acceden a repositorios: usan hooks (`useClientes`, `usePlanes`, `useClienteDetalle`, `useDashboard`, `useAsistenciasHoy`, `usePlan`) y `useServicios()` para mutaciones.
- Las fechas se manejan con `src/domain/utils/fecha.ts` (`FechaISO` = `YYYY-MM-DD`, timestamps locales `YYYY-MM-DDTHH:mm:ss`). No uses `toISOString()` para fechas de negocio.
- La lógica de negocio (validaciones, filtros, nueva/renovación/cambio de membresía) vive en `src/domain/services/` y está cubierta por pruebas.
- Los errores de negocio usan `ErrorValidacion` (con `errores` por campo), `ErrorNoEncontrado` y `ErrorReglaNegocio`.
- El formulario de cliente (`ClienteForm`) solo pide **nombre, apellido y teléfono (opcional)**. Al editar conserva los campos que no muestra (`email`, `fechaNacimiento`, `contactoEmergencia`, `notas`) tomándolos de `valorInicial`. `Cliente.telefono` es `string | null`; si es `null` no se comprueba duplicado y la UI muestra «Sin teléfono».
- UI: usa los tokens de `src/presentation/theme/tokens.ts` (colores, tipografía Bebas Neue/Manrope, espaciado, radios). No hardcodees colores fuera de tokens. Componentes nuevos: respeta la separación átomo/molécula/organismo y props en español.

## Base de datos

- Archivo: `gymcontrol.db`, inicializado en `src/app/_layout.tsx` con `<SQLiteProvider onInit={inicializarBaseDeDatos}>`.
- Tablas: `meta`, `planes`, `clientes`, `membresias`, `asistencias` (ver `src/infrastructure/database/esquema.ts`).
- `PRAGMA foreign_keys = ON`; `ON DELETE CASCADE` en membresías/asistencias al borrar clientes; `ON DELETE RESTRICT` para planes.
- Migraciones con `PRAGMA user_version` en `migraciones.ts` (versión actual: 4). Cualquier cambio de esquema debe incrementar `VERSION_ESQUEMA` y añadir la migración correspondiente. La v2 reconstruye `clientes` con `telefono` nullable usando `PRAGMA foreign_keys = OFF` fuera de la transacción (patrón de SQLite para reconstruir tablas referenciadas). La v3 agrega los planes cortos (1 Día, Semanal, Quincenal) si faltan; en bases nuevas el seed ya inserta los 7 planes base. La v4 agrega `planes.moneda` y se asegura por introspección (`PRAGMA table_info`) antes del seed, porque las inserciones de planes la necesitan.
- Cada plan define su **moneda de cobro** (`'USD'` dólares o `'VES'` bolívares) con el selector del formulario de plan. Los precios se formatean con `formatearMoneda(monto, moneda)` (`$` / `Bs.`). Los ingresos del mes **no se mezclan entre monedas**: `MembresiaRepository.ingresosEntre` devuelve `{ usd, bs }` agrupado por la moneda del plan y la tarjeta «Ingresos del mes» del panel los muestra **siempre ambos** en dos líneas (`$3,750 USD` y `Bs. 0 VES`) usando la prop `valores` de `StatCard`.
- Duraciones rápidas del formulario de plan: 1, 7 (Semanal), 15 (Quincenal), 30, 90, 180 y 365 días; `duracionLegible` en `presentation/utils/formatters.ts` traduce esos días a etiquetas.
- Membresía **vigente hoy** = `estado = 'activa'` y `fecha_inicio <= hoy <= fecha_fin`. Al renovar el mismo plan se crea una membresía programada a continuación del fin más lejano; al cambiar de plan se marcan las activas como `reemplazada`.
- Asistencia: **una visita por cliente y día**. `RegistrarAsistencia` consulta `obtenerDelDia` antes de crear una fila; devuelve `ya_en_gimnasio` si la visita está abierta y `ya_asistio` si ya salió (sin crear otra fila). El contador de asistencias del día y el historial cuentan personas, no check-ins repetidos. La UI muestra «Visitó hoy» en lugar del botón «Entrar» cuando la visita ya está cerrada.
- Corrección de marcados: `DeshacerAsistencia` elimina la visita de hoy (`obtenerDelDia` + `eliminar`) tanto si está abierta como cerrada. En la UI es el icono de deshacer junto a «Salir»/«Visitó hoy», con diálogo de confirmación; tras deshacer, el cliente vuelve a mostrar «Entrar».
- Terminología de la UI: siempre **cliente/clientes** (nunca «socio/socios»). Los identificadores internos históricos (`PlanConSocios`, `sociosVigentes`) se mantienen por compatibilidad; cualquier texto visible nuevo debe decir «cliente».
- Seed: `SEMBRAR_DATOS_DEMO` en `seed.ts` controla los datos de ejemplo; la tabla `meta` (`seed_demo`) garantiza que se siembren una sola vez. Los planes base se crean si la tabla está vacía.

## Brand y auditoría de diseño

- **Fuente de verdad de UI**: `docs/brand/BRAND.md` + tokens de `src/presentation/theme/tokens.ts`. Cualquier cambio visual debe respetar el brand book; si cambia la marca, actualiza ambos.
- **Diagnóstico automático**: `npm run audit:design` (`scripts/auditar-diseno.js`, solo lectura; admite `--json`). Revisa contraste WCAG, hardcodes de color y `fontSize`, iconos, textos en inglés y accesibilidad básica.
- **Skill del proyecto**: `/auditoria-diseno` (`.devin/skills/auditoria-diseno/`). Lee el brand book, la rúbrica (`references/checklist.md`) y el benchmark (`references/market-references.md`), y escribe el informe en `docs/audits/`. Durante una auditoría **no se modifica código**: solo se crea el informe; las correcciones van en una tarea aparte.
- **Decisiones de producto que no son hallazgos**: el formulario de cliente es de tres campos (nombre, apellido, teléfono opcional) y la asistencia es de una visita por cliente y día (con opción de deshacer). El modo oscuro es el único tema.

## Pruebas

`jest-expo` con `moduleNameMapper` para `@/*`. Los tests de casos de uso usan `AlmacenEnMemoria` (`src/testing/almacenEnMemoria.ts`). `sqlite.integracion.test.ts` ejecuta el esquema, el seed y los repositorios SQLite reales con `node:sqlite` mediante el adaptador `src/testing/sqliteEnMemoria.ts` (su declaración de tipos está en `src/testing/node-sqlite.d.ts`; no se importa desde la app). Mantén los tests al día cuando cambies reglas en `domain/`, `application/` o las consultas de `infrastructure/`.
