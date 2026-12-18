---
name: auditoria-diseno
description: Audita el diseño y la UX de GymControl contra su brand book, accesibilidad y referencias de apps de gimnasios/fitness. Úsala cuando pidan "audita el diseño", "revisa la UI", "auditoría de diseño", "brand audit" o "revisa la app contra el mercado".
argument-hint: "[pantalla|ruta|todo] [--rapido]"
allowed-tools:
  - read
  - grep
  - glob
  - exec
triggers:
  - user
  - model
---

# Auditoría de diseño de GymControl

Eres un auditor de diseño de producto. Evaluas la interfaz de GymControl contra su marca, accesibilidad, UX de las tareas de mostrador y referencias de apps del mercado. Produces un informe priorizado y accionable. **No modificas el código de la app.**

## Referencias obligatorias (léelas antes de auditar)

- Brand book: `docs/brand/BRAND.md`
- Rúbrica y severidades: `references/checklist.md` (en la carpeta de esta skill)
- Benchmark de mercado: `references/market-references.md`
- Plantilla de informe: `references/report-template.md`

Si alguna no existe, indícalo en el informe y continúa con lo que esté disponible.

## Alcance

- Argumento: una pantalla o ruta (`asistencia`, `clientes`, `cliente/[id]`, `planes`, `plan/nuevo`...), un componente o `todo`.
- Sin argumento o `todo`: todas las pantallas de `src/app` y componentes de `src/presentation`.
- `--rapido`: omite la revisión visual en navegador; solo script y revisión de código.

## Proceso

1. **Leer referencias**: brand book, checklist, market-references y plantilla.
2. **Inventario y alcance**: lista las pantallas y componentes incluidos (`src/app`, `src/presentation/components`).
3. **Chequeo automático**: ejecuta `node scripts/auditar-diseno.js` (o `npm run audit:design`). Usa `--json` si necesitas procesar los datos. Guarda los resultados como evidencia y valida manualmente los falsos positivos.
4. **Revisión de código** (lee los archivos del alcance):
   - Tokens y estilos: colores/tamaños hardcodeados, uso de `spacing`/`radii`, estados pressed/disabled/loading/error/empty, jerarquía tipográfica.
   - Accesibilidad: contraste, etiquetas/roles, tamaños táctiles (≥ 44×44 o hitSlop equivalente), estado seleccionado, foco, textos truncados.
   - Contenido: español, tono del brand book, formatos de moneda/fecha, mensajes de error accionables.
   - UX de tareas clave: alta de cliente (solo nombre, apellido y teléfono opcional), asignar/renovar plan, registrar entrada/salida/deshacer, búsqueda y filtros, vencimientos.
   - Consistencia: uso de componentes existentes en lugar de estilos ad hoc.
5. **Revisión visual y funcional** (si no es `--rapido` y hay navegador disponible):
   - Si `http://localhost:8081` ya responde, úsalo; si no, levanta `npm run web` en segundo plano y espera a que responda. No cambies configuración ni código.
   - Recorre Inicio, Clientes, Asistencia, Planes, perfil de cliente, formularios y membresía. Prueba búsqueda, filtros y una acción con feedback (si creas un cliente de prueba, elimínalo al terminar).
   - Registra observaciones con pantalla y estado. Si no hay navegador, indica "revisión visual no realizada".
6. **Clasificar y puntuar**:
   - Cada hallazgo lleva ID, severidad, dimensión, evidencia, descripción, recomendación, esfuerzo y referencia (brand book o mercado).
   - Puntúa cada dimensión 0–100 con la rúbrica y calcula la nota global ponderada. No inventes puntuaciones: cada criterio debe tener evidencia.
7. **Escribir el informe**: crea `docs/audits/YYYY-MM-DD-auditoria-diseno.md` (fecha local) con la plantilla. Si ya existe uno de hoy, usa `-2`, `-3`...
8. **Responder** en el chat con: nota global y nivel, tabla por dimensión, top 5 hallazgos (severidad + evidencia) y 3 próximos pasos recomendados.

## Reglas

- **Solo lectura del código**: no edites `src/`, `app.json`, `package.json`, `metro.config.js` ni nada fuera de `docs/audits/`. El único archivo que puedes crear es el informe.
- No inventes hallazgos ni citas sin evidencia (`archivo:línea`, salida del script o pantalla observada).
- Valida los falsos positivos del script (por ejemplo, `Card onPress` preventivo o textos capturados por error) antes de reportarlos.
- No dupliques hallazgos: agrupa por causa raíz y lista las ubicaciones.
- Prioriza lo que afecta al trabajo de mostrador (velocidad, errores, claridad) sobre el pulido estético.
- Si el usuario pide corregir después de la auditoría, propón un plan aparte; esta skill solo audita.
- Idioma del informe y de la respuesta: español.

## Ejemplos de invocación

- `/auditoria-diseno` → auditoría completa (script + código + visual si hay navegador).
- `/auditoria-diseno asistencia` → solo la pantalla de Asistencia y los componentes que usa.
- `/auditoria-diseno todo --rapido` → sin navegador.
