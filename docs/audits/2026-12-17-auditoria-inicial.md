# Auditoría de diseño — GymControl (inicial)

**Fecha:** 2026-12-17
**Alcance:** todo — 10 pantallas de `src/app` y 29 componentes de `src/presentation/components` (9 átomos, 16 moléculas, 3 organismos, 1 template); 54 archivos analizados.
**Commit:** sin commits (repositorio local sin historial).
**Método:** `npm run audit:design` (script automático) + revisión de código + revisión visual en Expo web con Chromium a 376 px de ancho (Inicio, Clientes, Asistencia, Planes, Nuevo plan, Nuevo cliente).
**Referencias:** `docs/brand/BRAND.md` · rúbrica de `.devin/skills/auditoria-diseno/references/checklist.md` · benchmark de `references/market-references.md`.

## 1. Resumen ejecutivo

- **Puntuación global: 85 / 100 — Sólido.**
- **Hallazgos:** 0 críticos · 3 altos · 3 medios · 4 bajos.
- **Fortaleza principal:** las tareas de mostrador están resueltas con muy pocos toques y feedback claro (Entrar/Salir en un toque, búsqueda tolerante, renovación con resumen de fechas, deshacer con confirmación), con un sistema de diseño coherente.
- **Riesgo principal:** la accesibilidad del texto terciario y de los controles pequeños: `textSubtle` no cumple AA (se usa en placeholders y pistas), varios campos no tienen etiqueta accesible y algunas acciones principales miden menos de 44 px de alto.
- **Recomendación:** corregir primero `textSubtle`, las etiquetas de campos/switch y las alturas táctiles (tres cambios pequeños que suben accesibilidad y percepción de calidad); después aplicar los tokens de layout y limpiar hardcodes.

## 2. Puntuación por dimensión

| # | Dimensión | Peso | Puntuación | Nivel | Evidencia clave |
| --- | --- | --- | --- | --- | --- |
| 1 | Identidad de marca | 15 % | 92 | Excelente | 39 iconos válidos, 0 textos en inglés, tono consistente; 5 hardcodes de color y 12 `fontSize` inline. |
| 2 | Color y contraste | 15 % | 85 | Sólido | Texto principal 13.69–17.68:1 y semánticos OK; `textSubtle` falla AA en 5 pares (3.33–4.30). |
| 3 | Tipografía y jerarquía | 10 % | 90 | Excelente | Escala `AppText` bien aplicada; 12 tamaños fuera de variantes. |
| 4 | Layout y espaciado | 10 % | 70 | Mejorable | Safe areas y tab bar correctas; tokens de layout sin aplicar y filas densas en Asistencia a 376 px. |
| 5 | Componentes y estados | 15 % | 92 | Excelente | Estados pressed/disabled/loading/error/empty completos; deuda de tokens acotada. |
| 6 | Accesibilidad | 15 % | 67 | Mejorable | Contraste de `textSubtle`, labels de campos/switch y objetivos táctiles < 44 px. |
| 7 | UX de tareas clave | 15 % | 96 | Excelente | Alta de cliente en 3 campos; asistencia y renovación en 1–3 toques; deshacer y confirmaciones. |
| 8 | Referencias de mercado | 5 % | 88 | Sólido | 9 de 10 patrones esperados cumplidos; marca consistente con matices. |
| | **Global ponderada** | 100 % | **85** | **Sólido** | |

## 3. Hallazgos priorizados

### Críticos

Ninguno.

### Altos

| ID | Dimensión | Evidencia | Descripción | Recomendación | Esfuerzo | Referencia |
| --- | --- | --- | --- | --- | --- | --- |
| A-01 | 2 · Color y contraste | `src/presentation/theme/tokens.ts:11`; script: `textSubtle` 4.30 (bg), 3.93 (surface), 3.66 (surfaceAlt), 3.33 (surfaceHigh); usos en `Input.tsx:61` y `SearchBar.tsx:24` | El token de texto terciario no cumple WCAG AA (4.5:1) en ningún fondo. Se usa en placeholders (15 px) y pistas de 12 px, que quedan por debajo de AA; en la revisión visual los placeholders se ven tenues. | Cambiar `textSubtle` a `#8D9982` (5.05:1 en `surfaceHigh`, 5.94 en `surface`, 6.52 en `bg`) y actualizar la tabla del brand book; mientras tanto, usar `textMuted` para texto pequeño crítico. | S | Brand book §6.4 |
| A-02 | 6 · Accesibilidad | Script: 7 `<Input>` sin `accessibilityLabel` (`ClienteForm.tsx:76,89,101`; `PlanForm.tsx:101,113,125,139`), `<Switch>` en `PlanForm.tsx:217`; `SearchBar.tsx:20` sin etiqueta | La etiqueta visual de los campos no está asociada al campo (el lector solo recibe el placeholder) y el switch "Disponible para nuevos socios" no tiene etiqueta accesible. | En `Input`, pasar `accessibilityLabel={etiqueta}` al `TextInput` (o aceptar una prop que sobrescriba); añadir `accessibilityLabel` al `Switch` ("Disponible para nuevos socios") y al campo de `SearchBar` ("Buscar socio por nombre o teléfono"). | S | Checklist 6.2 |
| A-03 | 6 · Accesibilidad | `Button.tsx:29` (`sm: 38`), usado en `asistencia.tsx:232,262,272`; `FilterChips.tsx:65` (~34 px); `SearchBar.tsx:34` (hitSlop 10 sobre icono 18 → 38 px efectivo) | Objetivos táctiles por debajo de 44×44 en acciones de mostrador: "Entrar"/"Salir" (38 px de alto), chips de filtro (~34 px) y limpiar búsqueda (38 px efectivos). `IconButton` de 34/40 sí está mitigado con `hitSlop` 6 (46/52 px efectivos). | Subir la altura mínima de `Button sm` a 44 px (o añadir `hitSlop`), dar a los chips 40–44 px de alto y ampliar el `hitSlop` del botón de limpiar búsqueda a 12. | S | Checklist 6.3 |
| A-04 | 4 · Layout y espaciado | `tokens.ts:62-64` (`screenPadding`, `maxContentWidth`, `tabBarHeight`) sin referencias fuera de tokens; `Screen.tsx:52-59` con padding 20 literal; `(tabs)/_layout.tsx:25` con `height: 60 + insets.bottom` | Los tokens de layout están definidos pero no se aplican: el padding está duplicado, la tab bar ignora `tabBarHeight` y no hay ancho máximo de contenido, por lo que en tablet/escritorio las tarjetas se estiran a todo el ancho. | Aplicar `maxWidth: layout.maxContentWidth` centrado en `Screen` y en las listas (`FlatList`), usar `layout.screenPadding` y `layout.tabBarHeight` (o eliminarlos si no se van a usar). | M | Brand book §8 |

### Medios

| ID | Dimensión | Evidencia | Descripción | Recomendación | Esfuerzo | Referencia |
| --- | --- | --- | --- | --- | --- | --- |
| A-05 | 1 · Identidad / 5 · Componentes | Script: 5 colores hardcodeados (`Button.tsx:37`; `Banner.tsx:19,25,31,37`) y 12 `fontSize` fuera de `AppText` (`Badge.tsx:35`, `Input.tsx:124`, `Banner.tsx:78`, `FilterChips.tsx:45`, `GraficoSemanal.tsx:72,81`, `PlanOption.tsx:108`, `SearchBar.tsx:61`, `PlanForm.tsx:168`, `(tabs)/index.tsx:276`, `(tabs)/_layout.tsx:32`, `cliente/[id].tsx:438`) | Deuda de tokens: bordes semánticos escritos como `rgba` y tamaños tipográficos fuera de la escala. No rompe la UI, pero dificulta mantener la marca y los cambios globales. | Añadir tokens de borde (p. ej. `warningBorder`, `dangerBorder`, `accentBorder`, `infoBorder`) o un helper de alpha; crear variantes/constantes de tamaño justificadas o documentar cada excepción en el brand book. | M | Brand book §6.1 y §7.3 |
| A-06 | 4 · Layout / 7 · UX | Revisión visual (376 px) en Asistencia; `asistencia.tsx` `socioInfo` con `numberOfLines={1}` y `accionesFila` | En la fila del socio, los botones de acción dejan poco ancho: se truncan nombres ("Ana Sofía Ramír...", "Andrés Manuel Roja...") y el detalle de salida ("Visitó hoy · salida 0..."). Identificar al socio es clave en mostrador. | Permitir 2 líneas en el nombre o mover las acciones debajo en pantallas estrechas; acortar el texto de salida a "Salió 09:20" y mostrar el nombre completo en la búsqueda. | S/M | Checklist 4.3 y 7.3 |
| A-07 | 4 · Layout | `(tabs)/index.tsx:77-82` (hero con texto y gráfico en fila); `GraficoSemanal.tsx:62,68` (7 columnas de 18 px + gaps ≈ 162 px); revisión visual a 376 px | En la tarjeta héroe de Inicio el gráfico compite por el ancho: a 376 px "3 personas entrenando ahora" ya ocupa 2 líneas; en 320 px quedaría muy comprimido. | En anchos < 360 px apilar el gráfico debajo del número o reducir el número/gráfico; validar con una captura a 320 px. | S | Checklist 4.3 |

### Bajos

| ID | Dimensión | Evidencia | Descripción | Recomendación | Esfuerzo | Referencia |
| --- | --- | --- | --- | --- | --- | --- |
| A-08 | 6 · Accesibilidad (preventivo) | `StatCard.tsx:28` (`<Card onPress={onPress}>` sin `etiquetaAccesible`) | El componente permite volverse pulsable sin etiqueta accesible. Hoy ninguna pantalla le pasa `onPress`, así que no afecta al uso actual. | Derivar la etiqueta de `etiqueta` + `valor` o exigir `etiquetaAccesible` cuando haya `onPress`. | S | Checklist 6.2 |
| A-09 | 1 · Identidad / 5 · Componentes | `tokens.ts:13,27` (`accentPressed`, `white` sin uso); `SectionHeader.tsx:18` y `Banner.tsx:57` (Pressable sin feedback pressed) | Tokens reservados sin uso y acciones de texto sin estado pressed (el resto de controles sí lo tiene). | Usar `accentPressed` en el pressed del botón primario o retirarlo; añadir feedback pressed a las acciones de texto (opacidad 0.7). | S | Brand book §6.1 y §10 |
| A-10 | 10 · Movimiento | `asistencia.tsx` (`registrarEntrada` / `registrarSalida` solo muestran banner y cambio de botón) | El registro de asistencia no tiene feedback animado/háptico; el banner y el cambio de botón son suficientes, pero un acuse breve reforzaría la acción rápida en mostrador. | Opcional: valorar háptico o animación breve del botón al confirmar, sin bloquear la acción. | S | Brand book §10 |

## 4. Comparativa con referencias de mercado

| Patrón esperado | Estado en GymControl | Evidencia | Observación |
| --- | --- | --- | --- |
| Check-in en 1–2 toques | Cumple | Lista de socios vigentes con "Entrar" directo; búsqueda → "Entrar". | Muy alineado con PushPress/Glofox staff. |
| Estado de membresía visible en la lista | Cumple | `ClienteCard`: badge Activo / Vence en X d / Sin plan + plan y fecha. | Claro y escaneable. |
| Presencia en vivo | Cumple | Inicio "En el gimnasio ahora"; Asistencia "En el gimnasio"; badge "Dentro". | — |
| Vencimientos accionables | Cumple | Inicio "Próximos vencimientos" → perfil; filtro "Por vencer". | — |
| Renovación clara | Cumple | `MembresiaSelector`: modo (nueva/renovación/cambio), fechas resultantes y precio antes de confirmar. | Buen patrón de Zen Planner/Virtuagym. |
| Búsqueda inmediata y tolerante | Cumple | Filtro sin acentos ni mayúsculas; por nombre o teléfono; limpiar búsqueda. | — |
| Feedback inmediato y recuperación | Cumple | Banners de resultado; deshacer asistencia con confirmación; confirmación en destructivos. | — |
| Marca consistente | Parcial | Tokens y tipografía consistentes; 5 hardcodes de color, 12 `fontSize` inline y `textSubtle` fuera de AA. | Ver A-01, A-05. |
| Navegación plana | Cumple | 4 tabs; tareas clave a ≤ 2 niveles. | — |
| Datos del negocio en el primer vistazo | Cumple | Inicio con asistencias, presentes, vigentes, por vencer, sin plan e ingresos. | — |

## 5. Fortalezas

- Sistema de diseño real: tokens + Atomic Design (29 componentes) aplicados de forma consistente en las 10 pantallas.
- Tareas de mostrador rápidas: asistencia en un toque, alta de cliente en tres campos, renovación con resumen de fechas y cambio de plan con aviso explícito.
- Recuperación de errores bien resuelta: deshacer asistencia con confirmación, confirmaciones en eliminaciones, estados vacío/carga/error en todas las listas.
- Microcopy en español claro y accionable; formatos de moneda y fecha coherentes; 0 textos en inglés.
- Iconografía validada: 39 nombres de Ionicons usados, 0 inválidos.
- Contraste excelente en texto principal y semánticos (13.69–17.68:1 y 4.93–11.21:1 en badges).
- Revisión visual a 376 px: jerarquía clara, identidad fuerte, botones primarios evidentes, gráfico semanal y tarjetas de planes muy legibles.

## 6. Plan de acción recomendado

### Quick wins (esfuerzo S, alto impacto)

1. **A-01** Cambiar `textSubtle` a `#8D9982` y actualizar brand book (sube todo el texto terciario a AA).
2. **A-03** Llevar `Button sm` a 44 px de alto (o `hitSlop`), chips a 40–44 px y ampliar el área de limpiar búsqueda.
3. **A-02** Asociar etiquetas accesibles a `Input`, `SearchBar` y al `Switch` de `PlanForm`.
4. **A-06** Evitar el truncado de nombre/salida en la fila de Asistencia a anchos de móvil.
5. **A-07** Apilar el gráfico del héroe en pantallas < 360 px.

### Medio plazo (esfuerzo M/L)

1. **A-04** Aplicar `maxContentWidth`, `screenPadding` y `tabBarHeight` en `Screen`, listas y tabs.
2. **A-05** Eliminar hardcodes de color y `fontSize` inline con tokens/variantes.
3. **A-08, A-09, A-10** Ajustes preventivos y de pulido (etiqueta en `StatCard`, tokens sin uso, feedback pressed/animación opcional).

> Esta auditoría no modifica código. Las correcciones deben implementarse en una tarea aparte y repetir `/auditoria-diseno` para medir la mejora.

## 7. Anexo: salida del script automático

```text
GymControl · Auditoría de diseño automática
Fecha: 2026-12-17
Archivos analizados: 54
Inventario: 10 pantallas · 9 átomos · 16 moléculas · 3 organismos · 1 template(s)

CONTRASTE: 5 fallos AA (textSubtle sobre bg 4.30, bgElevated 4.13, surface 3.93, surfaceAlt 3.66, surfaceHigh 3.33); resto OK.
COLORES HARDCODEADOS (5):
  src/presentation/components/atoms/Button.tsx:37  rgba(255, 92, 92, 0.35)
  src/presentation/components/molecules/Banner.tsx:19  rgba(212, 255, 63, 0.35)
  src/presentation/components/molecules/Banner.tsx:25  rgba(255, 176, 32, 0.35)
  src/presentation/components/molecules/Banner.tsx:31  rgba(255, 92, 92, 0.35)
  src/presentation/components/molecules/Banner.tsx:37  rgba(79, 209, 197, 0.35)
FONT SIZE FUERA DE AppText (12):
  Badge.tsx:35 (10), Input.tsx:124 (15), Banner.tsx:78 (12.5), FilterChips.tsx:45 (12.5),
  GraficoSemanal.tsx:72,81 (10), PlanOption.tsx:108 (26), SearchBar.tsx:61 (14),
  PlanForm.tsx:168 (12), (tabs)/index.tsx:276 (64), (tabs)/_layout.tsx:32 (11),
  cliente/[id].tsx:438 (28)
ICONOS IONICONS: 39 usados, 0 inválidos
TEXTOS EN INGLÉS: 0
ACCESIBILIDAD (9):
  [alta]  PlanForm.tsx:217 <Switch> sin accessibilityLabel
  [media] ClienteForm.tsx:76,89,101; PlanForm.tsx:101,113,125,139 <Input> sin accessibilityLabel
  [media] StatCard.tsx:28 <Card onPress> sin etiquetaAccesible

RESUMEN
  Fallos de contraste AA: 5 (graves: 0)
  Colores hardcodeados: 5
  fontSize fuera de tokens: 12
  Iconos inválidos: 0
  Textos en inglés: 0
  Accesibilidad: 1 alta(s), 8 media(s)
```

**Falsos positivos revisados:** el script marcó inicialmente dos textos en inglés en `useClienteDetalle.ts` y `usePlan.ts` (código capturado por la heurística de JSX); se corrigió la heurística y quedó en 0. `StatCard` (`Card onPress` sin etiqueta) es preventivo y se reclasificó a Bajo (A-08). No se detectaron iconos inválidos.

**Revisión visual:** Chromium/Expo web a 376 px (móvil): Inicio, Clientes, Asistencia, Planes, Nuevo plan y Nuevo cliente. No se crearon ni modificaron datos. La revisión en tablet/escritorio se sustentó en el código (`maxContentWidth` sin aplicar), ya que la ventana disponible era de 376 px.
