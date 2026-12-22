# Plan de 2 días: entrevista técnica de AI Engineer (etapa 2)

## Cómo usar la guía

1. Haz el diagnóstico de abajo antes de leer nada.
2. Estudia primero lo que marcaste como "No lo conozco" y luego "Me suena".
3. Di las respuestas en inglés **en voz alta**. Leerlas no basta.
4. En los ejercicios, intenta resolver antes de abrir la solución.
5. En cada respuesta usa esta forma: definición, ejemplo y trade-off.

## Día 1 (6 horas)

| Tiempo | Bloque | Material |
| --- | --- | --- |
| 0:10 | Diagnóstico | Este archivo |
| 1:40 | LLMs, embeddings e IA en producción | [`01-llms-y-funcionalidades-ia.md`](01-llms-y-funcionalidades-ia.md) |
| 1:35 | Live coding en Python (ejercicios 1 a 5) | [`05-live-coding.md`](05-live-coding.md) |
| 1:20 | Datos y analítica | [`03-datos-y-analitica.md`](03-datos-y-analitica.md) |
| 1:15 | Live coding en SQL (ejercicios 6 a 9) | [`05-live-coding.md`](05-live-coding.md) |

## Día 2 (6 horas)

| Tiempo | Bloque | Material |
| --- | --- | --- |
| 0:50 | MLOps | [`02-mlops.md`](02-mlops.md) |
| 0:40 | Microservicios | [`04-microservicios.md`](04-microservicios.md) |
| 1:10 | Diseño de sistemas (3 casos) | [`06-diseno-de-sistemas.md`](06-diseno-de-sistemas.md) |
| 1:10 | Live coding en TypeScript (ejercicios 10 a 12) | [`05-live-coding.md`](05-live-coding.md) |
| 0:40 | Quiz: banco nuevo de 36 preguntas | App, `/practice/publicis-resources-ai-engineer-tecnica/` |
| 1:20 | Dos simulacros | [`07-simulacros.md`](07-simulacros.md) |
| 0:10 | Repaso final | Lista al final de este archivo |

**Si te sobra tiempo:** practica con el banco actual de Publicis en la app, en `/practice/publicis-resources-ai-engineer/`.

**Si te atrasas:** no recortes los simulacros ni los casos de diseño. Recorta los conceptos del final de cada tabla del diagnóstico, que son los menos probables.

## Diagnóstico

Marca una columna por concepto con una `x`.

- **Lo explico:** puedes definirlo, dar un ejemplo y nombrar un trade-off en un minuto.
- **Me suena:** reconoces el término, pero te trabarías al explicarlo.
- **No lo conozco.**

El orden de cada tabla va de más a menos probable en la entrevista. Es una estimación basada en la oferta.

### 1. Funcionalidades de IA en producción

| Concepto | Lo explico | Me suena | No lo conozco |
| --- | --- | --- | --- |
| [Cuándo usar IA y cuándo no](01-llms-y-funcionalidades-ia.md#cuando-usar-ia) | | | |
| [Evaluación offline y online (evals)](01-llms-y-funcionalidades-ia.md#evals) | | | |
| [Latencia, streaming y costo](01-llms-y-funcionalidades-ia.md#latencia-costo) | | | |
| [Fallos del proveedor: timeouts, reintentos y fallbacks](01-llms-y-funcionalidades-ia.md#resiliencia-llm) | | | |
| [Guardrails y validación de salidas](01-llms-y-funcionalidades-ia.md#guardrails) | | | |
| [Prompt injection y datos sensibles](01-llms-y-funcionalidades-ia.md#prompt-injection) | | | |
| [Observabilidad y trazas](01-llms-y-funcionalidades-ia.md#observabilidad-llm) | | | |
| [Feedback de usuarios y human-in-the-loop](01-llms-y-funcionalidades-ia.md#feedback-humano) | | | |

### 2. Databricks, data warehouses y BI

| Concepto | Lo explico | Me suena | No lo conozco |
| --- | --- | --- | --- |
| [Data warehouse, data lake y lakehouse](03-datos-y-analitica.md#lakehouse) | | | |
| [ETL y ELT](03-datos-y-analitica.md#etl-elt) | | | |
| [Delta Lake](03-datos-y-analitica.md#delta-lake) | | | |
| [Arquitectura medallion (bronze, silver, gold)](03-datos-y-analitica.md#medallion) | | | |
| [Modelado dimensional: hechos, dimensiones y star schema](03-datos-y-analitica.md#modelado-dimensional) | | | |
| [Apache Spark: particiones, shuffle y skew](03-datos-y-analitica.md#spark) | | | |
| [Unity Catalog, gobierno y linaje](03-datos-y-analitica.md#gobierno) | | | |
| [Herramientas de BI y capa semántica](03-datos-y-analitica.md#bi) | | | |

### 3. MLOps

| Concepto | Lo explico | Me suena | No lo conozco |
| --- | --- | --- | --- |
| [Ciclo de vida de un modelo](02-mlops.md#ciclo-de-vida) | | | |
| [Versionado de datos, código, modelos y prompts](02-mlops.md#versionado) | | | |
| [Model registry (MLflow)](02-mlops.md#model-registry) | | | |
| [Data drift y concept drift](02-mlops.md#drift) | | | |
| [Monitoreo en producción](02-mlops.md#monitoreo) | | | |
| [Despliegue: shadow, canary, A/B y rollback](02-mlops.md#despliegue) | | | |
| [Training-serving skew y feature store](02-mlops.md#feature-store) | | | |
| [Inferencia batch y en línea](02-mlops.md#batch-online) | | | |
| [CI/CD y reentrenamiento automático](02-mlops.md#cicd-ml) | | | |

### 4. LLMs, embeddings e IA generativa

| Concepto | Lo explico | Me suena | No lo conozco |
| --- | --- | --- | --- |
| [Tokens y ventana de contexto](01-llms-y-funcionalidades-ia.md#tokens-contexto) | | | |
| [Embeddings y similitud coseno](01-llms-y-funcionalidades-ia.md#embeddings) | | | |
| [RAG](01-llms-y-funcionalidades-ia.md#rag) | | | |
| [Chunking](01-llms-y-funcionalidades-ia.md#chunking) | | | |
| [Bases vectoriales, ANN, búsqueda híbrida y reranking](01-llms-y-funcionalidades-ia.md#busqueda-vectorial) | | | |
| [Prompting y salidas estructuradas](01-llms-y-funcionalidades-ia.md#prompting) | | | |
| [RAG, fine-tuning o prompting](01-llms-y-funcionalidades-ia.md#fine-tuning) | | | |
| [Alucinaciones](01-llms-y-funcionalidades-ia.md#alucinaciones) | | | |
| [Tool use y agentes](01-llms-y-funcionalidades-ia.md#agentes) | | | |
| [Temperatura y sampling](01-llms-y-funcionalidades-ia.md#temperatura) | | | |

### 5. Microservicios

| Concepto | Lo explico | Me suena | No lo conozco |
| --- | --- | --- | --- |
| [Monolito o microservicios](04-microservicios.md#monolito) | | | |
| [Comunicación síncrona y asíncrona](04-microservicios.md#comunicacion) | | | |
| [Timeouts, reintentos y circuit breaker](04-microservicios.md#resiliencia) | | | |
| [Idempotencia](04-microservicios.md#idempotencia) | | | |
| [Una base de datos por servicio y consistencia eventual](04-microservicios.md#consistencia) | | | |
| [Saga y transactional outbox](04-microservicios.md#saga-outbox) | | | |
| [API gateway](04-microservicios.md#api-gateway) | | | |
| [Logs, métricas y trazas distribuidas](04-microservicios.md#observabilidad) | | | |
| [Contratos y versionado de APIs](04-microservicios.md#contratos) | | | |

### 6. Plataformas analíticas e intensivas en datos

| Concepto | Lo explico | Me suena | No lo conozco |
| --- | --- | --- | --- |
| [OLTP y OLAP](03-datos-y-analitica.md#oltp-olap) | | | |
| [Batch y streaming](03-datos-y-analitica.md#batch-streaming) | | | |
| [Particionado y formatos columnares](03-datos-y-analitica.md#particionado) | | | |
| [Cargas incrementales, idempotencia y backfills](03-datos-y-analitica.md#cargas-incrementales) | | | |
| [Calidad de datos y contratos de datos](03-datos-y-analitica.md#calidad) | | | |
| [Semántica de entrega, orden y datos tardíos](03-datos-y-analitica.md#entrega-orden) | | | |
| [Cambios de esquema](03-datos-y-analitica.md#esquema) | | | |
| [Optimización de consultas, caché y preagregados](03-datos-y-analitica.md#rendimiento) | | | |

## Repaso final

- [ ] Puedo presentar en 90 segundos, en inglés, mi experiencia relevante para el puesto.
- [ ] Tengo 3 historias de proyectos en formato STAR (Situation, Task, Action, Result): una de producción, una de debugging y una de trade-offs.
- [ ] Puedo dibujar un sistema RAG completo y explicar cómo lo evalúo y lo monitoreo.
- [ ] Puedo escribir sin ayuda una deduplicación en SQL con `ROW_NUMBER()`.
- [ ] Puedo escribir sin ayuda una llamada a un servicio con timeout y reintentos.
- [ ] Releí los conceptos que marqué como "No lo conozco".
- [ ] Tengo 3 preguntas para hacerle al equipo.

Preguntas para el equipo (elige 3):

- "Which AI features are in production today, and what has been hardest about running them?"
- "How do you evaluate quality before shipping a change to a model or a prompt?"
- "What does your data platform look like, and who owns the data pipelines?"
- "How do you split ownership between this role and data or platform teams?"
- "What would success look like in the first six months?"

**Si no sabes una respuesta,** no inventes. Di lo que sabes y cómo lo averiguarías:

> "I haven't used that in production. My understanding is that it solves X. To confirm it fits, I would check Y and run a small test."
