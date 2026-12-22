# LLMs y funcionalidades de IA en producción (temas 1 y 4)

[Volver al plan](00-plan.md)

Lee primero el tema 4 (los fundamentos) y después el tema 1 (producción). Las frases en inglés son para decirlas en voz alta.

---

## Tema 4. LLMs, embeddings e IA generativa

### Conceptos

<a id="tokens-contexto"></a>
#### Tokens y ventana de contexto

- Un **token** es un fragmento de texto: una palabra, parte de una palabra o un signo.
- La **ventana de contexto** es el máximo de tokens que el modelo puede considerar en una solicitud. Incluye instrucciones, historial, documentos, herramientas y la respuesta.
- El costo y la latencia suelen crecer con los tokens.
- Más contexto no garantiza mejor respuesta. El texto irrelevante distrae al modelo.

<a id="embeddings"></a>
#### Embeddings y similitud coseno

- Un **embedding** es un vector de números que representa el significado de un texto.
- Textos con significado parecido quedan cerca.
- La **similitud coseno** compara el ángulo entre dos vectores: `cos = (a · b) / (|a| |b|)`.
- Si los vectores tienen longitud 1, el producto punto da el mismo resultado.
- Vectores de modelos distintos no son comparables. Cambiar de modelo obliga a reindexar.

<a id="rag"></a>
#### RAG (retrieval-augmented generation)

RAG busca información relevante y la agrega al prompt antes de generar.

```
Indexación:  documentos -> chunks -> embeddings -> índice (con metadatos)
Consulta:    pregunta -> embedding -> búsqueda -> reranking -> prompt con contexto -> LLM -> respuesta con citas
```

- Sirve cuando el conocimiento es privado o cambia seguido.
- Puede fallar en la **recuperación** (no llegó el texto correcto) o en la **generación** (llegó y el modelo lo usó mal). Mide las dos por separado.
- Los permisos se filtran **en la búsqueda**. No basta con pedirle al modelo que no revele algo.

<a id="chunking"></a>
#### Chunking

- Es dividir los documentos en fragmentos antes de indexarlos.
- Fragmentos muy grandes mezclan temas y gastan contexto. Muy pequeños pierden sentido.
- Conviene cortar por estructura (títulos, secciones, funciones) y usar un poco de solapamiento.
- Guarda metadatos: origen, título, fecha, permisos.
- No hay un tamaño ideal universal. Se elige midiendo la recuperación.

<a id="busqueda-vectorial"></a>
#### Bases vectoriales, ANN, búsqueda híbrida y reranking

- **ANN** (approximate nearest neighbors) encuentra vectores cercanos sin compararlos todos. Gana velocidad y pierde algo de exactitud. HNSW e IVF son índices comunes.
- **Búsqueda híbrida:** combina vectores con búsqueda por palabras (por ejemplo, BM25). Ayuda con códigos, nombres propios y siglas.
- **Reranking:** un segundo modelo reordena pocos candidatos con más precisión.
- No siempre necesitas una base vectorial aparte. Con un volumen moderado, `pgvector` en PostgreSQL puede bastar.

<a id="prompting"></a>
#### Prompting y salidas estructuradas

- Da contexto, objetivo, restricciones y formato esperado. Los ejemplos ayudan.
- Separa las instrucciones de los datos, por ejemplo con etiquetas.
- **Salida estructurada:** pides JSON que cumpla un esquema. Aun así, valida en tu código.
- Trata los prompts como código: versiónalos y pruébalos.

<a id="fine-tuning"></a>
#### RAG, fine-tuning o prompting

| Necesidad | Primera opción |
| --- | --- |
| Cambiar formato o tono | Prompting con ejemplos |
| Usar datos privados o que cambian | RAG |
| Tarea muy repetida y estable, con muchos ejemplos buenos | Fine-tuning |
| Consultar datos exactos o ejecutar acciones | Tool use |

Fine-tuning no es una buena forma de agregar hechos que cambian. Empieza por lo más simple y mide.

<a id="alucinaciones"></a>
#### Alucinaciones

- El modelo produce una afirmación falsa con seguridad.
- Se reducen con contexto relevante, permiso explícito para decir "no sé", citas, verificación y revisión humana.
- No se eliminan por completo. Diseña el producto para ese caso.

<a id="agentes"></a>
#### Tool use y agentes

- **Tool use:** el modelo pide llamar una función con argumentos. **Tu código** la ejecuta y devuelve el resultado.
- **Agente:** un ciclo en el que el modelo decide el siguiente paso, usa herramientas y observa resultados hasta terminar.
- Un flujo fijo es más predecible y barato. Usa un agente cuando los pasos no se conocen de antemano.
- Pon límites: máximo de pasos, presupuesto, permisos mínimos y aprobación para acciones de riesgo.

<a id="temperatura"></a>
#### Temperatura y sampling

- El modelo elige cada token según probabilidades.
- **Temperatura** baja: respuestas más repetibles. Alta: más variadas.
- `top_p` limita la elección a los tokens más probables.
- Temperatura 0 no garantiza salidas idénticas.
- Algunos modelos no permiten cambiar estos parámetros. Revisa la documentación del modelo.

### Ejemplo de aplicación (inventado)

Una agencia tiene miles de briefs y reportes de campañas. Un empleado pregunta: "¿Qué funcionó en campañas de retail para jóvenes?"

1. Un pipeline extrae el texto, lo divide por secciones y genera embeddings.
2. Cada fragmento guarda cliente, fecha y permisos.
3. La búsqueda filtra por permisos, combina vectores y palabras, y reordena.
4. El LLM responde solo con esos fragmentos y cita cada documento.
5. Si no hay evidencia suficiente, lo dice.

El riesgo principal es mostrar datos de un cliente a quien trabaja para su competidor. Por eso el filtro de permisos va en la recuperación.

### Errores comunes y trade-offs

- Proponer fine-tuning para todo.
- Evaluar solo la respuesta final y no la recuperación.
- Olvidar reindexar cuando cambia o se borra un documento.
- Meter documentos enteros "porque la ventana es grande".
- **Trade-off:** más fragmentos mejoran la cobertura, pero suben costo, latencia y ruido.
- **Trade-off:** un agente es flexible, pero es más difícil de probar y depurar.

### Preguntas orales probables

**What is RAG and when would you use it?**
> "RAG retrieves relevant documents and adds them to the prompt before generation. I'd use it when the knowledge is private or changes often. It lets me cite sources and update content without retraining. The quality depends heavily on retrieval, so I measure retrieval and generation separately."

**What is an embedding?**
> "A vector that represents the meaning of a piece of text. Similar texts end up close together, so I can search by meaning, usually with cosine similarity."

**RAG or fine-tuning?**
> "They solve different problems. RAG gives the model knowledge. Fine-tuning mostly changes behavior, like format or style. I'd start with prompting, add RAG for private data, and consider fine-tuning only if evals show a gap that the other two can't close."

**Your RAG system gives wrong answers. How do you debug it?**
> "First I check whether the right chunk was retrieved. If it wasn't, I look at chunking, filters, the embedding model and hybrid search. If it was, the problem is in generation, so I look at the prompt, conflicting context and how much noise we're sending."

**What is an agent?**
> "A loop where the model decides the next step and calls tools until the task is done. My code executes the tools, so that's where I enforce permissions and limits."

### Fuentes

- [Embeddings](https://platform.claude.com/docs/en/build-with-claude/embeddings)
- [Context windows](https://platform.claude.com/docs/en/build-with-claude/context-windows)
- [Tool use](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
- [Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs)
- [Reduce hallucinations](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations)
- [RAG, paper original](https://arxiv.org/abs/2005.11401)
- [pgvector](https://github.com/pgvector/pgvector)

---

## Tema 1. Funcionalidades de IA en producción

Aquí suelen distinguir entre quien hizo una demo y quien opera un producto.

### Conceptos

<a id="cuando-usar-ia"></a>
#### Cuándo usar IA y cuándo no

- Define primero el problema, la métrica de éxito y el costo de equivocarse.
- Si una regla, una consulta SQL o una búsqueda lo resuelve, úsala.
- La IA encaja con lenguaje o patrones difíciles de escribir como reglas, cuando se tolera cierto error.
- Crea una línea base simple para comparar.

<a id="evals"></a>
#### Evaluación offline y online (evals)

- **Offline:** un conjunto de casos reales y difíciles con criterios claros. Se corre antes de cambiar prompt, modelo o recuperación.
- Formas de calificar: comparación exacta o por código, otro LLM con una rúbrica, o personas. Valida al LLM juez contra juicios humanos.
- En RAG: **recall@k** (cuántos de los documentos relevantes aparecen entre los k primeros) y **fidelidad** (la respuesta se apoya en el contexto).
- **Online:** métricas de producto, pruebas A/B y feedback.
- Cada fallo en producción se agrega al conjunto de pruebas.

<a id="latencia-costo"></a>
#### Latencia, streaming y costo

- **Streaming** muestra la respuesta mientras se genera. Mejora la espera percibida, no el tiempo total.
- Mide el tiempo al primer token y el tiempo total, con percentiles (p95), no solo promedios.
- Para bajar costo y latencia: recorta contexto, limita la salida, usa un modelo más pequeño donde los evals lo permitan, usa prompt caching, paraleliza y procesa en batch lo que no sea urgente.

<a id="resiliencia-llm"></a>
#### Fallos del proveedor: timeouts, reintentos y fallbacks

- Pon siempre un timeout.
- Reintenta errores temporales (límite de solicitudes, sobrecarga, errores 5xx) con **backoff exponencial y jitter**, y un máximo de intentos.
- No reintentes errores de la solicitud (por ejemplo, 400 o 401).
- Respeta `retry-after` si el proveedor lo envía.
- **Fallback:** otro modelo, una respuesta más simple o un mensaje claro. El resto de la app debe seguir funcionando.

<a id="guardrails"></a>
#### Guardrails y validación de salidas

- Valida la entrada (tamaño, tipo, permisos).
- Valida la salida: esquema, rangos, identificadores que existan, contenido no permitido.
- Si la validación falla, reintenta un número limitado de veces o usa el fallback.
- Nunca ejecutes SQL o código generado sin control: usuario de solo lectura, listas permitidas y sandbox.

<a id="prompt-injection"></a>
#### Prompt injection y datos sensibles

- **Prompt injection:** texto del usuario o de un documento intenta cambiar las instrucciones.
- La **indirecta** llega en correos, páginas web o archivos que el modelo lee.
- Un prompt que diga "ignora instrucciones maliciosas" no es suficiente. La defensa fuerte está en el código: permisos mínimos, autorización por usuario y aprobación humana.
- Envía solo los datos necesarios. Enmascara datos personales y cuida qué guardas en logs.

<a id="observabilidad-llm"></a>
#### Observabilidad y trazas

- Una **traza** muestra los pasos de una solicitud: recuperación, llamadas al modelo y herramientas.
- Registra modelo, versión del prompt, tokens, latencia, errores e identificadores de documentos recuperados.
- Guardar prompts completos ayuda a depurar, pero puede incluir datos sensibles. Define acceso y retención.
- Pon alertas de errores, latencia y gasto.

<a id="feedback-humano"></a>
#### Feedback de usuarios y human-in-the-loop

- **Explícito:** pulgar arriba o abajo. **Implícito:** ediciones, reintentos, abandono.
- El feedback está sesgado, porque responde una minoría. Complétalo con muestreo y revisión.
- **Human-in-the-loop:** una persona aprueba antes de actuar cuando el error es caro o irreversible.

### Caso real público

En 2024, un tribunal de Columbia Británica responsabilizó a Air Canada por información incorrecta que su chatbot dio sobre una tarifa por duelo ([Moffatt v. Air Canada, 2024 BCCRT 149](https://www.canlii.org/en/bc/bccrt/doc/2024/2024bccrt149/2024bccrt149.html)). La lección para una entrevista: la empresa responde por lo que su asistente afirma. Las respuestas sobre políticas necesitan fuente verificable, evals y una vía hacia una persona.

### Ejemplo de diseño (inventado)

Función: resumir reseñas de clientes en un panel.

- Los resúmenes se generan en batch cada noche, no al abrir la página.
- La salida es JSON validado, con los identificadores de las reseñas citadas.
- Antes de cambiar el prompt, se corren 50 casos de evaluación.
- Si el proveedor falla, se muestra el último resumen con su fecha.
- Se lanza primero a pocos usuarios detrás de un feature flag.

### Errores comunes y trade-offs

- Lanzar porque "en las pruebas manuales se veía bien".
- Reintentar sin límite y empeorar una sobrecarga.
- No tener versión del prompt ni forma de revertir.
- Confiar en la salida del modelo como si fuera un dato validado.
- **Trade-off:** calidad contra latencia y costo. Decide con evals.
- **Trade-off:** más guardrails reducen riesgo, pero agregan latencia y rechazos falsos.

### Preguntas orales probables

**Tell me about an AI feature you would build for production. How do you start?**
> "I start with the user problem and a success metric. I build a small eval set from real examples and a simple baseline. Then I prototype, measure, and add validation, timeouts, fallbacks and tracing before a gradual rollout behind a feature flag."

**How do you know a prompt change is safe to ship?**
> "I run it against a versioned eval set that includes past failures, compare it with the current version, check cost and latency, and roll it out to a small percentage first with a quick way to roll back."

**The LLM provider is slow or down. What happens to your app?**
> "Calls have timeouts and limited retries with exponential backoff and jitter. If it still fails, I degrade gracefully with a cached or simpler response. The rest of the product keeps working."

**How do you protect against prompt injection?**
> "I assume any text the model reads can contain instructions. So the model never has more permissions than the user, sensitive actions need confirmation, and I validate tool arguments in code."

**How would you reduce the cost of an LLM feature?**
> "First I measure tokens per feature and per step. Then I trim context, cache repeated prefixes, batch non-urgent work, and route easy cases to a smaller model, checking each change with evals."

### Fuentes

- [Define success and build evals](https://platform.claude.com/docs/en/test-and-evaluate/develop-tests)
- [Streaming](https://platform.claude.com/docs/en/build-with-claude/streaming)
- [Prompt caching](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- [API errors](https://platform.claude.com/docs/en/api/errors)
- [OWASP: Prompt Injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)
- [OpenTelemetry: traces](https://opentelemetry.io/docs/concepts/signals/traces/)
