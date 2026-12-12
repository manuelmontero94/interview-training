# SPEC 03 — Banco de preguntas: Gestor de proyectos informáticos (INEC 246-2026)

> **Estado:** Borrador
> **Depende de:** SPEC 01, SPEC 02
> **Fecha:** 2026-12-12
> **Objetivo:** Añadir un banco bilingüe de 45 preguntas, con más peso en gestión, para practicar el Concurso Mixto N° 246-2026 del INEC.

## Alcance

**Dentro:**

- Un banco nuevo en `data/jobs/inec-gestor-proyectos-informaticos.json`, registrado en `lib/quiz/banks.ts`.
- Fuente: páginas del concurso 246-2026 en https://stinecdtiprod01.blob.core.windows.net/inec/admin.inec.cr/2026-10/adReHumCONCURSOSMIXTOSN245al247.pdf
- 45 preguntas en inglés y español: 15 `beginner`, 15 `intermediate`, 15 `advanced`.
- 27 de gestión (60 %) y 18 técnicas (40 %).
- Los 4 tipos: `concept`, `code` (C# o SQL), `scenario` y `behavioral`.

**Fuera de alcance (para specs futuras):**

- Los concursos 245-2026 y 247-2026 del mismo PDF.
- Normativa del sector público costarricense: la oferta no la pide.
- Imitar el formato de la prueba oficial: el PDF no lo describe.
- Cambios de UI o de funcionamiento del quiz.

## Modelo de datos

No hay estructuras nuevas. Usa `JobBank` con `LocalizedText` de SPEC 02.

| Campo | Valor |
| --- | --- |
| `slug` | `inec-gestor-proyectos-informaticos` |
| `title` | `{ "en": "IT Project Manager", "es": "Gestor de proyectos informáticos" }` |
| `company` | `INEC` |
| `location` | `Costa Rica` |
| `sourceUrl` | El PDF de arriba |
| `generatedAt` | Fecha en que se escriba el banco |

Temas y reparto:

| `Topic.id` | Etiqueta (es) | Beg. | Int. | Adv. | Total |
| --- | --- | --- | --- | --- | --- |
| `team-leadership` | Liderazgo y coordinación de equipos | 3 | 3 | 2 | 8 |
| `project-management` | Gestión de proyectos ágil y tradicional | 3 | 3 | 4 | 10 |
| `risk-decisions` | Riesgos, decisiones e impedimentos | 3 | 3 | 3 | 9 |
| `dotnet-architecture` | .NET 8+, arquitecturas y Web APIs | 2 | 2 | 2 | 6 |
| `android-uiux` | Android y UI/UX | 1 | 1 | 1 | 3 |
| `databases` | SQL Server y PostgreSQL | 1 | 1 | 1 | 3 |
| `devops-security` | Git, Azure DevOps y seguridad | 2 | 2 | 2 | 6 |

Los tres primeros son de gestión; los cuatro restantes, técnicos.

Convenciones:

- `id` con la forma `<tema>-NNN`.
- El contenido de `code` no lleva comentarios ni textos en un idioma concreto, porque no se traduce.
- Cada `why` empieza con "Correct." / "Incorrect." y "Correcto." / "Incorrecto.".

## Plan de implementación

1. Crear el JSON con metadatos, los 7 temas y las 15 preguntas `beginner`. Registrarlo en `banks.ts`. Verificar: `npm run build` pasa y `/` muestra la tarjeta del INEC.
2. Añadir las 15 preguntas `intermediate`. Verificar: build pasa.
3. Añadir las 15 preguntas `advanced`. Verificar: build pasa y el reparto coincide con la tabla.
4. Actualizar la lista de bancos en `CLAUDE.md` y `README.md`. Verificar: ambos mencionan el banco del INEC.

## Criterios de aceptación

- [ ] `npm run build`, `npm run lint` y `npx tsc --noEmit` pasan sin errores.
- [ ] `/` muestra la oferta de Sumo Logic y la del INEC, la segunda con 45 preguntas y 7 temas.
- [ ] `/practice/inec-gestor-proyectos-informaticos/` permite completar una sesión hasta el resumen.
- [ ] Hay 15 preguntas por dificultad y el reparto por tema coincide con la tabla.
- [ ] Todos los campos traducibles tienen `en` y `es`.
- [ ] Hay al menos una pregunta `code`, `scenario` y `behavioral` por dificultad.
- [ ] Cada pregunta tiene 4 opciones, una sola correcta, `why` en cada opción y `explanation`.

## Decisiones

- **Sí:** 45 preguntas, igual que el banco actual. Lo eligió el usuario.
- **Sí:** 60 % gestión. El puesto es de gestor.
- **Sí:** bilingüe. La oferta está en español, pero se quiere todo en ambos idiomas.
- **Sí:** 7 temas derivados de las viñetas de la oferta.
- **Sí:** `location` es solo "Costa Rica". El PDF indica la unidad, no la ciudad.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Preguntas con respuesta incorrecta o ambigua | Cada opción lleva `why`; revisar el diff de cada paso. |
| La prueba real del INEC tiene otro formato o temas | El banco es práctica basada en los requisitos publicados, no una réplica. |
| Enfoques de gestión opinables | Las preguntas de escenario deben tener una respuesta defendible según Scrum Guide o PMBOK. |

## Lo que **no** entra en este spec

- Otros concursos del PDF.
- Normativa del sector público.
- Cambios de UI o de lógica.

Cada uno, si llega, va en su propia spec.
