## Interview Training

App web para practicar entrevistas técnicas y de comportamiento a partir de una oferta laboral concreta. Eliges una oferta, configuras una sesión y respondes preguntas de 4 opciones. Al contestar, la app muestra si acertaste y explica por qué cada opción es correcta o incorrecta.

El objetivo es aprender, no competir: no hay temporizador ni puntuación competitiva.

### Qué hace hoy

- **Inicio (`/`)**: lista las ofertas disponibles, una tarjeta por banco de preguntas, con empresa, temas y número de preguntas.
- **Configuración (`/practice/[job]`)**: elige temas (todos, uno o varios), cantidad de preguntas (5–30, por defecto 10, limitada a las disponibles) y dificultad (`beginner`, `intermediate`, `advanced`, `mixed`).
- **Sesión**: preguntas y opciones en orden aleatorio, indicador de progreso, etiquetas de tema y dificultad, y bloque de código en las preguntas de tipo `code`.
- **Respuesta**: se bloquean las opciones, se marca la correcta y la elegida, y se muestra la explicación inline.
- **Atajos de teclado**: `1`–`4` o `A`–`D` para responder, `Enter` para avanzar.
- **Resumen final**: aciertos totales, aciertos por tema, preguntas falladas con su explicación, y botones "Practice again" y "Change settings".

La sesión vive solo en memoria: no hay cuentas, base de datos ni persistencia entre visitas. La UI y el contenido están en inglés.

### Banco de preguntas

Cada oferta es un archivo JSON en `data/jobs/<slug>.json`. Las preguntas no se generan en runtime: se escriben con un modelo de IA a partir de la oferta y se revisan antes de añadirlas.

Banco actual: **Frontend Software Engineer II, Sumo Logic** con 45 preguntas (15 por dificultad) y 8 temas: React, TypeScript, Testing, GraphQL, Build tooling y CI/CD, UX/UI y analítica de uso, Full-stack y AWS, y Behavioral.

Para añadir una oferta:

1. Crea `data/jobs/<slug>.json` siguiendo los tipos de `lib/quiz/types.ts`.
2. Regístralo en `lib/quiz/banks.ts` (import y entrada en `rawBanks`).

`validateBank()` comprueba al cargar: ids únicos, tema existente, 4 opciones con `text` y `why`, `correct` entre 0 y 3, y `code` solo cuando `kind` es `code`.

### Desarrollo

```bash
npm install
npm run dev     # servidor de desarrollo
npm run build   # build de producción
npm run lint    # ESLint
```

Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4.

### Flujo de trabajo

El proyecto usa desarrollo guiado por specs. Las specs están en `specs/` (la actual es `01-mvp-quiz-entrevistas.md`) y se crean e implementan con las skills `/spec` y `/spec-impl`.

### Fuera de alcance por ahora

Generación de preguntas desde la app, historial y repaso de fallos, temporizador, comodines, pistas, cuentas, i18n y tests automatizados.
