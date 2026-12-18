# Checklist y rúbrica de auditoría de diseño

## Cómo puntuar

- Escala por criterio: **0** ausente/roto · **1** débil · **2** aceptable · **3** bueno · **4** excelente.
- Puntuación de dimensión = `(suma de criterios / (4 × número de criterios)) × 100`.
- Puntuación global = `Σ (puntuación de dimensión × peso)`.
- Niveles: **90–100 Excelente** · **75–89 Sólido** · **60–74 Mejorable** · **< 60 Crítico**.
- Cada criterio debe sustentarse en evidencia (código, script o pantalla observada). Si no se pudo evaluar, márcalo como "no evaluado" y no lo cuentes.

## Dimensiones y pesos

| # | Dimensión | Peso | Qué evalúa |
| --- | --- | --- | --- |
| 1 | Identidad de marca | 15 % | Coherencia con el brand book: tokens, acento, tipografía, iconografía y tono. |
| 2 | Color y contraste | 15 % | Cumplimiento WCAG AA, semántica del color y estados que no dependen solo del color. |
| 3 | Tipografía y jerarquía | 10 % | Uso correcto de la escala de `AppText`, legibilidad y jerarquía. |
| 4 | Layout y espaciado | 10 % | Escala de espaciado, safe areas, adaptación a pantallas y densidad para mostrador. |
| 5 | Componentes y estados | 15 % | Reutilización, estados completos, consistencia y deuda visual. |
| 6 | Accesibilidad | 15 % | Contraste, etiquetas/roles, objetivos táctiles, estado seleccionado. |
| 7 | UX de tareas clave | 15 % | Alta de cliente, membresías, asistencia, búsqueda/filtros y panel. |
| 8 | Referencias de mercado | 5 % | Paridad con los patrones esperados de apps de gimnasios/fitness. |

## Criterios por dimensión

### 1. Identidad de marca (15 %)

1.1 Los colores provienen de tokens; los hardcodes existentes están acotados y justificados.
1.2 El acento volt es escaso y significativo (acción primaria, estado activo, dato clave).
1.3 Bebas Neue solo en títulos, números y precios; Manrope en cuerpo, etiquetas y UI.
1.4 Tono de voz y microcopy en español, directos y accionables (brand book §4).
1.5 Iconografía coherente: solo Ionicons; outline en reposo y filled en estado activo.
1.6 Coherencia entre pantallas: mismos headers, tarjetas, badges, radios y bordes.

### 2. Color y contraste (15 %)

2.1 Los pares texto/fondo usados cumplen WCAG AA (4.5:1 normal, 3.0:1 grande).
2.2 Los colores semánticos (`warning`, `danger`, `info`) se usan con su significado, no como decoración.
2.3 El estado no depende solo del color (siempre hay texto o icono).
2.4 Los fondos `*Soft` se usan con su texto semántico correspondiente.
2.5 Los colores de planes son distinguibles entre sí y tienen contraste suficiente sobre `surface`.

### 3. Tipografía y jerarquía (10 %)

3.1 Se usan las variantes de `AppText`; los `fontSize` inline son excepcionales y justificados.
3.2 Un solo `display` por pantalla y jerarquía clara (`display` > `heading` > `body` > `caption`).
3.3 Legibilidad: sin textos funcionales por debajo de 11 px, sin párrafos en Bebas, sin mayúsculas largas.
3.4 Métricas y precios usan Bebas en tamaños grandes.
3.5 Truncado y ajuste correctos (`numberOfLines`, `adjustsFontSizeToFit`, sin cortar datos críticos).

### 4. Layout y espaciado (10 %)

4.1 Escala de espaciado respetada (4/8/12/16/20/24/32/44); paddings y gaps consistentes.
4.2 Layout seguro: safe areas, sin solapamientos, FAB sobre la lista, tab bar con inset.
4.3 Adaptación a 320 px y a tablet/web (ancho máximo de contenido, tarjetas que no se estiran).
4.4 Teclado y scroll correctos (`keyboardShouldPersistTaps`, formularios con scroll).
4.5 Densidad adecuada para mostrador: lo clave visible sin scroll excesivo.

### 5. Componentes y estados (15 %)

5.1 Se reutilizan átomos/moléculas existentes en lugar de estilos ad hoc.
5.2 Estados completos: pressed, disabled, loading, error, vacío, seleccionado.
5.3 Variantes consistentes (botones, badges, tarjetas) entre pantallas.
5.4 Feedback inmediato de acciones (banner/aviso y cambio de estado).
5.5 Prevención y recuperación de errores (confirmación en destructivos, deshacer).
5.6 Deuda visual acotada: hardcodes, estilos duplicados y tokens definidos sin aplicar.

### 6. Accesibilidad (15 %)

6.1 Contraste AA en todo el texto (ver salida del script).
6.2 Controles interactivos con rol y etiqueta accesible (`Button`, `IconButton`, `Pressable`, `Card`, `Switch`, `Input`).
6.3 Objetivos táctiles ≥ 44×44 o `hitSlop` equivalente.
6.4 Estado seleccionado/deshabilitado anunciado (`accessibilityState`).
6.5 Sin dependencia exclusiva del color; textos legibles y no truncados en exceso.
6.6 Modales y avisos con semántica (`accessibilityViewIsModal`, `role="alert"`).

### 7. UX de tareas clave (15 %)

7.1 **Alta de cliente**: solo nombre, apellido y teléfono opcional; validación clara; pocos toques; el teléfono vacío no bloquea.
7.2 **Asignar/renovar/cambiar plan**: plan con precio y duración visible; fechas resultantes antes de confirmar; modo (nueva/renovación/cambio) explícito.
7.3 **Asistencia**: entrar/salir en un toque tras encontrar al socio; "Dentro" visible; una visita por cliente y día; deshacer con confirmación.
7.4 **Búsqueda y filtros**: resultados inmediatos, tolerantes a acentos/mayúsculas/teléfono; filtros visibles y limpiables.
7.5 **Panel**: asistencias de hoy, socios vigentes, por vencer, sin plan, ingresos y vencimientos accionables en el primer vistazo.
7.6 **Navegación**: tareas clave a ≤ 2 niveles; tabs claras; volver predecible.

### 8. Referencias de mercado (5 %)

8.1 Paridad con la tabla de patrones esperados de `market-references.md`.
8.2 No se copian anti-patrones (sobrecarga, confirmaciones innecesarias, iconos sin etiqueta, menús profundos).

## Severidades

| Severidad | Definición |
| --- | --- |
| **Crítica** | Impide completar una tarea, rompe una pantalla o incumple contraste < 3:1 en texto; dato incorrecto. |
| **Alta** | Incumple AA (4.5:1) en texto normal; falta etiqueta/rol en un control principal; objetivo táctil crítico < 44 sin mitigación; inconsistencia visible de marca; fricción grave en tarea de mostrador. |
| **Media** | Deuda de tokens (hardcode, `fontSize`, tokens sin aplicar); mejora perceptible de jerarquía o estado; etiqueta faltante en campo de formulario; riesgo preventivo. |
| **Baja** | Pulido, consistencia menor, textos o estilos de bajo impacto. |

## Campos de cada hallazgo

| Campo | Descripción |
| --- | --- |
| ID | `A-01`, `A-02`, ... |
| Severidad | Crítica / Alta / Media / Baja |
| Dimensión | 1–8 |
| Evidencia | `archivo:línea`, salida del script o pantalla observada |
| Descripción | Qué ocurre y por qué importa |
| Recomendación | Cambio concreto, sin implementarlo en la auditoría |
| Esfuerzo | S (< 1 h) · M (1–4 h) · L (> 4 h) |
| Referencia | Brand book § / mercado |

## Reglas de evidencia

- El script puede dar falsos positivos; confirma siempre en el código antes de reportar.
- Agrupa hallazgos de la misma causa (por ejemplo, todos los `Input` sin `accessibilityLabel` en un solo hallazgo con varias ubicaciones).
- No reportes como hallazgo algo que el brand book define intencionalmente (modo oscuro único, una visita por día, formulario de cliente de tres campos).
- En la revisión visual anota tamaño de ventana o dispositivo y la pantalla observada.
- Si un criterio no se pudo evaluar, dilo explícitamente.

## Checklist de revisión visual (cuando hay navegador)

- [ ] Inicio: jerarquía del saludo, tarjeta héroe, gráfico de 7 días, métricas, acciones rápidas.
- [ ] Clientes: búsqueda, filtros, tarjetas, estado de membresía legible, FAB.
- [ ] Asistencia: métricas, búsqueda, acciones Entrar/Salir/deshacer, banner, movimientos del día.
- [ ] Planes: tarjetas con precio/duración, planes inactivos, acción de edición.
- [ ] Perfil del cliente: membresía, progreso, historial, datos personales, acciones.
- [ ] Formularios: cliente (3 campos), plan (chips de duración, color, switch).
- [ ] Membresía: selección de plan, resumen de fechas y confirmación.
- [ ] Estados: carga, error, vacío y confirmaciones.
- [ ] Tamaño: comportamiento a ancho de móvil y de tablet/escritorio.
