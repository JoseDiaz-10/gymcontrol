# GymControl — Brand Book

> Versión 1.0 · 17 de diciembre de 2026
> Fuente de verdad de la identidad visual y de voz de la app. Cualquier cambio de marca debe actualizar este documento y los tokens de `src/presentation/theme/tokens.ts`.

## 1. La marca en una frase

**GymControl es el panel de control del gimnasio: orden, energía y cero fricción en el mostrador.**

## 2. Propósito y contexto de uso

- **Qué es**: app móvil (Android, iOS y web) para que recepción y el encargado controlen clientes, planes, membresías y asistencias de un gimnasio.
- **Para quién**: personal de recepción y dueño/encargado. No es una app para clientes.
- **Dónde y cómo se usa**: de pie en el mostrador, con prisa, muchas veces con una mano y con el cliente esperando. También en momentos de administración tranquila (alta de clientes, planes, revisión de vencimientos e ingresos).
- **Implicación de diseño**: decisiones rápidas, objetivos grandes, estado del cliente visible de un vistazo, feedback inmediato y capacidad de corregir errores (deshacer) sin miedo.

## 3. Personalidad y arquetipo

- **Arquetipo**: el coach exigente pero cercano. Sabe lo que hace, va al grano y no deja tirado al cliente.
- **Atributos**: atlética · directa · confiable · enérgica · sin fricción.
- **Lo que transmite**: disciplina y energía (tipografía condensada, acento volt, números grandes) con una interfaz sobria y legible que no distrae del trabajo.
- **Lo que no es**: infantil, fría/corporativa, recargada, "app de gaming" con neones por todas partes.

## 4. Tono de voz y microcopy

- **Idioma**: español neutro-latino (México), cercano y profesional.
- **Frases cortas y verbos de acción**: "Registrar entrada", "Guardar cambios", "Confirmar renovación", "Eliminar cliente".
- **Etiquetas de sección en mayúsculas** solo cuando son `caption` (eyebrows, títulos de sección), nunca párrafos completos.
- **Errores útiles**: dicen qué pasó y qué hacer. Ej.: "El teléfono debe tener entre 10 y 15 dígitos.", "El plan está inactivo y no puede asignarse."
- **Confirmaciones destructivas**: explican la consecuencia y usan verbo concreto ("Sí, cancelar", "Deshacer", "Eliminar"), no "Aceptar".
- **Feedback inmediato**: banners con resultado y, cuando hay corrección posible, acción de deshacer ("Asistencia de X deshecha. Ya puedes registrarlo de nuevo.").
- **Formatos**: moneda `$450`, `$1,200` (sin decimales si es entero); fechas `17 dic` (corto) y `jueves, 17 de diciembre` (largo); horas `07:10`; duraciones con nombre propio: "1 día", "Semanal", "Quincenal", "1 mes", "3 meses", "6 meses", "1 año"; teléfono vacío: "Sin teléfono".

### Bien / Mal

| Bien | Mal |
| --- | --- |
| "Entrada registrada: Ana Sofía Ramírez Torres · 07:10" | "Success! Operation completed" |
| "¿Deshacer asistencia? Se eliminará el registro de hoy de Ana." | "¿Estás seguro?" |
| "Sin membresía activa. Asigna un plan para habilitar el registro de asistencia." | "Error 403" |
| "Vence en 4 días" | "Expira pronto!!" |

## 5. Logo e iconografía

- **Símbolo**: mancuerna volt (`#D4FF3F`) sobre fondo oscuro con degradado sutil (`#12160F` → `#070906`).
- **Assets**: `assets/images/icon.png` (1024), `splash-icon.png` (512, transparente), `android-icon-foreground/background/monochrome.png`, `favicon.png`. Se regeneran con `node scripts/generar-iconos.js`.
- **Área de respeto**: dejar al menos el 15 % del ancho del icono libre alrededor de la mancuerna. No deformar, rotar, cambiar de color ni añadir texto dentro del icono.
- **Tamaño mínimo**: 24 px para el símbolo.
- **Iconografía de la interfaz**: exclusivamente **Ionicons** (`@expo/vector-icons`). Outline en reposo, filled en estado activo (tabs). Tamaños habituales: 16 (acciones pequeñas), 18 (inputs/botones), 20–24 (tabs/headers). Un icono nunca va sin etiqueta accesible si es la única acción.

## 6. Color

### 6.1 Paleta base (tokens)

Todos los colores viven en `src/presentation/theme/tokens.ts`. **No se escriben hex/rgba fuera de ese archivo.**

| Token | Valor | Rol y uso |
| --- | --- | --- |
| `bg` | `#0B0D0A` | Fondo base de la app. |
| `bgElevated` | `#10130E` | Tab bar, diálogos y superficies elevadas. |
| `surface` | `#151912` | Tarjetas, inputs y filas. |
| `surfaceAlt` | `#1B2017` | Superficie secundaria, opción seleccionada, estado de foco. |
| `surfaceHigh` | `#22281D` | Botón secundario, chips, elementos presionados. |
| `border` | `#293023` | Bordes de 1 px. |
| `borderStrong` | `#3B4432` | Bordes de énfasis (botón secundario, barras del gráfico). |
| `text` | `#F2F5EA` | Texto principal. |
| `textMuted` | `#A6B09B` | Texto secundario (el más usado para descripciones). |
| `textSubtle` | `#6E7A64` | Texto terciario, pistas y placeholders. **No cumple AA en texto pequeño (ver 6.4).** |
| `accent` | `#D4FF3F` | Acento volt: acción primaria, estado activo, datos clave, foco. |
| `accentPressed` | `#B9E62C` | Reservado para estado presionado del acento (sin uso actual). |
| `accentText` | `#0B0D0A` | Texto/icono sobre `accent`. |
| `accentSoft` | `rgba(212,255,63,0.12)` | Fondo suave de éxito/acento (badges, banners). |
| `warning` / `warningSoft` | `#FFB020` / `rgba(255,176,32,0.14)` | Vencimientos, advertencias. |
| `danger` / `dangerSoft` | `#FF5C5C` / `rgba(255,92,92,0.14)` | Errores, eliminar, sin plan. |
| `info` / `infoSoft` | `#4FD1C5` / `rgba(79,209,197,0.14)` | Información, renovación programada. |
| `violet` / `violetSoft` | `#B18CFF` / `rgba(177,140,255,0.14)` | Badge violeta y acentos de plan. |
| `orange` | `#FF8A3D` | Acento de plan y notificaciones del tema. |
| `pink` | `#FF5C9A` | Acento de plan y paleta de avatares. |
| `overlay` | `rgba(4,6,3,0.78)` | Fondo de modales. |
| `white` / `black` | `#FFFFFF` / `#000000` | Reservados (sombras, monochrome). |

### 6.2 Colores de planes

`coloresPlanes` define los 8 acentos disponibles para planes y avatares: `#D4FF3F`, `#FF8A3D`, `#4FD1C5`, `#B18CFF`, `#FF5C9A`, `#FFB020`, `#5AC8FA`, `#FF5C5C`. Cada plan elige uno; el color se usa como acento lateral de `Card`, punto junto al nombre, precio y barra de progreso. Nunca como único indicador de estado (siempre va acompañado de texto).

### 6.3 Reglas de uso

- El acento volt es **escaso y significativo**: botón primario, tab activa, dato clave, foco, badge "Dentro". No usar como fondo de grandes superficies.
- El modo oscuro es el único modo de la app. No hay tema claro.
- Los colores semánticos (`warning`, `danger`, `info`) no se usan como decoración.
- Los fondos `*Soft` solo se usan con su texto semántico correspondiente encima.

### 6.4 Contraste y accesibilidad (WCAG AA)

Medido con `node scripts/auditar-diseno.js` (texto normal ≥ 4.5:1, texto grande ≥ 3.0:1).

| Combinación | Ratio | AA normal | Nota |
| --- | --- | --- | --- |
| `text` sobre `bg` / `surface` / `surfaceHigh` | 17.68 / 16.13 / 13.69 | Cumple | — |
| `textMuted` sobre `bg` / `surface` / `surfaceHigh` | 8.65 / 7.89 / 6.70 | Cumple | Seguro para texto pequeño. |
| `textSubtle` sobre `bg` | 4.30 | **No cumple** | Solo apto para texto grande o decorativo. |
| `textSubtle` sobre `surface` | 3.93 | **No cumple** | Placeholders y pistas de 12 px quedan por debajo de AA. |
| `textSubtle` sobre `surfaceAlt` / `surfaceHigh` | 3.66 / 3.33 | **No cumple** | — |
| `accent` sobre `bg` / `surface` | 16.89 / 15.41 | Cumple | — |
| `accentText` sobre `accent` | 16.89 | Cumple | Botón primario. |
| `warning` / `danger` / `info` / `violet` sobre sus `*Soft` compuesto sobre `surface` | 7.37 / 4.93 / 7.23 / 5.49 | Cumple | Badges y banners. |
| `accent` sobre `accentSoft` sobre `surface` | 11.21 | Cumple | Badge de éxito. |
| Colores de planes sobre `surface` | 5.88 – 15.41 | Cumple (texto grande) | Precios y acentos. |

**Recomendación pendiente (no aplicada en la v1.0)**: subir `textSubtle` de `#6E7A64` a **`#8D9982`**, que mantiene el tono verde grisáceo y da 5.05:1 sobre `surfaceHigh`, 5.94:1 sobre `surface` y 6.52:1 sobre `bg`. Mientras tanto, usar `textMuted` para texto pequeño crítico y reservar `textSubtle` para iconos o texto grande.

## 7. Tipografía

### 7.1 Familias

- **Bebas Neue** (`fonts.display`) — títulos, encabezados y números grandes. Solo mayúsculas por diseño de la fuente; nunca en párrafos ni textos de más de una línea.
- **Manrope** (`fonts.regular` 400, `medium` 500, `semibold` 600, `bold` 700, `extrabold` 800) — cuerpo, etiquetas, botones, badges y datos secundarios.

### 7.2 Escala (variantes de `AppText`)

| Variante | Fuente | Tamaño / interlineado | Uso |
| --- | --- | --- | --- |
| `display` | Bebas | 44 / 46 | Título de pantalla (saludo, "Clientes", "Planes"). |
| `title` | Bebas | 32 / 34 | Nombre en el perfil del cliente. |
| `heading` | Bebas | 24 / 26 | Nombre de plan, títulos de tarjeta. |
| `stat` | Bebas | 40 / 40 | Números de `StatCard` y gráfico. |
| `price` | Bebas | 34 / 36 | Precio de plan. |
| `subtitle` | Manrope Bold | 18 / 24 | Títulos de diálogo y estados vacíos. |
| `body` | Manrope Regular | 15 / 22 | Texto corrido. |
| `bodyMedium` | Manrope Medium | 15 / 22 | Valores de datos. |
| `bodyStrong` | Manrope SemiBold | 15 / 21 | Nombres, filas, énfasis. |
| `label` | Manrope SemiBold | 13 / 18 | Acciones de texto ("Ver todo"), etiquetas. |
| `small` | Manrope Medium | 12 / 16 | Texto secundario, pistas, fechas. |
| `caption` | Manrope Bold | 11 / 14, tracking 1.2, uppercase | Eyebrows, secciones, etiquetas de campo. |

### 7.3 Reglas

- Máximo dos familias; no introducir fuentes nuevas sin actualizar este documento y `tokens.ts`.
- Un solo `display` por pantalla; el resto de la jerarquía usa `heading`/`subtitle`/`body`.
- Los números grandes (asistencias, ingresos, precio) usan Bebas para reforzar la identidad atlética.
- Tamaños fuera de la escala (`fontSize` inline) deben justificarse; ver hallazgos de la auditoría (12 usos actuales).
- No usar mayúsculas manuales en textos largos; `caption` ya aplica `textTransform: 'uppercase'`.

## 8. Espaciado, forma y layout

- **Escala de espaciado** (`spacing`): 4, 8, 12, 16, 20, 24, 32, 44. Los valores 10, 14 y 18 se usan en algunos componentes y conviene migrarlos a la escala.
- **Radios** (`radii`): `sm` 8, `md` 12, `lg` 16, `xl` 22, `pill` 999. Tarjetas: 16; botones: 12; inputs: 12; avatares: 32 % del tamaño; diálogos: 22.
- **Bordes**: 1 px `border`; énfasis `borderStrong`; acento lateral de 4 px en `Card` cuando representa un plan o una membresía.
- **Pantalla** (`Screen`): padding horizontal 20, padding superior 12, gap 16, padding inferior 40 (listas: 120 con FAB).
- **Layout tokens** (`layout`): `screenPadding` 20, `maxContentWidth` 720, `tabBarHeight` 62. **Estado actual**: definidos pero no aplicados; el padding está duplicado en `Screen`/listas, la tab bar usa 60 + inset y no hay ancho máximo en tablet/web (hallazgo de auditoría).
- **Tab bar**: 60 + `insets.bottom`, fondo `bgElevated`, borde superior `border`, icono 22–24, label 11.
- **Áreas táctiles**: objetivo mínimo recomendado 44×44. `IconButton` usa `hitSlop` 6 (34 → 46 efectivo); `Button` tamaño `sm` mide 38 de alto y los chips de filtro ~34; revisar en la próxima iteración.
- **Safe areas**: `Screen` usa `edges` por pantalla (`['top']` en tabs, `['top','bottom']` en stack).
- **Teclado**: `ScrollView`/`FlatList` con `keyboardShouldPersistTaps="handled"`.

## 9. Componentes

Diseño atómico en `src/presentation/components`. Props en español, estilos con tokens.

### Átomos (9)

| Componente | Propósito | Variantes / estados |
| --- | --- | --- |
| `AppText` | Texto tipado. | 12 variantes; color por token o hex; alineación. |
| `Button` | Acción principal o secundaria. | `primary`, `secondary`, `ghost`, `danger`, `outline`; `sm` 38 / `md` 48 / `lg` 54; icono izquierda/derecha; pressed (opacidad 0.82 + escala 0.985), disabled 0.45, loading con spinner. |
| `IconButton` | Acción con icono. | Tamaño configurable (por defecto 40); fondo/borde/color; pressed; disabled; `hitSlop` 6. |
| `Input` | Campo de texto con etiqueta, error y ayuda. | Foco con borde `accent` y fondo `surfaceAlt`; error con borde `danger`; multilínea. |
| `Badge` | Estado corto. | Tonos `success`, `warning`, `danger`, `neutral`, `info`, `accent`, `violet`; punto e icono opcionales. |
| `Card` | Contenedor de contenido. | Borde 1 px; acento lateral opcional; `onPress` con `etiquetaAccesible`; pressed 0.85. |
| `Avatar` | Iniciales del cliente. | Color derivado del nombre o explícito; cuadrado redondeado (32 % del tamaño). |
| `ProgressBar` | Avance de vigencia. | Valor 0–1; color del plan. |
| `Divider` | Separador de 1 px. | — |

### Moléculas (16)

`AppHeader` (grande con eyebrow/subtítulo y acción; compacto con volver) · `SearchBar` (búsqueda con limpiar) · `FilterChips` (filtros seleccionables) · `SectionHeader` (título de sección + acción) · `ClienteCard` (avatar, nombre, badge y detalle de membresía; el teléfono solo se muestra en el perfil) · `PlanCard` (precio, duración, clientes activos, edición) · `PlanOption` (selección de plan con radio) · `StatCard` (métrica + icono + pista) · `EmptyState` · `LoadingState` · `ErrorState` · `ConfirmDialog` (modal de confirmación) · `Banner` (aviso success/warning/danger/info con cierre) · `AsistenciaRow` (cliente, plan, horas, badge "Dentro") · `MembresiaItem` (historial) · `GraficoSemanal` (7 barras, hoy en acento).

### Organismos (3)

- `ClienteForm`: **Nombre**, **Apellido**, **Teléfono (opcional)**. Conserva los campos ocultos del cliente al editar. Validación local + errores del caso de uso.
- `PlanForm`: nombre, descripción, precio, duración (chips: 1 día, Semanal, Quincenal, 1 mes, 3 meses, 6 meses, 1 año), color (8 muestras) y switch "Disponible para nuevos clientes" en edición.
- `MembresiaSelector`: cliente, lista de planes activos, resumen de fechas/precio y modo (nueva, renovación, cambio) con aviso de reemplazo.

### Template

`Screen`: `SafeAreaView` + `ScrollView` o `View`; padding y gap consistentes.

### Pantallas (10)

Tabs: Inicio (panel), Clientes, Asistencia, Planes. Stack: perfil de cliente, nuevo cliente, editar cliente, membresía del cliente, nuevo plan, editar plan.

## 10. Movimiento

- **Microinteracciones**: pressed con opacidad 0.75–0.86 y escala 0.96–0.995 en botones, tarjetas, filas y chips. Sin animaciones de entrada ni loaders personalizados.
- **Navegación**: stack con `slide_from_right`; formularios de alta como modal `slide_from_bottom`; diálogos con `fade`.
- **Principios**: feedback inmediato (≤ 150 ms), sutil, nunca bloquea la tarea. Animaciones nuevas deben respetar `prefers-reduced-motion` en web y no retrasar acciones de mostrador.
- **Pendiente**: transiciones en listas y cambios de estado (por ejemplo, al marcar una asistencia) podrían añadir un feedback breve; hoy se resuelven con banner y cambio de botón.

## 11. Accesibilidad

- **Contraste**: ver 6.4. Pendiente corregir `textSubtle`.
- **Roles y etiquetas**: `Button` expone `accessibilityLabel` con su título; `IconButton` exige `etiquetaAccesible`; `Card` con `onPress` acepta `etiquetaAccesible`; `FilterChips` usa `accessibilityState.selected`; `PlanOption` usa rol `radio`; `Banner` usa `role="alert"`; `ConfirmDialog` usa `accessibilityViewIsModal`.
- **Pendientes detectados**: los `Input` no reciben `accessibilityLabel` (la etiqueta visual no está asociada al campo); el `Switch` de `PlanForm` no tiene etiqueta accesible; `StatCard` permite `onPress` sin `etiquetaAccesible`.
- **No depender solo del color**: los estados siempre llevan texto (badges "Activo", "Vence en 4 d", "Sin plan", "Dentro", "Visitó hoy"). Los chips seleccionados combinan color + estado `selected`.
- **Tamaño táctil**: revisar los controles por debajo de 44×44 (`Button sm`, chips, limpiar búsqueda).
- **Texto dinámico**: los números grandes usan `adjustsFontSizeToFit`; evitar truncar nombres críticos (se usa `numberOfLines` con elipsis en listas).

## 12. Patrones de pantalla y tareas clave

- **Panel (Inicio)**: saludo + fecha; tarjeta héroe con asistencias de hoy, delta vs. ayer, presentes ahora y gráfico de 7 días; 4 métricas; acciones rápidas (Registrar entrada, Nuevo cliente); "En el gimnasio ahora"; "Próximos vencimientos".
- **Clientes**: header + búsqueda + filtros (Todos, Vigentes, Por vencer, Sin plan); lista con estado de membresía; FAB para nuevo cliente.
- **Asistencia**: dos métricas (asistencias hoy, en el gimnasio); búsqueda; lista de clientes con acción según estado: "Entrar" (sin visita), "Salir" + deshacer (dentro), badge "Visitó hoy" + deshacer (ya salió), "Renovar" (sin plan vigente); movimientos del día.
- **Planes**: catálogo con precio, duración legible, clientes activos y edición; planes inactivos atenuados con badge.
- **Reglas de negocio visibles en la UI**: una visita por cliente y día; renovación encadena fechas; cambio de plan reemplaza el vigente; deshacer asistencia pide confirmación; eliminar cliente pide confirmación; plan con historial se desactiva en lugar de eliminarse.
- **Estados**: toda pantalla con datos tiene carga (`LoadingState`), error con reintento (`ErrorState`) y vacío con acción (`EmptyState`).

## 13. Do / Don't

### Do

- Usar tokens de `tokens.ts` para color, tipografía, espaciado y radios.
- Mantener un solo acento volt por pantalla y reservarlo para lo accionable/activo.
- Usar Bebas para títulos y números; Manrope para todo lo demás.
- Escribir en español, con verbos de acción y errores que indiquen cómo resolver.
- Dar feedback inmediato y ofrecer deshacer en acciones reversibles de mostrador.
- Añadir `accessibilityLabel`/rol a cualquier control interactivo nuevo.
- Probar en 320 px de ancho y en tablet/web antes de dar por terminada una pantalla.
- Ejecutar `npm run audit:design` antes de cerrar un cambio de UI.

### Don't

- Escribir hex/rgba o `fontSize` fuera de `tokens.ts`/`AppText` sin justificación.
- Usar `textSubtle` para texto pequeño crítico mientras no se corrija el token.
- Introducir una tercera familia tipográfica o iconos que no sean Ionicons.
- Usar rojo/verde como único indicador de estado.
- Añadir campos al formulario de cliente (hoy son solo nombre, apellido y teléfono opcional) sin decisión de producto.
- Cambiar reglas de negocio (visita única diaria, renovación, reemplazo) solo en la UI sin actualizar dominio y pruebas.
- Rediseñar pantallas completas sin pasar por el brand book y la auditoría.

## 14. Gobernanza

- **Fuente de verdad técnica**: `src/presentation/theme/tokens.ts`; **fuente de verdad de marca**: este documento.
- **Diagnóstico automático**: `npm run audit:design` (contraste, hardcodes, iconos, textos, accesibilidad básica).
- **Auditoría completa**: skill `/auditoria-diseno` (rúbrica, benchmark e informe en `docs/audits/`).
- **Cambios de marca**: actualizar este brand book, los tokens y, si aplica, el script de auditoría en el mismo cambio.
- **Checklist de PR de UI**: tokens en lugar de valores literales; estados pressed/disabled/loading; etiquetas accesibles; español; sin regresiones en `typecheck`, `lint` y `test`; informe de auditoría si el cambio es visual relevante.

## 15. Referencias e inspiración

La auditoría compara GymControl con apps de gestión de gimnasios (Mindbody, ABC Glofox, Virtuagym, Zen Planner, PushPress, Wodify, TeamUp, Pulley) y de fitness/entrenamiento (Hevy, Strong, Fitbod, Nike Training Club, Apple Fitness+, Strava) en los patrones que importan al mostrador: check-in en uno o dos toques, estado de membresía visible en la lista, presencia en vivo, vencimientos accionables, renovación clara y recuperación de errores. El detalle operativo (qué observar y qué evitar en cada app) está en `.devin/skills/auditoria-diseno/references/market-references.md`.
