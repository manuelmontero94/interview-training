# Diseño de sistemas

[Volver al plan](00-plan.md)

## Método para responder (30 a 40 minutos en la entrevista)

No empieces dibujando. Sigue estos pasos y **anúncialos**.

| Paso | Minutos | Qué haces | Frase en inglés |
| --- | --- | --- | --- |
| 1. Aclarar | 5 | Usuarios, escala, frescura, costo del error | "Before designing, I'd like to clarify a few things." |
| 2. Definir éxito | 2 | Métricas de negocio y técnicas | "We'd consider this successful if..." |
| 3. Diseño simple | 8 | La versión mínima que funciona | "I'll start with the simplest version that could work." |
| 4. Profundizar | 10 | Lo más riesgoso: datos, modelo o permisos | "The riskiest part is... let me go deeper there." |
| 5. Fallos | 5 | Qué se rompe y cómo se degrada | "What happens if this dependency is down?" |
| 6. Operación | 5 | Evaluación, monitoreo, despliegue, costo | "To operate this in production I'd..." |

Reglas:

- Cada componente que agregues debe resolver un problema que puedas nombrar.
- Di los trade-offs sin que te los pidan.
- Si no conoces un producto, describe la capacidad: "a managed vector index".

**Cómo practicar:** lee el enunciado, pon 20 minutos, dibuja en papel y explica en voz alta. Después abre la solución y compara. No hay una única respuesta correcta.

---

## Caso 1: asistente de conocimiento interno

> "Design an assistant that lets employees ask questions about internal documents: policies, campaign reports and client briefs. Some documents are confidential to specific client teams."

<details>
<summary>Solución modelo</summary>

### Preguntas de aclaración

- ¿Cuántos documentos y usuarios? (Supuesto: 100 000 documentos, 2 000 usuarios.)
- ¿Cada cuánto cambian? ¿Cuánto puede tardar en verse un cambio?
- ¿Dónde viven los permisos?
- ¿Idiomas? ¿Se necesitan citas? ¿Qué pasa si la respuesta está mal?

### Arquitectura

```
Ingesta:  fuentes -> cola -> parser -> chunks + permisos -> embeddings -> índice híbrido
Consulta: UI -> gateway (auth) -> servicio de chat -> búsqueda con filtro de permisos
              -> reranker -> LLM (streaming) -> respuesta con citas
Operación: trazas, evals, feedback
```

- Los permisos vienen del token del usuario, nunca del texto de la pregunta.
- La ingesta es asíncrona e incremental. También propaga **borrados** y cambios de permisos.
- Sin evidencia suficiente, responde que no sabe y muestra documentos cercanos.

### Trade-offs

- `pgvector` es más simple de operar. Un motor de búsqueda dedicado escala y combina mejor.
- Filtrar permisos en la búsqueda es más seguro que filtrar después.
- El reranker mejora la precisión, pero añade latencia.
- Empezar sin agente: un flujo fijo es más fácil de probar.

### Fallos posibles

| Fallo | Respuesta |
| --- | --- |
| Proveedor del LLM caído | Mostrar los resultados de búsqueda sin resumen |
| Índice desactualizado | Alerta por retraso de ingesta; mostrar fecha del documento |
| Un documento contiene instrucciones maliciosas | El asistente no tiene herramientas de escritura |
| Fuga entre clientes | Pruebas automáticas de permisos; caché separada por permisos |

### Métricas

- Recuperación: recall@k. Generación: fidelidad y citas correctas.
- Producto: preguntas resueltas, feedback, usuarios que vuelven.
- Operación: p95, tiempo al primer token, costo por pregunta.

</details>

**Repreguntas para practicar:** "How do you evaluate it before launch?" · "A user says an answer is wrong. What do you do?"

## Caso 2: predicción de abandono

> "Marketing wants to know which customers are likely to churn in the next 60 days so they can target them with offers. Data is in a lakehouse. Design it end to end."

<details>
<summary>Solución modelo</summary>

### Preguntas de aclaración

- ¿Qué significa "abandono"? (Ejemplo: sin compras en 60 días.)
- ¿Qué hace marketing con el puntaje y con qué frecuencia?
- ¿Cuánto cuesta una oferta y cuánto vale retener un cliente?
- ¿Hay historia suficiente y etiquetas confiables?

### Arquitectura

```
fuentes -> bronze -> silver -> gold (features por cliente y fecha)
                                  |
                     entrenamiento (MLflow) -> registry (alias champion)
                                  |
                     job semanal de scoring batch -> tabla de puntajes -> CRM y dashboard
```

- **Batch**, porque marketing actúa por campañas. No hace falta un servicio en línea.
- Features con **point-in-time correctness** para no filtrar el futuro.
- División **temporal** para evaluar.
- Línea base: una regla de recencia. El modelo debe superarla.

### Trade-offs

- Gradient boosting suele funcionar bien en datos tabulares y es más simple que una red neuronal.
- Exactitud no sirve con clases desbalanceadas. Usa precisión en el top N, recall y calibración.
- Predecir abandono no es predecir quién responde a una oferta. Eso es **uplift modeling**.

### Fallos posibles

| Fallo | Respuesta |
| --- | --- |
| Datos de una fuente llegan tarde | Validación de frescura; no publicar puntajes incompletos |
| Drift por una temporada | Monitoreo y comparación por segmento |
| La campaña cambia el comportamiento | Mantener un grupo de control sin oferta |
| Modelo nuevo peor | Puerta de calidad y vuelta al alias anterior |

### Métricas

- Modelo: precisión y recall en el top N, calibración.
- Negocio: retención incremental frente al grupo de control.
- Pipeline: éxito, duración y frescura.

</details>

**Repreguntas para practicar:** "Labels arrive 60 days late. How do you monitor?" · "When would you move to real-time scoring?"

## Caso 3: preguntas en lenguaje natural sobre datos

> "Business users want to ask questions like 'What was spend by client last month?' and get an answer from the data warehouse, without writing SQL."

<details>
<summary>Solución modelo</summary>

### Preguntas de aclaración

- ¿Qué métricas y tablas entran en la primera versión?
- ¿Quién puede ver qué datos?
- ¿Se acepta que el sistema pida aclaración?
- ¿Ya existe una capa semántica o dashboards?

### Arquitectura

```
UI -> gateway -> servicio de consultas
  1. recupera definiciones de métricas y esquema relevante
  2. LLM genera la consulta
  3. validador: solo SELECT, tablas permitidas, límites
  4. ejecuta con la identidad del usuario, solo lectura, con timeout
  5. devuelve tabla o gráfico, la consulta y las definiciones usadas
```

- La **capa semántica** evita que el modelo invente qué es "spend".
- Los permisos los aplica el warehouse, no el prompt.
- Ante ambigüedad, pregunta: "¿gasto facturado o ejecutado?".

### Trade-offs

- Generar SQL libre es flexible, pero falla más. Elegir entre métricas definidas es más limitado y más fiable.
- Empezar con pocas tablas bien documentadas.
- Cachear consultas frecuentes reduce costo, respetando permisos.

### Fallos posibles

| Fallo | Respuesta |
| --- | --- |
| SQL válido con resultado incorrecto (el más peligroso) | Mostrar la consulta y los filtros; evals con respuestas conocidas |
| Consulta muy costosa | Límites de filas, tiempo y cómputo |
| Error de sintaxis | Un reintento con el mensaje de error, y luego pedir reformular |
| Cambia el esquema | Evals en CI para detectarlo |

### Métricas

- **Exactitud por resultado:** comparar los datos devueltos, no el texto del SQL.
- Tasa de aclaraciones y de fallos, latencia, costo por consulta.
- Uso repetido.

</details>

**Repreguntas para practicar:** "How do you know the number is right?" · "How do you stop someone from querying data they shouldn't see?"
