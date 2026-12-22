## Interview Training

App web para practicar entrevistas técnicas y de comportamiento a partir de una oferta laboral concreta. Eliges una oferta, configuras una sesión y respondes preguntas de 4 opciones. Al contestar, la app muestra si acertaste y explica por qué cada opción es correcta o incorrecta.

El objetivo es aprender, no competir: no hay temporizador ni puntuación competitiva.

### Qué hace hoy

- **Idioma**: toda la app y todas las preguntas están en inglés y en español. Se elige con las banderas de arriba a la derecha y el cambio es inmediato, sin perder la sesión en curso. La primera visita usa el idioma del navegador y la elección se recuerda en `localStorage`.
- **Inicio (`/`)**: lista las ofertas disponibles, una tarjeta por banco de preguntas, con empresa, temas y número de preguntas.
- **Configuración (`/practice/[job]`)**: elige temas (todos, uno o varios), cantidad de preguntas (5–30, por defecto 10, limitada a las disponibles) y dificultad (`beginner`, `intermediate`, `advanced`, `mixed`).
- **Sesión**: preguntas y opciones en orden aleatorio, indicador de progreso, etiquetas de tema y dificultad, y bloque de código en las preguntas de tipo `code`.
- **Respuesta**: se bloquean las opciones, se marca la correcta y la elegida, y se muestra la explicación inline.
- **Atajos de teclado**: `1`–`4` o `A`–`D` para responder, `Enter` para avanzar.
- **Resumen final**: aciertos totales, aciertos por tema, preguntas falladas con su explicación, y botones para practicar de nuevo o cambiar los ajustes.

La sesión vive solo en memoria: no hay cuentas ni base de datos. Lo único que se guarda entre visitas es el idioma elegido.

### Banco de preguntas

Cada oferta es un archivo JSON en `data/jobs/<slug>.json`. Las preguntas no se generan en runtime: se escriben con un modelo de IA a partir de la oferta y se revisan antes de añadirlas.

Bancos actuales. Salvo que se indique otra cosa, las preguntas se reparten en partes iguales entre las tres dificultades:

- **Frontend Software Engineer II, Sumo Logic** (45 preguntas): 8 temas: React, TypeScript, Testing, GraphQL, Build tooling y CI/CD, UX/UI y analítica de uso, Full-stack y AWS, y Behavioral.
- **Gestor de proyectos informáticos, INEC** (Concurso Mixto N° 246-2026, 45 preguntas): 7 temas, con 60 % de gestión (liderazgo y coordinación de equipos; gestión de proyectos ágil y tradicional; riesgos, decisiones e impedimentos) y 40 % técnico (.NET 8+, arquitecturas y Web APIs; Android y UI/UX; SQL Server y PostgreSQL; Git, Azure DevOps y seguridad). Es práctica basada en los requisitos publicados, no una réplica de la prueba oficial.
- **Ingeniero(a) de IA, Publicis Re:Sources** (60 preguntas): 10 temas, con más peso en IA (machine learning; LLMs, embeddings e IA generativa; MLOps), además de Python y backend; React y APIs REST; ETL, Databricks, data warehouses y BI; bases de datos SQL y NoSQL; cloud, Docker y Kubernetes; CI/CD y DevOps; y microservicios. Las preguntas se contrastaron con documentación oficial y otras fuentes reconocidas.
- **Ingeniero(a) de IA: entrevista técnica, Publicis Re:Sources** (36 preguntas, solo `intermediate` y `advanced`): 6 temas con 6 preguntas cada uno: funcionalidades de IA en producción; Databricks, data warehouses y BI; MLOps; LLMs y embeddings; microservicios; y plataformas intensivas en datos.

Para añadir una oferta:

1. Crea `data/jobs/<slug>.json` siguiendo los tipos de `lib/quiz/types.ts`.
2. Regístralo en `lib/quiz/banks.ts` (import y entrada en `rawBanks`).

El título, las etiquetas de tema, los enunciados, las opciones, los `why` y las explicaciones llevan los dos idiomas (`{ "en": "…", "es": "…" }`). El código no se traduce. Los textos de la interfaz están en `lib/i18n/messages.ts`.

`validateBank()` comprueba al cargar: texto en `en` y `es` en cada campo traducible, ids únicos, tema existente, 4 opciones con `text` y `why`, `correct` entre 0 y 3, y `code` solo cuando `kind` es `code`.

### Guía de estudio

[`docs/guia-publicis-etapa-2/`](docs/guia-publicis-etapa-2/00-plan.md) prepara la entrevista técnica de Publicis Re:Sources: plan de 2 días con diagnóstico, conceptos, 12 ejercicios de live coding (Python, SQL y TypeScript), 3 casos de diseño de sistemas y 2 simulacros. Se lee como Markdown; la app no la muestra.

### Desarrollo

```bash
npm install
npm run dev     # servidor de desarrollo
npm run build   # build de producción
npm run lint    # ESLint
```

Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4.

### Flujo de trabajo

El proyecto usa desarrollo guiado por specs. Las specs están en `specs/` (implementadas: `01-mvp-quiz-entrevistas.md` y `02-i18n-ingles-espanol.md`) y se crean e implementan con las skills `/spec` y `/spec-impl`.

### Fuera de alcance por ahora

Generación de preguntas desde la app, historial y repaso de fallos, temporizador, comodines, pistas, cuentas, más idiomas y tests automatizados.
