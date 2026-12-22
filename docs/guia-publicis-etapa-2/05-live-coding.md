# Ejercicios de live coding

[Volver al plan](00-plan.md)

## Cómo practicar

1. Pon un temporizador con el tiempo indicado.
2. Antes de escribir, **di en voz alta** en inglés cómo entiendes el problema.
3. Pregunta por casos límite.
4. Escribe la versión simple primero. Mejora después.
5. Abre la solución solo al terminar o al acabarse el tiempo.

Frases útiles:

- "Let me restate the problem to make sure I understand it."
- "Can the input be empty? Can there be duplicates?"
- "I'll start with a simple solution and then optimize it."
- "Let me walk through an example."
- "The complexity is O(n log n) because of the sort."

No se necesitan claves de API ni paquetes. Python: `python3 archivo.py`. TypeScript: `node archivo.ts` (Node 22.18 o posterior). SQL: SQLite reciente o cualquier warehouse.

Las soluciones usan `assert`. Si el programa termina sin errores, las pruebas pasaron.

---

## Python

### Ejercicio 1: búsqueda por similitud (15 min)

> Implement `top_k(query, docs, k)`. `docs` is a list of `(id, vector)`. Return the ids of the `k` vectors with the highest cosine similarity to `query`, best first. A zero vector has similarity 0.

**Pistas:** `cos = dot / (norm_a * norm_b)`. Cuida la división por cero.

<details>
<summary>Solución</summary>

```python
import heapq
import math


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b, strict=True))
    norm = math.hypot(*a) * math.hypot(*b)
    return dot / norm if norm else 0.0


def top_k(query, docs, k):
    best = heapq.nlargest(k, docs, key=lambda d: cosine(query, d[1]))
    return [doc_id for doc_id, _ in best]


docs = [("a", [1, 0]), ("b", [0, 1]), ("c", [1, 1]), ("z", [0, 0])]
assert top_k([1, 0], docs, 2) == ["a", "c"]
assert top_k([1, 0], docs, 0) == []
assert len(top_k([1, 0], docs, 10)) == 4
```

**Explicación:** `heapq.nlargest` cuesta O(n log k), mejor que ordenar todo. `strict=True` falla si las dimensiones no coinciden, en lugar de truncar en silencio.

</details>

**Seguimiento:** ¿Qué harías con 50 millones de vectores? (Índice ANN.) ¿Y si normalizas los vectores al indexar? (Basta el producto punto.)

### Ejercicio 2: chunking con solapamiento (15 min)

> Implement `chunk(text, size, overlap)`. Split the text into chunks of at most `size` words. Consecutive chunks share `overlap` words. Reject invalid parameters.

**Pistas:** el avance es `size - overlap`. Si es 0 o negativo, el ciclo no termina.

<details>
<summary>Solución</summary>

```python
def chunk(text, size, overlap):
    if size <= 0 or not 0 <= overlap < size:
        raise ValueError("need size > 0 and 0 <= overlap < size")
    words = text.split()
    chunks = []
    for start in range(0, len(words), size - overlap):
        chunks.append(" ".join(words[start : start + size]))
        if start + size >= len(words):
            break
    return chunks


assert chunk("a b c d e", 3, 1) == ["a b c", "c d e"]
assert chunk("a b c d", 3, 1) == ["a b c", "c d"]
assert chunk("", 3, 1) == []
try:
    chunk("a b", 2, 2)
    raise AssertionError("expected ValueError")
except ValueError:
    pass
```

**Explicación:** el `break` evita un último fragmento que solo repite el final del anterior.

</details>

**Seguimiento:** contar tokens en lugar de palabras, cortar por títulos o párrafos, y guardar el origen de cada fragmento.

### Ejercicio 3: reintentos con backoff (20 min)

> Implement `call_with_retry(fn, max_attempts, base_delay)`. Retry only on `TransientError`, with exponential backoff and jitter. Re-raise the last error when attempts run out. Make it testable without real waiting.

**Pistas:** recibe `sleep` como parámetro. La espera máxima del intento `n` es `base_delay * 2 ** n`.

<details>
<summary>Solución</summary>

```python
import random
import time


class TransientError(Exception):
    pass


def call_with_retry(fn, max_attempts=4, base_delay=0.5, sleep=time.sleep):
    for attempt in range(max_attempts):
        try:
            return fn()
        except TransientError:
            if attempt == max_attempts - 1:
                raise
            sleep(random.uniform(0, base_delay * 2**attempt))


def flaky(failures):
    state = {"calls": 0}

    def fn():
        state["calls"] += 1
        if state["calls"] <= failures:
            raise TransientError()
        return state["calls"]

    return fn


waits = []
assert call_with_retry(flaky(2), sleep=waits.append) == 3
assert len(waits) == 2 and waits[0] <= 0.5 and waits[1] <= 1.0
try:
    call_with_retry(flaky(9), max_attempts=3, sleep=waits.append)
    raise AssertionError("expected TransientError")
except TransientError:
    pass
```

**Explicación:** el jitter reparte los reintentos de muchos clientes en el tiempo. Los demás errores se propagan de inmediato.

</details>

**Seguimiento:** respetar `retry-after`, poner un límite de tiempo total y explicar por qué la operación debe ser idempotente.

### Ejercicio 4: validar la salida de un LLM (20 min)

> `llm(prompt)` returns a string that should be JSON: `{"sentiment": "positive" | "neutral" | "negative", "confidence": number between 0 and 1}`. Implement `classify(text, llm)`. Validate the output, retry once if invalid, then return `None`.

**Pistas:** `json.loads` puede devolver una lista o un número. En Python, `True` es instancia de `int`.

<details>
<summary>Solución</summary>

```python
import json

LABELS = ("positive", "neutral", "negative")


def parse(raw):
    try:
        data = json.loads(raw)
    except json.JSONDecodeError:
        return None
    if not isinstance(data, dict):
        return None
    label, score = data.get("sentiment"), data.get("confidence")
    if label not in LABELS:
        return None
    if isinstance(score, bool) or not isinstance(score, (int, float)):
        return None
    if not 0 <= score <= 1:
        return None
    return {"sentiment": label, "confidence": score}


def classify(text, llm, attempts=2):
    prompt = (
        "Classify the sentiment of the review inside the tags. "
        'Reply only with JSON: {"sentiment": "positive|neutral|negative", '
        f'"confidence": 0-1}}\n<review>{text}</review>'
    )
    for _ in range(attempts):
        result = parse(llm(prompt))
        if result:
            return result
    return None


ok = '{"sentiment": "positive", "confidence": 0.9}'
replies = iter(["not json", ok])
assert classify("great", lambda _: next(replies))["sentiment"] == "positive"
assert classify("x", lambda _: "[1]") is None
assert parse('{"sentiment": "positive", "confidence": true}') is None
assert parse('{"sentiment": "positive", "confidence": 7}') is None
```

**Explicación:** la salida del modelo es una entrada no confiable. Pasar `llm` como parámetro permite probar sin red.

</details>

**Seguimiento:** usar salidas estructuradas del proveedor, medir la tasa de fallos y decidir qué hace la app con `None`.

### Ejercicio 5: concurrencia limitada (25 min)

> Implement `embed_all(texts, embed, limit, timeout)`. `embed` is async. Run at most `limit` calls at once, keep the input order, and return `None` for calls that time out.

**Pistas:** `asyncio.Semaphore`, `asyncio.wait_for` y `asyncio.gather`.

<details>
<summary>Solución</summary>

```python
import asyncio


async def embed_all(texts, embed, limit=5, timeout=1.0):
    semaphore = asyncio.Semaphore(limit)

    async def one(text):
        async with semaphore:
            try:
                return await asyncio.wait_for(embed(text), timeout)
            except TimeoutError:
                return None

    return await asyncio.gather(*(one(t) for t in texts))


async def main():
    running = peak = 0

    async def fake_embed(text):
        nonlocal running, peak
        running += 1
        peak = max(peak, running)
        try:
            await asyncio.sleep(1 if text == "slow" else 0.01)
            return len(text)
        finally:
            running -= 1

    result = await embed_all(["a", "slow", "ccc", "dd"], fake_embed, 2, 0.1)
    assert result == [1, None, 3, 2]
    assert peak == 2


asyncio.run(main())
```

**Explicación:** el límite protege la cuota del proveedor. El timeout empieza **después** de obtener el turno. `gather` conserva el orden.

</details>

**Seguimiento:** enviar textos en lotes, reintentar los `None` y decir qué pasa si `embed` usa código bloqueante (detiene el event loop).

---

## SQL

En cada ejercicio, ejecuta primero el bloque de datos.

### Ejercicio 6: deduplicar (15 min)

> `raw_customers` has several rows per customer. Return the most recent row per `customer_id`, ordered by `customer_id`. If two rows share `updated_at`, keep the one with the highest `load_id`.

```sql
CREATE TABLE raw_customers (load_id INT, customer_id INT, email TEXT, updated_at TEXT);
INSERT INTO raw_customers VALUES
  (1, 1, 'old@x.com', '2026-01-01'),
  (2, 1, 'new@x.com', '2026-03-01'),
  (3, 2, 'b@x.com',   '2026-02-01'),
  (4, 2, 'b2@x.com',  '2026-02-01');
```

**Pista:** `ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)`.

<details>
<summary>Solución</summary>

```sql
WITH ranked AS (
  SELECT customer_id, email,
         ROW_NUMBER() OVER (
           PARTITION BY customer_id
           ORDER BY updated_at DESC, load_id DESC
         ) AS rn
  FROM raw_customers
)
SELECT customer_id, email FROM ranked WHERE rn = 1 ORDER BY customer_id;
```

| customer_id | email |
| --- | --- |
| 1 | new@x.com |
| 2 | b2@x.com |

**Explicación:** el desempate por `load_id` hace el resultado determinista. En Databricks puedes filtrar con `QUALIFY rn = 1` y omitir el filtro externo.

</details>

**Seguimiento:** ¿por qué no basta `GROUP BY` con `MAX(updated_at)`? (Devuelve dos filas si hay empate y no trae la fila completa.)

### Ejercicio 7: top N por grupo (20 min)

> For each client, return the two campaigns with the highest total spend. Order by client, then spend descending.

```sql
CREATE TABLE ad_spend (client TEXT, campaign TEXT, day TEXT, amount INT);
INSERT INTO ad_spend VALUES
  ('acme', 'spring', '2026-03-01', 100),
  ('acme', 'spring', '2026-03-02', 150),
  ('acme', 'brand',  '2026-03-01', 300),
  ('acme', 'test',   '2026-03-01', 10),
  ('zeta', 'launch', '2026-03-01', 80);
```

**Pista:** agrega primero y ordena después.

<details>
<summary>Solución</summary>

```sql
WITH totals AS (
  SELECT client, campaign, SUM(amount) AS spend
  FROM ad_spend
  GROUP BY client, campaign
),
ranked AS (
  SELECT *, DENSE_RANK() OVER (PARTITION BY client ORDER BY spend DESC) AS pos
  FROM totals
)
SELECT client, campaign, spend FROM ranked
WHERE pos <= 2
ORDER BY client, spend DESC, campaign;
```

| client | campaign | spend |
| --- | --- | --- |
| acme | brand | 300 |
| acme | spring | 250 |
| zeta | launch | 80 |

**Explicación:** pregunta qué hacer con los empates. `DENSE_RANK` los incluye todos y puede devolver más de dos filas. `ROW_NUMBER` devuelve exactamente dos.

</details>

**Seguimiento:** agrega el porcentaje que cada campaña representa del total del cliente (`SUM(spend) OVER (PARTITION BY client)`).

### Ejercicio 8: joins que multiplican filas (20 min)

> Return, per order, the order amount, the number of items and the total paid. The query below is wrong. Find out why and fix it.

```sql
CREATE TABLE orders (id INT, amount INT);
CREATE TABLE items (order_id INT, sku TEXT);
CREATE TABLE payments (order_id INT, paid INT);
INSERT INTO orders VALUES (1, 100), (2, 50);
INSERT INTO items VALUES (1, 'a'), (1, 'b'), (1, 'c');
INSERT INTO payments VALUES (1, 60), (1, 40);
```

Consulta con el error:

```sql
SELECT o.id, o.amount, COUNT(i.sku) AS items, SUM(p.paid) AS paid
FROM orders o
LEFT JOIN items i ON i.order_id = o.id
LEFT JOIN payments p ON p.order_id = o.id
GROUP BY o.id, o.amount
ORDER BY o.id;
```

**Pista:** ¿cuántas filas produce el pedido 1 antes de agrupar?

<details>
<summary>Solución</summary>

```sql
WITH i AS (SELECT order_id, COUNT(*) AS items FROM items GROUP BY order_id),
     p AS (SELECT order_id, SUM(paid) AS paid FROM payments GROUP BY order_id)
SELECT o.id, o.amount, COALESCE(i.items, 0) AS items, COALESCE(p.paid, 0) AS paid
FROM orders o
LEFT JOIN i ON i.order_id = o.id
LEFT JOIN p ON p.order_id = o.id
ORDER BY o.id;
```

| id | amount | items | paid |
| --- | --- | --- | --- |
| 1 | 100 | 3 | 100 |
| 2 | 50 | 0 | 0 |

**Explicación:** 3 artículos por 2 pagos producen 6 filas, así que la consulta original da 6 artículos y 300 pagados. Agrega cada tabla a su grano **antes** de unir.

</details>

**Seguimiento:** ¿qué prueba de calidad detectaría esto? (Comparar el total del reporte con el de la tabla de origen.)

### Ejercicio 9: carga idempotente (20 min)

> Load `staging` into `daily_sales`. Running the load twice must give the same result. Existing days must be updated with the new value.

```sql
CREATE TABLE daily_sales (day TEXT PRIMARY KEY, total INT);
CREATE TABLE staging (day TEXT, total INT);
INSERT INTO daily_sales VALUES ('2026-03-01', 10);
INSERT INTO staging VALUES ('2026-03-01', 15), ('2026-03-02', 20);
```

**Pista:** un `INSERT` simple falla o duplica. Busca *upsert*.

<details>
<summary>Solución</summary>

```sql
INSERT INTO daily_sales (day, total)
SELECT day, total FROM staging WHERE true
ON CONFLICT (day) DO UPDATE SET total = excluded.total;

INSERT INTO daily_sales (day, total)
SELECT day, total FROM staging WHERE true
ON CONFLICT (day) DO UPDATE SET total = excluded.total;

SELECT day, total FROM daily_sales ORDER BY day;
```

| day | total |
| --- | --- |
| 2026-03-01 | 15 |
| 2026-03-02 | 20 |

**Explicación:** se ejecuta dos veces a propósito. `ON CONFLICT` es de SQLite y PostgreSQL; `WHERE true` evita una ambigüedad de sintaxis en SQLite. En Databricks se usa `MERGE`:

```
MERGE INTO daily_sales AS t
USING staging AS s ON t.day = s.day
WHEN MATCHED THEN UPDATE SET t.total = s.total
WHEN NOT MATCHED THEN INSERT (day, total) VALUES (s.day, s.total);
```

</details>

**Seguimiento:** ¿qué pasa si `staging` trae dos filas para el mismo día? (Hay que deduplicar antes; `MERGE` falla si varias filas de origen actualizan la misma fila.)

---

## TypeScript / Node

### Ejercicio 10: leer un stream de un LLM (25 min)

> Implement `readLines(stream)`, an async generator over a `ReadableStream<Uint8Array>` that yields complete lines. A chunk may cut a line, or a multi-byte character, in half.

**Pistas:** `TextDecoder` con `{ stream: true }` y un buffer para la línea incompleta.

<details>
<summary>Solución</summary>

```ts
import assert from "node:assert/strict";

async function* readLines(stream: ReadableStream<Uint8Array>) {
  const decoder = new TextDecoder();
  let buffer = "";
  for await (const chunk of stream) {
    buffer += decoder.decode(chunk, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    yield* lines;
  }
  buffer += decoder.decode();
  if (buffer) yield buffer;
}

const bytes = new TextEncoder().encode("año\nniño\nfin");
const stream = new ReadableStream<Uint8Array>({
  start(controller) {
    for (const byte of bytes) controller.enqueue(Uint8Array.of(byte));
    controller.close();
  },
});

const lines: string[] = [];
for await (const line of readLines(stream)) lines.push(line);
assert.deepEqual(lines, ["año", "niño", "fin"]);
```

**Explicación:** la prueba envía un byte por vez, el peor caso. Sin `{ stream: true }`, la `ñ` partida saldría como `�`.

</details>

**Seguimiento:** cancelar cuando el usuario cierra la página, y manejar un error a mitad del stream.

### Ejercicio 11: fetch con timeout y reintentos (20 min)

> Implement `getJson(url, options)`. Each attempt has a timeout. Retry on network errors, timeouts, 429 and 5xx. Do not retry other 4xx.

**Pistas:** `fetch` no rechaza con un 500. Usa `AbortSignal.timeout`.

<details>
<summary>Solución</summary>

```ts
import assert from "node:assert/strict";

class HttpError extends Error {
  status: number;
  constructor(status: number) {
    super(`HTTP ${status}`);
    this.status = status;
  }
}

interface Options {
  attempts?: number;
  timeoutMs?: number;
  baseMs?: number;
  fetchFn?: typeof fetch;
}

async function getJson(url: string, options: Options = {}): Promise<unknown> {
  const { attempts = 3, timeoutMs = 5000, baseMs = 200, fetchFn = fetch } = options;
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetchFn(url, { signal: AbortSignal.timeout(timeoutMs) });
      if (!response.ok) throw new HttpError(response.status);
      return await response.json();
    } catch (error) {
      const permanent =
        error instanceof HttpError && error.status !== 429 && error.status < 500;
      if (permanent || attempt >= attempts) throw error;
      const delay = Math.random() * baseMs * 2 ** (attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}

function fake(...statuses: number[]) {
  const state = { calls: 0 };
  const fetchFn: typeof fetch = async () => {
    const status = statuses[state.calls++];
    return new Response('{"ok":true}', { status });
  };
  return { state, fetchFn };
}

const retried = fake(503, 429, 200);
assert.deepEqual(await getJson("x", { fetchFn: retried.fetchFn, baseMs: 1 }), { ok: true });
assert.equal(retried.state.calls, 3);

const rejected = fake(400, 200);
await assert.rejects(getJson("x", { fetchFn: rejected.fetchFn, baseMs: 1 }), /HTTP 400/);
assert.equal(rejected.state.calls, 1);
```

**Explicación:** solo se reintenta lo temporal. `fetchFn` se inyecta para probar sin red. Esto es seguro para `GET`; un `POST` necesitaría una idempotency key.

</details>

**Seguimiento:** respetar `Retry-After` y combinar la señal del usuario con la del timeout (`AbortSignal.any`).

### Ejercicio 12: idempotency key (25 min)

> Implement `idempotent(handler)`. Calls with the same key must run `handler` only once, even if they arrive concurrently. If it fails, a later call with that key may try again.

**Pista:** guarda la **promesa**, no el resultado.

<details>
<summary>Solución</summary>

```ts
import assert from "node:assert/strict";

function idempotent<I, O>(handler: (input: I) => Promise<O>) {
  const results = new Map<string, Promise<O>>();
  return (key: string, input: I): Promise<O> => {
    let result = results.get(key);
    if (!result) {
      result = handler(input).catch((error) => {
        results.delete(key);
        throw error;
      });
      results.set(key, result);
    }
    return result;
  };
}

let runs = 0;
let fail = true;
const create = idempotent(async (amount: number) => {
  runs++;
  if (fail) {
    fail = false;
    throw new Error("boom");
  }
  return { id: runs, amount };
});

await assert.rejects(create("k1", 10), /boom/);
const [a, b] = await Promise.all([create("k1", 10), create("k1", 10)]);
assert.equal(a, b);
assert.equal(runs, 2);
```

**Explicación:** entre `get` y `set` no hay `await`, así que dos solicitudes no se cuelan en el mismo proceso.

</details>

**Seguimiento (muy probable):** ¿y con cuatro instancias? El `Map` no sirve. Guarda la clave en una base compartida con restricción única, define una expiración y rechaza la misma clave con un contenido distinto.
