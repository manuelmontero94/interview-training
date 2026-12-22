# SPEC 05 — Preparación para la entrevista técnica (Publicis Re:Sources, etapa 2)

> **Estado:** Aprobada
> **Depende de:** SPEC 01, SPEC 02, SPEC 04
> **Fecha:** 2026-12-21
> **Objetivo:** Crear una guía de estudio con práctica y un banco de 36 preguntas nuevas para preparar en 2 días la entrevista técnica de AI Engineer de Publicis Re:Sources.

## Por qué esta spec

La etapa 2 es técnica y puede incluir live coding, diseño de sistemas y preguntas orales. El banco de SPEC 04 solo practica opción múltiple. El usuario quiere además descubrir conceptos que todavía no conoce. Dispone de 2 días con 6 horas o más por día.

## Alcance

**Dentro:**

- Una guía en `docs/guia-publicis-etapa-2/`, en español, con términos y respuestas modelo en inglés.
- Un banco nuevo en `data/jobs/publicis-resources-ai-engineer-tecnica.json`, registrado en `lib/quiz/banks.ts`.
- Seis temas, todos obligatorios:
  1. Funcionalidades de IA en aplicaciones de producción.
  2. Databricks, data warehouses y herramientas de BI.
  3. MLOps: ciclo de vida, monitoreo y versionado de modelos.
  4. LLMs, embeddings e IA generativa.
  5. Arquitectura de microservicios.
  6. Plataformas analíticas e intensivas en datos.
- 12 ejercicios de live coding con solución: 5 en Python, 4 en SQL y 3 en TypeScript/Node.
- 3 casos de diseño de sistemas con solución modelo.
- 2 simulacros de entrevista.

**Fuera de alcance (para specs futuras):**

- Cambios de UI o de lógica del quiz.
- Mostrar la guía dentro de la app.
- Un modo de respuesta abierta o un editor de código.
- Modificar las 60 preguntas de SPEC 04.

## Guía de estudio

| Archivo | Contenido |
| --- | --- |
| `00-plan.md` | Plan por bloques de los 2 días (6 horas cada uno), diagnóstico inicial y lista de repaso final. |
| `01-llms-y-funcionalidades-ia.md` | Temas 1 y 4. |
| `02-mlops.md` | Tema 3. |
| `03-datos-y-analitica.md` | Temas 2 y 6. |
| `04-microservicios.md` | Tema 5. |
| `05-live-coding.md` | Los 12 ejercicios. |
| `06-diseno-de-sistemas.md` | Un método para responder y los 3 casos. |
| `07-simulacros.md` | Los 2 simulacros y cómo autoevaluarse. |

El **diagnóstico** es una lista de conceptos por tema. El usuario marca "lo explico", "me suena" o "no lo conozco". Cada concepto enlaza a la sección que lo explica.

Cada archivo de tema (`01` a `04`) tiene, por tema:

- Conceptos, ordenados de más a menos probable en la entrevista. El orden es una estimación basada en la oferta.
- Un ejemplo de aplicación real. Si nombra una empresa o un caso público, incluye el enlace a la fuente. Si es inventado, lo dice.
- Errores comunes y trade-offs.
- Preguntas orales probables, cada una con una respuesta modelo corta en inglés.
- Enlaces a la documentación oficial usada.

Cada ejercicio de live coding tiene enunciado en inglés, pistas, solución, explicación en español y preguntas de seguimiento. La solución va oculta en un bloque `<details>`. Los ejercicios corren sin claves de API: las llamadas a un LLM o a un servicio externo se simulan.

Cada caso de diseño tiene enunciado en inglés, preguntas de aclaración, arquitectura, trade-offs, fallos posibles y métricas.

## Modelo de datos

No hay estructuras nuevas. El banco usa `JobBank` con `LocalizedText` de SPEC 02.

| Campo | Valor |
| --- | --- |
| `slug` | `publicis-resources-ai-engineer-tecnica` |
| `title` | `{ "en": "AI Engineer: technical interview", "es": "Ingeniero(a) de IA: entrevista técnica" }` |
| `company` | `Publicis Re:Sources` |
| `location` | `Hybrid` |
| `sourceUrl` | Sin valor: la oferta llegó como texto pegado. |
| `generatedAt` | Fecha en que se escriba el banco |

| `Topic.id` | Tema | Int. | Adv. | Total |
| --- | --- | --- | --- | --- |
| `ai-production` | 1. IA en producción | 3 | 3 | 6 |
| `data-platforms` | 2. Databricks, warehouses y BI | 3 | 3 | 6 |
| `mlops` | 3. MLOps | 3 | 3 | 6 |
| `genai-llm` | 4. LLMs y embeddings | 3 | 3 | 6 |
| `microservices` | 5. Microservicios | 3 | 3 | 6 |
| `data-intensive` | 6. Plataformas intensivas en datos | 3 | 3 | 6 |
| | **Total** | **18** | **18** | **36** |

Convenciones:

- Se mantienen las de SPEC 04 para `id` y `why`, y sus 7 reglas de verificación.
- Ninguna pregunta repite el concepto evaluado por una pregunta de SPEC 04.
- Las preguntas `code` usan Python, SQL o TypeScript.
- `data-platforms` cubre herramientas y modelado. `data-intensive` cubre volumen, streaming, particionado, latencia y calidad de datos.

## Plan de implementación

El orden entrega primero lo que se estudia primero. Cada paso deja material utilizable.

1. Crear `00-plan.md` con el plan y el diagnóstico. Verificar: el plan suma 2 días de 6 horas y el diagnóstico cubre los 6 temas.
2. Crear `01-llms-y-funcionalidades-ia.md`. Verificar: contiene las 5 partes para los temas 1 y 4.
3. Crear `02-mlops.md`. Verificar: contiene las 5 partes.
4. Crear `03-datos-y-analitica.md`. Verificar: contiene las 5 partes para los temas 2 y 6.
5. Crear `04-microservicios.md`. Verificar: contiene las 5 partes.
6. Crear `05-live-coding.md`. Verificar: las 12 soluciones se ejecutan desde el scratchpad y dan la salida esperada.
7. Crear `06-diseno-de-sistemas.md`. Verificar: los 3 casos tienen todas sus partes.
8. Crear el banco con los 18 `intermediate`, registrarlo y hacer su pasada de verificación. Verificar: `npm run build` pasa.
9. Añadir los 18 `advanced` y hacer su pasada de verificación. Verificar: el reparto coincide con la tabla.
10. Crear `07-simulacros.md`. Verificar: cada simulacro incluye preguntas orales, un ejercicio de código y un caso de diseño.
11. Actualizar `CLAUDE.md` y `README.md`. Verificar: ambos mencionan la guía y el banco.

## Criterios de aceptación

- [ ] `npm run build`, `npm run lint` y `npx tsc --noEmit` pasan sin errores.
- [ ] `/` muestra cuatro ofertas; la nueva con 36 preguntas y 6 temas.
- [ ] `/practice/publicis-resources-ai-engineer-tecnica/` permite completar una sesión hasta el resumen.
- [ ] Hay 6 preguntas por tema, 3 `intermediate` y 3 `advanced`.
- [ ] Los 8 archivos de la guía existen en `docs/guia-publicis-etapa-2/`.
- [ ] Cada concepto del diagnóstico enlaza a una sección existente.
- [ ] Hay 12 ejercicios (5 Python, 4 SQL, 3 TypeScript) y sus soluciones se ejecutaron sin errores.
- [ ] Los ejercicios corren sin claves de API.
- [ ] Hay 3 casos de diseño y 2 simulacros.
- [ ] Las dos pasadas de verificación del banco reportaron sus cambios.

## Decisiones

- **Sí:** guía más banco. Lo eligió el usuario.
- **No:** modo nuevo en la app. Gasta tiempo de estudio en construir.
- **Sí:** banco separado. No altera el banco de SPEC 04 y permite practicar solo lo nuevo.
- **Sí:** 36 preguntas, 6 por tema, sin nivel `beginner`. Lo básico ya está en SPEC 04.
- **Sí:** preguntas `code` en Python en este banco. SPEC 04 las excluyó, pero ahora el usuario quiere practicar Python para live coding.
- **Sí:** guía en español con respuestas modelo en inglés. Lo eligió el usuario; la oferta pide inglés fluido.
- **Sí:** todos los temas con el mismo peso. El usuario pidió abarcarlos todos.
- **Sí:** tres formatos de práctica (código, diseño y oral). El usuario no sabe cuál usarán.
- **No:** código de los ejercicios como archivos del repo. Va dentro del Markdown para no afectar `tsc` ni `lint`.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| La generación consume parte de los 2 días | El orden del plan permite estudiar desde el paso 1, mientras se crea el resto. |
| Concepto o respuesta incorrecta | Contrastar con documentación oficial y enlazarla. |
| SQL local distinto del dialecto de Databricks | Usar SQL estándar y señalar las diferencias en el ejercicio. |
| La entrevista pregunta algo fuera de estos temas | El banco de SPEC 04 sigue disponible para repasar. |

## Lo que **no** entra en este spec

- Cambios de UI o de lógica.
- La guía dentro de la app.
- Editor de código o respuestas abiertas.
- Cambios en los bancos existentes.
