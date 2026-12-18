# Referencias de mercado (lista curada)

Benchmark de apps de gestión de gimnasios y de fitness/entrenamiento para comparar decisiones de diseño y UX de GymControl. La lista es de consulta: la auditoría **no depende de internet**. Las apps se usan como referencia de patrones, no para copiar interfaces.

## A. Gestión de gimnasios y recepción

| App | Qué observar | Patrón aplicable a GymControl | Qué evitar |
| --- | --- | --- | --- |
| **Mindbody (Biz)** · https://www.mindbodyonline.com/business | Agenda, check-in, perfiles de socios, pagos y estado de membresía en la ficha. | Estado de membresía visible en la lista y en el perfil; check-in desde búsqueda; renovaciones accionables. | Flujos con muchos pasos para una acción diaria; información repartida en varias pantallas. |
| **ABC Glofox** (Member y staff) · https://www.glofox.com/features/custom-branded-app/ · https://support.glofox.com/hc/en-us/articles/54406173004692-Introducing-the-refreshed-Glofox-Member-App | Home como hub con saludo personalizado, accesos a check-in y membresía; marca del estudio prominente; navegación inferior con pocas secciones. | Marca consistente en toda la app; navegación plana de 4 tabs; accesos rápidos a las tareas del día. | Depender de menús "Más" o de jerarquías profundas para lo frecuente. |
| **Virtuagym** · https://www.virtuagym.com/ | Catálogo de planes con precio/duración claros, estado de miembros y seguimiento. | Planes legibles de un vistazo (precio + duración + socios activos); alertas de vencimiento. | Sobrecarga de módulos y métricas que no se usan en el mostrador. |
| **Zen Planner** · https://www.zenplanner.com/ | Gestión de socios, renovaciones y asistencia; tareas del día. | "Próximos vencimientos" accionables desde el panel; historial de membresías por socio. | Formularios largos para registrar a un socio nuevo. |
| **PushPress** · https://www.pushpress.com/ | Check-in rápido y operación diaria sin fricción. | Búsqueda inmediata + acción de un toque; feedback visible tras cada registro. | Confirmaciones innecesarias en acciones reversibles. |
| **Wodify** · https://www.wodify.com/ | Roster y asistencia por clase; estado de miembros. | Lista de presentes clara, con hora de entrada y estado "Dentro". | Depender de tablas densas en pantallas pequeñas. |
| **TeamUp** · https://www.teamup.com/ | Asistencia y listas de participantes; claridad de estado. | Listas limpias con estado y acción principal a la derecha. | Iconos sin etiqueta para acciones críticas. |
| **Pulley (template de gestión)** · https://migambiglobal.com/flutterflow/pulley-gym-app-and-management | Panel de dueño: "live floor", renovaciones, heatmap de asistencia, ingresos. | Panel con presencia en vivo, vencimientos y métricas del negocio; gráfico semanal de asistencias. | Exceso de widgets y gráficos que no caben en un móvil. |

## B. Fitness y entrenamiento (referencia visual y de datos)

| App | Qué observar | Patrón aplicable a GymControl | Qué evitar |
| --- | --- | --- | --- |
| **Hevy** · https://www.hevyapp.com/ | Tema oscuro, números grandes y legibles, acento de color controlado, registro rápido. | Números en Bebas para métricas y precios; acento volt escaso; acciones de registro a un toque. | Densidad excesiva de datos en la pantalla principal. |
| **Strong** · https://www.strong.app/ | Jerarquía tipográfica clara y foco en la tarea de registro. | Jerarquía `display`/`heading`/`body`; pantallas con una acción principal evidente. | Controles pequeños sin área táctil suficiente. |
| **Fitbod** · https://fitbod.me/ | Métricas y progreso con tarjetas claras. | Tarjetas de métricas (`StatCard`) con etiqueta, valor y pista. | Gráficos decorativos sin lectura rápida. |
| **Nike Training Club** · https://www.nike.com/training/app | Identidad fuerte, títulos condensados, contraste alto. | Tipografía display con carácter y contraste alto en fondo oscuro. | Animaciones que retrasan la acción. |
| **Apple Fitness+** · https://www.apple.com/apple-fitness-plus/ | Consistencia de marca, tarjetas limpias y espaciado generoso. | Consistencia de radios, bordes y espaciado entre pantallas. | Estética clara que no encaja con el modo oscuro de GymControl. |
| **Strava** · https://www.strava.com/ | Énfasis en actividad y comparativas (hoy vs. ayer, semana). | Delta de asistencias vs. ayer y gráfico de 7 días en el panel. | Gamificación que distraiga de la operación del gimnasio. |

## Patrones esperados (tabla de evaluación)

| # | Patrón de mercado | Cómo verificarlo en GymControl | Dimensión |
| --- | --- | --- | --- |
| 1 | Check-in en 1–2 toques | Buscar socio → "Entrar" (un toque); estado "Dentro" inmediato. | 7 |
| 2 | Estado de membresía visible en la lista | `ClienteCard` muestra badge (Activo / Vence en X d / Sin plan) y detalle con plan y fecha. | 7 |
| 3 | Presencia en vivo | Contador "En el gimnasio" y lista "En el gimnasio ahora" en Inicio; métrica en Asistencia. | 7 |
| 4 | Vencimientos accionables | Panel "Próximos vencimientos" con días restantes y acceso al perfil; filtro "Por vencer". | 7 |
| 5 | Renovación clara | `MembresiaSelector` muestra modo (nueva/renovación/cambio), fechas resultantes y precio antes de confirmar. | 7 |
| 6 | Búsqueda inmediata y tolerante | Búsqueda sin acentos ni mayúsculas, por nombre o teléfono; filtros limpiables. | 7 |
| 7 | Feedback inmediato y recuperación | Banner tras la acción; "Deshacer" en asistencia; confirmación en destructivos. | 5 / 7 |
| 8 | Marca consistente en todos los puntos | Tokens, tipografía, iconografía y tono aplicados en todas las pantallas. | 1 |
| 9 | Navegación plana | 4 tabs; tareas clave a ≤ 2 niveles (lista → perfil → acción). | 7 |
| 10 | Datos del negocio en el primer vistazo | Inicio con asistencias, vigentes, por vencer, sin plan, ingresos y presentes. | 7 |

## Anti-patrones a marcar siempre

- Acciones frecuentes escondidas en menús o con iconos sin etiqueta.
- Confirmaciones innecesarias en acciones reversibles o, al contrario, destructivos sin confirmación.
- Estados que dependen solo del color.
- Texto pequeño con contraste insuficiente.
- Controles táctiles por debajo de 44×44 sin `hitSlop`.
- Formularios largos para datos que no se necesitan en el mostrador.
- Inconsistencia de componentes entre pantallas (tarjetas, botones, badges distintos para lo mismo).
- Información clave (vencimiento, estado, importe) fuera del primer vistazo.
