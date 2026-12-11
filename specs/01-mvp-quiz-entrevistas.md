# SPEC 01 — MVP: quiz de práctica para entrevistas a partir de una oferta laboral

> **Estado:** Implementado
> **Depende de:** —
> **Fecha:** 2026-12-11
> **Objetivo:** Una app web donde el usuario elige una oferta laboral, configura una sesión y responde preguntas de 4 opciones que, al contestar, muestran si acertó y una explicación para aprender.

## Por qué existe este spec

El objetivo no es "ganar" sino aprender.
Por eso cada respuesta muestra siempre la explicación, no hay temporizador ni puntuación competitiva.
Las preguntas no se generan en runtime: Claude Code lee la oferta (enlace que da el usuario) y escribe un banco JSON por oferta.
Así el MVP no necesita backend, API key ni scraping.

Referencias visuales: `references/IMG_0103.jpeg` (configuración), `references/IMG_0104.jpeg` (pregunta con resultado), `references/IMG_0105.jpeg` (explicación).
Se toma la mecánica, no la estética: el diseño es nuevo, hecho con `/frontend-design` (regla de `CLAUDE.md`).

## Alcance

**Dentro:**

- Pantalla inicial (`/`) que lista las ofertas disponibles (una tarjeta por banco JSON).
- Un banco JSON por oferta en `data/jobs/<slug>.json`. Añadir una oferta = añadir un archivo y registrarlo.
- Banco inicial: oferta "Frontend Software Engineer II" de Sumo Logic (https://job-boards.greenhouse.io/sumologic/jobs/8415608), 45 preguntas: 15 `beginner`, 15 `intermediate`, 15 `advanced`.
- Temas del banco inicial: `react`, `typescript`, `testing` (Jest, Cypress), `graphql` (Apollo), `build-tooling` (Webpack, CI/CD con Jenkins/GHA), `ux-analytics` (estándares UX/UI, MUI, decisiones basadas en uso), `fullstack-aws` (CRUD, Python/Java, AWS, microservicios), `behavioral`.
- Tipos de pregunta mezclados: `concept`, `code` ("¿qué imprime?/¿qué falla?" con bloque de código), `scenario`, `behavioral`. Siempre exactamente 4 opciones y una sola correcta.
- Pantalla de configuración (`/practice/[job]`): tema (todos o uno o varios), cantidad de preguntas (slider 5–30, por defecto 10, limitado al número disponible), dificultad (`beginner` / `intermediate` / `advanced` / `mixed`).
- Pantalla de pregunta: enunciado, código opcional, 4 opciones, indicador de progreso ("3 / 10") y etiquetas de tema y dificultad.
- Al elegir una opción: se bloquean las opciones, la correcta se marca en verde, la elegida (si es incorrecta) en rojo, y aparece inline la explicación de la correcta y el porqué de la elegida.
- Orden aleatorio de preguntas y de opciones en cada sesión.
- Atajos de teclado: `1`–`4` y `A`–`D` para responder, `Enter` para "Next" tras responder.
- Resumen final: aciertos totales, aciertos por tema, lista de preguntas falladas con su explicación, botones "Practice again" (misma config) y "Change settings".
- Todo el contenido y la UI en inglés.
- Responsive, mobile-first.

**Fuera de alcance (para specs futuras):**

- Generación de preguntas en runtime (pegar enlace en la app + API de Claude).
- Persistencia entre sesiones (historial, preguntas falladas para repaso, progreso).
- Temporizador por pregunta.
- Comodines (50/50, cambiar pregunta, etc.) y botón "Escuchar" (texto a voz).
- Pistas (hints).
- Cuentas de usuario, backend, base de datos.
- Interfaz en español / i18n.
- Framework de tests automatizados.

## Modelo de datos

```ts
// lib/quiz/types.ts
export type Difficulty = "beginner" | "intermediate" | "advanced";
export type QuestionKind = "concept" | "code" | "scenario" | "behavioral";

export interface Topic {
  id: string;      // kebab-case, p. ej. "react"
  label: string;   // "React"
}

export interface Option {
  text: string;
  why: string;     // por qué es correcta o incorrecta; se muestra tras responder
}

export interface Question {
  id: string;                 // único dentro del banco, p. ej. "react-012"
  topic: string;              // Topic.id
  difficulty: Difficulty;
  kind: QuestionKind;
  prompt: string;
  code?: string;              // solo kind "code"; se muestra en <pre>
  options: [Option, Option, Option, Option];
  correct: 0 | 1 | 2 | 3;     // índice en options tal como está en el JSON
  explanation: string;        // explicación general de la respuesta correcta
}

export interface JobBank {
  slug: string;               // = nombre del archivo, p. ej. "sumologic-frontend-se-ii"
  title: string;              // "Frontend Software Engineer II"
  company: string;            // "Sumo Logic"
  location: string;           // "San José, Costa Rica"
  sourceUrl: string;
  generatedAt: string;        // YYYY-MM-DD
  topics: Topic[];
  questions: Question[];
}

// Estado de sesión (solo en memoria, componente cliente)
export type DifficultyFilter = Difficulty | "mixed";

export interface SessionConfig {
  topics: string[];           // vacío = todos
  count: number;              // 5–30
  difficulty: DifficultyFilter;
}

export interface SessionQuestion {
  question: Question;
  order: number[];            // permutación de 0..3 para mostrar opciones barajadas
}

export interface Answer {
  questionId: string;
  chosen: 0 | 1 | 2 | 3;      // índice original en options
  isCorrect: boolean;
}
```

Convenciones:

- El banco se importa estáticamente; no hay fetch.
- `lib/quiz/banks.ts` registra los bancos y valida al cargar: ids únicos, `topic` existente en `topics`, 4 opciones, `correct` en 0–3, `code` presente solo si `kind === "code"`. Un banco inválido lanza error y rompe `npm run build`.
- Si la combinación de filtros tiene menos preguntas que `count`, se usan todas las disponibles y se indica en la UI ("Only 7 questions match").
- Si tiene 0, el botón "Start" queda deshabilitado con un mensaje.

## Plan de implementación

Antes de escribir rutas, leer en `node_modules/next/dist/docs/` lo relativo a rutas dinámicas, `generateStaticParams` y `cacheComponents` (activo en `next.config.ts`).
Toda la UI se diseña con `/frontend-design`.

1. Crear `lib/quiz/types.ts` (modelo de arriba) y `lib/quiz/banks.ts` con el registro vacío, `getBanks()`, `getBank(slug)` y la validación. Verificar: `npx tsc --noEmit` pasa.
2. Crear `data/jobs/sumologic-frontend-se-ii.json` con metadatos, los 8 temas y las 15 preguntas `beginner`. Registrarlo en `banks.ts`. Verificar: `npm run build` pasa (la validación corre).
3. Añadir las 15 preguntas `intermediate` al banco. Verificar: build pasa.
4. Añadir las 15 preguntas `advanced` al banco. Verificar: build pasa; hay al menos una pregunta `code`, `scenario` y `behavioral` por dificultad.
5. Crear `lib/quiz/session.ts` con funciones puras: `filterQuestions(bank, config)`, `buildSession(bank, config)` (baraja preguntas y opciones), `summarize(session, answers)` (total y por tema). Verificar: tsc y lint pasan.
6. Definir dirección visual con `/frontend-design` en `app/globals.css` (`@theme inline`) y `app/layout.tsx` (fuentes, `lang="en"`, metadata "Interview Training"). Reemplazar `app/page.tsx` por la lista de ofertas (tarjeta con título, empresa, ubicación, nº de preguntas, enlace a `/practice/<slug>`). Verificar: `npm run dev`, `/` muestra la tarjeta de Sumo Logic.
7. Crear `app/practice/[job]/page.tsx` (server, `generateStaticParams` desde `getBanks()`, `notFound()` si el slug no existe) que renderiza `components/quiz/practice.tsx` (cliente, máquina de estados `setup → question → summary`). Implementar `components/quiz/setup-form.tsx`. Verificar: la configuración se muestra y "Start" respeta los filtros.
8. Implementar `components/quiz/question-card.tsx`: opciones, bloqueo, verde/rojo, explicación inline, botón "Next", progreso, atajos de teclado. Verificar: se puede recorrer una sesión completa con ratón y con teclado.
9. Implementar `components/quiz/session-summary.tsx`: aciertos totales y por tema, falladas con explicación, "Practice again" y "Change settings". Verificar: una sesión completa llega al resumen y ambos botones funcionan.

## Criterios de aceptación

- [x] `npm run build`, `npm run lint` y `npx tsc --noEmit` pasan sin errores.
- [x] `/` lista la oferta "Frontend Software Engineer II — Sumo Logic" con 45 preguntas.
- [x] `/practice/no-existe` devuelve 404.
- [x] El banco tiene exactamente 15 preguntas por dificultad, cada una con 4 opciones, un `correct` válido, `why` en cada opción y `explanation`.
- [x] Cada uno de los 8 temas tiene al menos 3 preguntas.
- [x] Hay preguntas de los 4 tipos (`concept`, `code`, `scenario`, `behavioral`).
- [x] Romper el banco a propósito (p. ej. `correct: 5`) hace fallar `npm run build`.
- [x] La configuración permite elegir temas, cantidad (5–30) y dificultad, y la sesión solo contiene preguntas que cumplen los filtros.
- [x] Con filtros sin preguntas, "Start" está deshabilitado y se muestra un mensaje.
- [x] Dos sesiones con la misma config muestran las preguntas y opciones en distinto orden (con alta probabilidad).
- [x] Al elegir una opción: no se puede cambiar la respuesta, la correcta se ve en verde, la elegida incorrecta en rojo y la explicación aparece sin pulsar nada más.
- [x] Las teclas `1`–`4` y `A`–`D` responden; `Enter` avanza tras responder.
- [x] El resumen muestra aciertos totales, aciertos por tema y las preguntas falladas con su explicación.
- [x] "Practice again" inicia una sesión nueva con la misma config; "Change settings" vuelve a la configuración.
- [x] Recargar la página durante una sesión vuelve a la pantalla de configuración (no hay persistencia).
- [x] La UI es usable a 375 px de ancho sin scroll horizontal.
- [x] Toda la UI y el contenido están en inglés.
- [x] No hay errores en la consola del navegador durante una sesión completa.

## Decisiones

- **Sí:** banco JSON generado offline por Claude Code desde el enlace de la oferta. Sin API key, sin costo, contenido revisable en git.
- **No:** generación en runtime con la API de Claude. Requiere key, scraping y manejo de errores; va en otra spec.
- **Sí:** un JSON por oferta en `data/jobs/` y selector de oferta en `/`. Permite preparar varias entrevistas.
- **Sí:** explicación siempre visible tras responder, con `why` por opción. Prioriza aprender sobre acertar.
- **No:** modal "Ver detalles" de la referencia. Un clic extra entre la respuesta y el aprendizaje.
- **No:** temporizador. Presiona a "ganar", contrario al objetivo.
- **No:** comodines ni "Escuchar". Fuera del MVP.
- **No:** persistencia. Cada sesión empieza de cero; specs futuras pueden añadir localStorage.
- **Sí:** todo en inglés. La oferta y probablemente la entrevista son en inglés.
- **Sí:** 4 opciones (la referencia usa 5). Lo pidió el usuario.
- **Sí:** diseño nuevo con `/frontend-design`; las referencias solo aportan la mecánica.
- **Sí:** validación del banco al cargar (rompe el build) en lugar de un script con dependencias extra. No hay framework de tests todavía.
- **Sí:** estado de sesión en un componente cliente; la página es server y prerenderizada con `generateStaticParams`.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| Preguntas con respuesta incorrecta o ambigua | Cada opción lleva `why`; el usuario revisa el JSON en el diff de cada paso. |
| `cacheComponents` cambia la semántica de rutas dinámicas | Leer `node_modules/next/dist/docs/` antes del paso 7; el banco es estático, sin fetch. |
| Barajar en render causa mismatch de hidratación | Barajar solo al pulsar "Start" (evento del cliente), nunca durante el render inicial. |
| La oferta cambia o desaparece | `sourceUrl` y `generatedAt` registran el origen; el banco no depende de la URL en runtime. |

## Lo que **no** entra en este spec

- Generación de preguntas en runtime desde un enlace.
- Persistencia, historial o repaso de falladas entre sesiones.
- Temporizador, comodines, "Escuchar" y pistas.
- Cuentas, backend o base de datos.
- UI en español / i18n.
- Tests automatizados.

Cada uno, si llega, va en su propia spec.
