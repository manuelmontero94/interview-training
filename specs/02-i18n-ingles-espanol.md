# SPEC 02 — Interfaz y preguntas en inglés y español

> **Estado:** Implementado
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-12
> **Objetivo:** El usuario elige inglés o español con una bandera y todo el contenido de todas las pantallas cambia al instante, sin perder la sesión en curso.

## Por qué existe este spec

SPEC 01 dejó i18n fuera y todo en inglés.
Ahora se quiere practicar también en español, con las dos ofertas disponibles en ambos idiomas.
El sitio es un export estático en GitHub Pages: no hay servidor ni middleware, así que el idioma se resuelve en el cliente.

## Alcance

**Dentro:**

- Dos idiomas: inglés (`en`) y español latinoamericano neutro (`es`).
- Selector con dos banderas (EE. UU. = inglés, España = español), visible en todas las pantallas: portada, configuración, pregunta, resumen y 404.
- El cambio es inmediato: sin recargar y sin cambiar de URL.
- Cambiar de idioma no reinicia la sesión: misma pregunta, mismo orden de opciones, misma respuesta marcada y mismo resumen.
- El idioma elegido se recuerda en `localStorage`.
- En la primera visita se usa el idioma del navegador: español si empieza por `es`, inglés en cualquier otro caso.
- Se traducen los textos de la UI, incluidos los de lectores de pantalla (`aria-label`, texto `sr-only`).
- Se traducen las 45 preguntas del banco de Sumo Logic: enunciado, opciones, `why`, `explanation`, etiquetas de tema y título.
- `<html lang>` refleja el idioma activo.
- Página 404 propia (`app/not-found.tsx`) traducida.
- Actualizar `CLAUDE.md` y `README.md` con la regla de contenido bilingüe.

**Fuera de alcance (para specs futuras):**

- El banco del INEC (SPEC 03).
- Rutas por idioma (`/en`, `/es`) y SEO multilingüe.
- Un tercer idioma.
- Traducir el contenido de los bloques `code`.
- Traducir `<title>` y la meta descripción del HTML prerenderizado.
- Persistir sesiones, configuración o progreso.
- Librería de i18n externa.

## Modelo de datos

```ts
// lib/i18n/locales.ts
export type Locale = "en" | "es";
export type LocalizedText = Record<Locale, string>;
export const LOCALE_STORAGE_KEY = "interview-training:locale";
```

```ts
// lib/quiz/types.ts — campos que pasan de string a LocalizedText
Topic.label
Option.text
Option.why
Question.prompt
Question.explanation
JobBank.title
```

```json
{ "text": { "en": "An array with…", "es": "Un arreglo con…" },
  "why":  { "en": "Correct. …",     "es": "Correcto. …" } }
```

Convenciones:

- `code`, `company`, `location`, `slug`, los `id` y `sourceUrl` siguen siendo `string`.
- Los textos de la UI viven en `lib/i18n/messages.ts`. El objeto `es` se tipa con la forma de `en`, así que una clave que falte rompe `tsc`.
- Los mensajes con números son funciones (p. ej. `onlyMatch(n)`), para resolver singular y plural.
- `validateBank()` exige `en` y `es` no vacíos en cada campo traducible.
- `correct` sigue siendo un índice común a ambos idiomas.
- En `localStorage` se guarda solo `"en"` o `"es"`. Cualquier otro valor se ignora.

## Plan de implementación

Antes de tocar rutas o el layout, leer en `node_modules/next/dist/docs/` lo relativo a export estático, `not-found` y componentes de cliente.
El selector y cualquier cambio visual se diseñan con `/frontend-design` (regla de `CLAUDE.md`).

1. Crear `lib/i18n/locales.ts` y `lib/i18n/messages.ts` (textos `en` y `es`). Verificar: `npx tsc --noEmit` pasa.
2. Crear `components/i18n/locale-provider.tsx` (contexto y hook `useLocale()`) y montarlo en `app/layout.tsx`. Lee `localStorage` y `navigator.language` solo en el cliente, sin mismatch de hidratación, y actualiza `<html lang>`. Verificar: build y lint pasan.
3. Crear `components/i18n/language-switcher.tsx` con las dos banderas en SVG y ponerlo en el layout. Verificar: al pulsar cambia `<html lang>` y se mantiene tras recargar.
4. Traducir portada y 404: mover el contenido de `app/page.tsx` a un componente cliente que recibe solo el resumen de cada banco, y crear `app/not-found.tsx`. Verificar: `/` y una URL inexistente cambian de idioma.
5. Traducir `practice.tsx` y `setup-form.tsx`. Verificar: la configuración se ve completa en ambos idiomas.
6. Traducir `question-card.tsx` y `session-summary.tsx`. Ajustar `stripVerdict` para quitar también "Correcto." e "Incorrecto.". Ignorar el atajo `Enter` cuando el foco está en el selector. Verificar: cambiar de idioma a mitad de sesión conserva el avance.
7. Admitir `string | LocalizedText` en los campos traducibles de `types.ts`, con un helper que resuelva el texto según el idioma, y usarlo en los componentes. Verificar: build pasa con el banco sin traducir.
8. Traducir en `sumologic-frontend-se-ii.json` los temas, el título y las 15 preguntas `beginner`. Verificar: build pasa.
9. Traducir las 15 preguntas `intermediate`. Verificar: build pasa.
10. Traducir las 15 preguntas `advanced`. Verificar: build pasa.
11. Dejar los campos traducibles solo como `LocalizedText` y hacer que `validateBank()` exija ambos idiomas. Verificar: build pasa; borrar un `es` lo hace fallar.
12. Actualizar `CLAUDE.md` y `README.md`. Verificar: ninguno dice ya que la UI y las preguntas son solo en inglés.

## Criterios de aceptación

- [x] `npm run build`, `npm run lint` y `npx tsc --noEmit` pasan sin errores.
- [x] Las banderas de EE. UU. y España se ven en portada, configuración, pregunta, resumen y 404.
- [x] Al pulsar una bandera cambia todo el texto visible sin recargar y sin cambiar la URL.
- [x] Con el navegador en `es-CR` y sin valor guardado, la app se muestra en español; con `fr-FR`, en inglés.
- [x] Tras elegir un idioma y recargar, se mantiene ese idioma.
- [x] Cambiar de idioma en una pregunta ya respondida conserva la pregunta, el orden de opciones, la respuesta marcada y el progreso.
- [x] Cambiar de idioma en la configuración conserva temas, cantidad y dificultad elegidos.
- [x] Cambiar de idioma en el resumen conserva los aciertos y la lista de falladas.
- [x] Con el foco en una bandera, `Enter` cambia el idioma y no avanza de pregunta.
- [x] En español no aparece "Correcto." ni "Incorrecto." duplicado al inicio de la explicación.
- [x] Las 45 preguntas de Sumo Logic tienen `en` y `es` en todos los campos traducibles.
- [x] Borrar un `es` del banco hace fallar `npm run build`.
- [x] `<html lang>` vale `en` o `es` según el idioma activo.
- [x] El selector se usa con teclado y cada bandera tiene nombre accesible ("English", "Español").
- [x] La UI no tiene scroll horizontal a 375 px en ningún idioma.
- [x] No hay errores en la consola (incluidos de hidratación) en una sesión completa.

## Decisiones

- **Sí:** idioma resuelto en el cliente, con un contexto en el layout. Cambiar no remonta los componentes, así que la sesión se conserva.
- **No:** rutas `/en` y `/es`. Cambian las URLs actuales y al navegar entre ellas se perdería la sesión.
- **Sí:** `localStorage` solo para el idioma. Es la única excepción a "sin persistencia".
- **Sí:** idioma inicial según el navegador.
- **Sí:** todo bilingüe, UI y preguntas. Lo pidió el usuario.
- **Sí:** `{ en, es }` dentro del mismo JSON. Un archivo por idioma duplicaría `id` y `correct` y podrían divergir.
- **No:** `next-intl` u otra librería. Son dos idiomas y pocos textos.
- **Sí:** banderas de EE. UU. y España, lo eligió el usuario. En SVG, porque los emojis de bandera no se ven en Windows.
- **No:** traducir `code`. Es el mismo código en ambos idiomas.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| El HTML estático sale en inglés y quien usa español ve un parpadeo al cargar | Se acepta: es breve y evitarlo obliga a ocultar contenido o a rutas por idioma. |
| Mismatch de hidratación al leer `localStorage` | El primer render usa `en`, igual que el servidor, y el idioma real se aplica después. |
| `localStorage` bloqueado (modo privado) | Envolver lectura y escritura; el selector funciona durante la visita sin recordar. |
| Traducción que cambia cuál opción es correcta | Traducir por dificultad y revisar el diff de cada paso. |
| El español alarga los textos y rompe el diseño | Revisar las cinco pantallas a 375 px en ambos idiomas. |

## Lo que **no** entra en este spec

- El banco del INEC (SPEC 03).
- Rutas por idioma y SEO multilingüe.
- Más idiomas.
- Persistencia de sesiones o progreso.

Cada uno, si llega, va en su propia spec.
