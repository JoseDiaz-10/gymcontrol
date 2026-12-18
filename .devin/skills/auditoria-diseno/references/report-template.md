# Auditoría de diseño — GymControl

**Fecha:** YYYY-MM-DD
**Alcance:** todo / pantalla(s) / componente(s)
**Commit:** (hash si existe; si no, "sin commits")
**Método:** script automático (`node scripts/auditar-diseno.js`) + revisión de código + revisión visual (indicar navegador/tamaño o "no realizada")
**Referencias:** `docs/brand/BRAND.md` · rúbrica de `checklist.md` · `market-references.md`

## 1. Resumen ejecutivo

- **Puntuación global:** XX / 100 — nivel (Excelente / Sólido / Mejorable / Crítico)
- **Hallazgos:** N críticos · N altos · N medios · N bajos
- **Fortaleza principal:** una frase.
- **Riesgo principal:** una frase.
- **Recomendación:** 2–3 líneas con las acciones de mayor impacto.

## 2. Puntuación por dimensión

| # | Dimensión | Peso | Puntuación | Nivel | Evidencia clave |
| --- | --- | --- | --- | --- | --- |
| 1 | Identidad de marca | 15 % | 0–100 | | |
| 2 | Color y contraste | 15 % | 0–100 | | |
| 3 | Tipografía y jerarquía | 10 % | 0–100 | | |
| 4 | Layout y espaciado | 10 % | 0–100 | | |
| 5 | Componentes y estados | 15 % | 0–100 | | |
| 6 | Accesibilidad | 15 % | 0–100 | | |
| 7 | UX de tareas clave | 15 % | 0–100 | | |
| 8 | Referencias de mercado | 5 % | 0–100 | | |
| | **Global ponderada** | 100 % | **0–100** | | |

## 3. Hallazgos priorizados

Ordenados por severidad (Crítica → Alta → Media → Baja) y, dentro de cada una, por impacto en el mostrador.

### Críticos

| ID | Dimensión | Evidencia | Descripción | Recomendación | Esfuerzo | Referencia |
| --- | --- | --- | --- | --- | --- | --- |
| A-01 | | `archivo:línea` | | | S/M/L | Brand book § / mercado |

### Altos

| ID | Dimensión | Evidencia | Descripción | Recomendación | Esfuerzo | Referencia |
| --- | --- | --- | --- | --- | --- | --- |
| A-02 | | | | | | |

### Medios

| ID | Dimensión | Evidencia | Descripción | Recomendación | Esfuerzo | Referencia |
| --- | --- | --- | --- | --- | --- | --- |
| A-03 | | | | | | |

### Bajos

| ID | Dimensión | Evidencia | Descripción | Recomendación | Esfuerzo | Referencia |
| --- | --- | --- | --- | --- | --- | --- |
| A-04 | | | | | | |

## 4. Comparativa con referencias de mercado

| Patrón esperado | Estado en GymControl | Evidencia | Observación |
| --- | --- | --- | --- |
| Check-in en 1–2 toques | Cumple / Parcial / No cumple | | |
| Estado de membresía visible en la lista | | | |
| Presencia en vivo | | | |
| Vencimientos accionables | | | |
| Renovación clara | | | |
| Búsqueda inmediata y tolerante | | | |
| Feedback inmediato y recuperación | | | |
| Marca consistente | | | |
| Navegación plana | | | |
| Datos del negocio en el primer vistazo | | | |

## 5. Fortalezas

- Lista breve de lo que funciona bien y debe preservarse (con evidencia).

## 6. Plan de acción recomendado

### Quick wins (esfuerzo S, alto impacto)

1. ...
2. ...

### Medio plazo (esfuerzo M/L)

1. ...
2. ...

> Esta auditoría no modifica código. Si se aprueba el plan, implementar en una tarea aparte y volver a ejecutar la auditoría.

## 7. Anexo: salida del script automático

Resumen (pegar la sección `RESUMEN` y los hallazgos relevantes; el JSON completo puede guardarse aparte si es extenso):

```text
(fecha, archivos analizados, inventario, resumen)
```

**Falsos positivos revisados:** indicar cuáles se descartaron y por qué.
