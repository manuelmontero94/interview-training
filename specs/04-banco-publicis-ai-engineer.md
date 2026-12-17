# SPEC 04 — Banco de preguntas: AI Engineer (Publicis Re:Sources)

> **Estado:** Implementada
> **Depende de:** SPEC 01, SPEC 02
> **Fecha:** 2026-12-17
> **Objetivo:** Añadir un banco bilingüe de 60 preguntas verificadas contra documentación oficial para practicar la oferta de AI Engineer de Publicis Re:Sources.

## Por qué esta spec

El usuario quiere aprender con este banco, no solo repasar. Una respuesta incorrecta enseña un concepto erróneo. Por eso cada tanda de preguntas pasa por una revisión separada contra fuentes oficiales antes de darse por buena.

## Alcance

**Dentro:**

- Un banco nuevo en `data/jobs/publicis-resources-ai-engineer.json`, registrado en `lib/quiz/banks.ts`.
- Fuente: el texto de la oferta (Qualifications y Preferred Qualifications) pegado por el usuario.
- 60 preguntas en inglés y español: 20 `beginner`, 20 `intermediate`, 20 `advanced`.
- 10 temas, con más peso en IA (ver tabla).
- Los 4 tipos: `concept`, `code`, `scenario` y `behavioral`.
- Las preguntas `code` usan solo TypeScript/React, SQL y YAML/Dockerfile.
- Python, pandas, scikit-learn, PyTorch y TensorFlow se preguntan como `concept` o `scenario`, sin bloque de código.
- Unas 10 preguntas `behavioral` (problem-solving, debugging en producción, trade-offs, trabajo en equipo).
- Una pasada de verificación contra documentación oficial por cada tanda.

**Fuera de alcance (para specs futuras):**

- Preguntas `code` en Python.
- Un campo de fuente o referencia por pregunta en el JSON o en la UI.
- Calificaciones sin contenido evaluable: título universitario, años de experiencia y "Fluent in English".
- Cambios de UI o de funcionamiento del quiz.
- Ampliar los bancos existentes.

## Modelo de datos

No hay estructuras nuevas. Usa `JobBank` con `LocalizedText` de SPEC 02.

| Campo | Valor |
| --- | --- |
| `slug` | `publicis-resources-ai-engineer` |
| `title` | `{ "en": "AI Engineer", "es": "Ingeniero(a) de IA" }` |
| `company` | `Publicis Re:Sources` |
| `location` | `Hybrid` |
| `sourceUrl` | Sin valor: la oferta llegó como texto pegado. |
| `generatedAt` | Fecha en que se escriba el banco |

Temas y reparto:

| `Topic.id` | Etiqueta (es) | Beg. | Int. | Adv. | Total |
| --- | --- | --- | --- | --- | --- |
| `ml-frameworks` | Machine learning (TensorFlow, PyTorch, scikit-learn) | 3 | 3 | 2 | 8 |
| `genai-llm` | LLMs, embeddings e IA generativa en producción | 2 | 3 | 3 | 8 |
| `mlops` | MLOps: ciclo de vida, monitoreo y versionado de modelos | 2 | 2 | 2 | 6 |
| `python-backend` | Python y backend (Node.js, Java, .NET, Go) | 2 | 2 | 2 | 6 |
| `frontend-apis` | Front-end (React) y APIs REST | 2 | 2 | 2 | 6 |
| `data-pipelines` | ETL, Databricks, data warehouses y BI | 2 | 2 | 2 | 6 |
| `databases` | Bases de datos SQL y NoSQL | 2 | 1 | 2 | 5 |
| `cloud-containers` | Cloud (AWS, Azure, GCP), Docker y Kubernetes | 2 | 2 | 2 | 6 |
| `cicd-devops` | CI/CD y prácticas DevOps | 1 | 2 | 1 | 4 |
| `microservices` | Arquitectura de microservicios | 2 | 1 | 2 | 5 |
| | **Total** | **20** | **20** | **20** | **60** |

Convenciones:

- `id` con la forma `<tema>-NNN`.
- El contenido de `code` no lleva comentarios ni textos en un idioma concreto, porque no se traduce.
- Las preguntas `code` solo aparecen en `frontend-apis` (TS/React), `databases` y `data-pipelines` (SQL), y `cloud-containers` y `cicd-devops` (YAML/Dockerfile).
- Cada `why` empieza con "Correct." / "Incorrect." y "Correcto." / "Incorrecto.".

## Reglas de verificación

Se aplican a cada pregunta en la pasada de revisión de cada tanda:

1. La respuesta correcta se contrasta con documentación oficial: docs de Python, PyTorch, TensorFlow, scikit-learn, React, MDN, RFC 9110 (HTTP), PostgreSQL, MongoDB, AWS/Azure/GCP, Docker, Kubernetes, Databricks, MLflow, GitHub Actions, o el paper original cuando aplique (p. ej. Transformer).
2. Hay exactamente una opción defendible. Cada distractor es incorrecto por una razón concreta, y su `why` la explica.
3. No hay "todas las anteriores", "ninguna de las anteriores" ni dobles negaciones.
4. No hay afirmaciones que dependan de una versión concreta o de precios. Si hacen falta, la pregunta nombra la versión.
5. Las `behavioral` y `scenario` tienen una respuesta defendible por una práctica reconocida, no por gusto personal.
6. La traducción `es` dice lo mismo que la `en`: mismo número de opciones, mismo orden, mismo sentido.
7. Si una pregunta no se puede confirmar con una fuente, se reescribe o se reemplaza por otra del mismo tema y dificultad.

El resultado de la pasada se reporta en la revisión del paso: preguntas corregidas, reemplazadas y fuente usada para cada cambio.

## Plan de implementación

1. Crear el JSON con metadatos, los 10 temas y las 20 preguntas `beginner`. Registrarlo en `lib/quiz/banks.ts`. Verificar: `npm run build` pasa y `/` muestra la tarjeta de Publicis Re:Sources.
2. Pasada de verificación de las 20 `beginner` según las reglas de arriba. Verificar: build pasa y el reporte de cambios está en la revisión del paso.
3. Añadir las 20 preguntas `intermediate`. Verificar: build pasa.
4. Pasada de verificación de las 20 `intermediate`. Verificar: build pasa y hay reporte de cambios.
5. Añadir las 20 preguntas `advanced`. Verificar: build pasa y el reparto coincide con la tabla.
6. Pasada de verificación de las 20 `advanced`. Verificar: build pasa y hay reporte de cambios.
7. Actualizar la lista de bancos en `CLAUDE.md` y `README.md`. Verificar: ambos mencionan el banco de Publicis Re:Sources.

## Criterios de aceptación

- [ ] `npm run build`, `npm run lint` y `npx tsc --noEmit` pasan sin errores.
- [ ] `/` muestra tres ofertas; la de Publicis Re:Sources con 60 preguntas y 10 temas.
- [ ] `/practice/publicis-resources-ai-engineer/` permite completar una sesión hasta el resumen.
- [ ] Hay 20 preguntas por dificultad y el reparto por tema coincide con la tabla.
- [ ] Todos los campos traducibles tienen `en` y `es`.
- [ ] Hay al menos una pregunta `code`, `scenario` y `behavioral` por dificultad.
- [ ] Hay entre 8 y 12 preguntas `behavioral`.
- [ ] Ninguna pregunta `code` está en Python; todas usan TS/React, SQL, YAML o Dockerfile.
- [ ] Cada pregunta tiene 4 opciones, una sola correcta, `why` en cada opción y `explanation`.
- [ ] Las tres pasadas de verificación se hicieron y cada una reportó sus cambios.

## Decisiones

- **Sí:** 60 preguntas (20/20/20). Es el máximo pedido y la oferta cubre muchas áreas.
- **No:** 45 preguntas como los otros bancos. Dejaba temas con 2 preguntas.
- **Sí:** 10 temas con peso a IA (ML, GenAI y MLOps suman 22). El puesto es de AI Engineer.
- **Sí:** verificación con fuentes oficiales en una pasada separada por tanda. El usuario no quiere aprender conceptos erróneos.
- **No:** guardar el enlace de la fuente en el JSON. Cambiaría el modelo de datos; queda para otra spec.
- **Sí:** `code` en TS/React, SQL y YAML/Dockerfile. Lo eligió el usuario.
- **No:** `code` en Python. Python se cubre con `concept` y `scenario`, por elección del usuario.
- **Sí:** balance entre técnicas y `behavioral`, con unas 10 `behavioral`. El usuario pidió un balance de ambos escenarios.
- **Sí:** metadatos "AI Engineer", "Publicis Re:Sources", "Hybrid", sin `sourceUrl`. Los dio el usuario; la oferta no trae enlace.
- **No:** preguntas sobre título, años de experiencia o inglés. No son conocimiento evaluable.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Respuesta incorrecta o ambigua que enseña un concepto erróneo | Pasada de verificación con fuentes por tanda; reemplazar lo que no se pueda confirmar. |
| Temas de IA que cambian rápido (LLMs, APIs de proveedores) | Preguntar por conceptos estables (embeddings, RAG, evaluación, temperatura) y no por productos o versiones. |
| Diferencias entre AWS, Azure y GCP | Preguntar por conceptos comunes o nombrar el proveedor en el enunciado. |
| Traducción que cambia el sentido | La regla 6 revisa que `es` y `en` digan lo mismo. |

## Lo que **no** entra en este spec

- Preguntas `code` en Python.
- Campo de fuente por pregunta.
- Cambios de UI o de lógica.
- Cambios en los bancos existentes.

Cada uno, si llega, va en su propia spec.
