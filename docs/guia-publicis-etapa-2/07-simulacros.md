# Simulacros de entrevista

[Volver al plan](00-plan.md)

Dos simulacros de 40 minutos. Hazlos **en inglés, en voz alta y grabándote**. No abras ninguna solución hasta terminar el simulacro completo.

| Parte | Minutos |
| --- | --- |
| Presentación | 3 |
| Preguntas orales | 12 |
| Código | 12 |
| Diseño | 10 |
| Tus preguntas | 3 |

---

## Simulacro 1: IA en producción

### Presentación

> "Tell me about yourself and why this role."

Estructura: quién eres hoy, dos logros relevantes y por qué este puesto. Máximo 90 segundos.

### Preguntas orales

Unos 2 minutos por pregunta.

1. "Walk me through an AI-powered feature you built or would build, end to end."
2. "Your RAG assistant gave a confident wrong answer to a client. What do you do?"
3. "How do you decide whether a prompt or model change is safe to ship?"
4. "What would you monitor for this feature in production?"
5. "Tell me about a time you debugged a hard production issue."
6. "What don't you know yet for this role, and how would you learn it?"

<details>
<summary>Qué debe mencionar una buena respuesta</summary>

1. Problema y métrica, línea base, recuperación o modelo, validación, fallos, evals y lanzamiento gradual.
2. Contener y avisar, revisar la traza, separar recuperación de generación, corregir y agregar el caso a los evals.
3. Conjunto de evals versionado, comparación con la versión actual, costo y latencia, canary y rollback.
4. Errores, p95, costo, calidad (muestreo y feedback), recuperación y frescura del índice.
5. Formato STAR con un hecho real: tu acción concreta, el resultado y qué cambiaste después.
6. Una brecha real y concreta, lo que ya sabes relacionado y un plan de la primera semana.

</details>

### Código

> "Extend a retry helper: `call_with_retry(fn, max_attempts, deadline, clock, sleep)`. `fn` may raise `RateLimited(retry_after)`. Wait exactly `retry_after` seconds before retrying. Give up, re-raising the error, if attempts run out or if waiting would pass the total deadline in seconds."

<details>
<summary>Solución</summary>

```python
import time


class RateLimited(Exception):
    def __init__(self, retry_after):
        super().__init__(f"retry after {retry_after}s")
        self.retry_after = retry_after


def call_with_retry(fn, max_attempts=5, deadline=30.0, clock=time.monotonic, sleep=time.sleep):
    start = clock()
    for attempt in range(max_attempts):
        try:
            return fn()
        except RateLimited as error:
            out_of_time = clock() - start + error.retry_after > deadline
            if attempt == max_attempts - 1 or out_of_time:
                raise
            sleep(error.retry_after)


def scripted(*waits):
    pending = list(waits)

    def fn():
        if pending:
            raise RateLimited(pending.pop(0))
        return "ok"

    return fn


now = 0.0


def clock():
    return now


def sleep(seconds):
    global now
    now += seconds


assert call_with_retry(scripted(2, 3), clock=clock, sleep=sleep) == "ok"
assert now == 5
try:
    call_with_retry(scripted(20, 20), deadline=30, clock=clock, sleep=sleep)
    raise AssertionError("expected RateLimited")
except RateLimited:
    assert now == 25
```

</details>

### Diseño

Retoma el [caso 1](06-diseno-de-sistemas.md), el asistente interno, con este cambio:

> "Usage grew ten times and the monthly bill is now a problem. Leadership wants to cut cost by half without losing quality. What do you do?"

<details>
<summary>Qué debe mencionar una buena respuesta</summary>

Medir el costo por paso antes de cambiar nada. Luego: menos contexto y mejor reranking, prompt caching, caché de respuestas separada por permisos, modelo más pequeño para casos fáciles, límites por usuario y batch para lo no urgente. Cada cambio se valida con evals. Ser honesto si la meta no se alcanza sin perder calidad.

</details>

---

## Simulacro 2: datos, MLOps y arquitectura

### Presentación

> "Which project best shows you can work on data-intensive systems?"

### Preguntas orales

1. "Explain the difference between a data warehouse and a lakehouse."
2. "A nightly pipeline failed halfway. How do you recover safely?"
3. "How would you version and roll back a model?"
4. "Model accuracy dropped last week. How do you investigate?"
5. "How do two services stay consistent without a shared database?"
6. "Tell me about a technical disagreement with a teammate."

<details>
<summary>Qué debe mencionar una buena respuesta</summary>

1. Qué guarda cada uno, tablas transaccionales sobre almacenamiento abierto y uso conjunto para BI y ML.
2. Idempotencia, alcance del daño, reejecución o backfill, validación y aviso a consumidores.
3. Registro de código, datos y artefacto; alias en el registry; criterio de rollback.
4. Primero datos y cambios recientes, luego drift, skew y segmentos. No reentrenar sin diagnóstico.
5. Eventos, outbox, consumidores idempotentes, saga y consistencia eventual visible para el usuario.
6. Un hecho real, cómo escuchaste, qué evidencia usaste y el resultado, sin culpar a nadie.

</details>

### Código

> "`order_events` holds every version of each order. Return revenue per day, using only the latest version of each order and excluding cancelled ones."

```sql
CREATE TABLE order_events (order_id INT, version INT, day TEXT, status TEXT, amount INT);
INSERT INTO order_events VALUES
  (1, 1, '2026-03-01', 'paid',      100),
  (1, 2, '2026-03-01', 'cancelled', 100),
  (2, 1, '2026-03-01', 'paid',       40),
  (2, 2, '2026-03-01', 'paid',       50),
  (3, 1, '2026-03-02', 'paid',       70);
```

<details>
<summary>Solución</summary>

```sql
WITH latest AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY version DESC) AS rn
  FROM order_events
)
SELECT day, SUM(amount) AS revenue
FROM latest
WHERE rn = 1 AND status <> 'cancelled'
GROUP BY day
ORDER BY day;
```

| day | revenue |
| --- | --- |
| 2026-03-01 | 50 |
| 2026-03-02 | 70 |

**El error típico:** filtrar `cancelled` antes de quedarse con la última versión. Así el pedido 1 reaparece como pagado.

</details>

### Diseño

Retoma el [caso 2](06-diseno-de-sistemas.md), la predicción de abandono, con este cambio:

> "The business now wants to react during the user's session, for example offering a discount when someone is about to cancel. What changes?"

<details>
<summary>Qué debe mencionar una buena respuesta</summary>

Confirmar que el valor justifica el costo. Servir en línea con latencia definida, features en tiempo real con la misma lógica que en entrenamiento, eventos en streaming, fallback si el modelo no responde, shadow antes de activar y grupo de control para medir el efecto del descuento.

</details>

---

## Cómo autoevaluarte

Escucha la grabación y puntúa de 1 a 3 cada criterio.

| Criterio | 1 | 3 |
| --- | --- | --- |
| Aclaré antes de responder | Empecé de inmediato | Pregunté lo que cambiaba el diseño |
| Estructura | Ideas sueltas | Respuesta, ejemplo y trade-off |
| Honestidad | Inventé | Separé lo que sé de lo que supongo |
| Trade-offs | No mencioné | Los di sin que me preguntaran |
| Brevedad | Más de 3 minutos | Entre 1 y 2 minutos |
| Código | No funcionó o trabajé en silencio | Funcionó, lo probé y lo expliqué |

Repite en voz alta las dos respuestas más débiles.

**Simulacro interactivo:** también puedes pedirme en Claude Code: "Hazme una entrevista en inglés del simulacro 1, una pregunta a la vez, y corrígeme al final".
