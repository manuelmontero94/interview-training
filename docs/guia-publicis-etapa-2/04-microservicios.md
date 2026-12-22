# Microservicios (tema 5)

[Volver al plan](00-plan.md)

Un **microservicio** es un servicio pequeño, con una responsabilidad de negocio clara, que se despliega de forma independiente. La idea central para la entrevista: los microservicios cambian complejidad de código por complejidad de red, datos y operación.

## Conceptos

<a id="monolito"></a>
### Monolito o microservicios

| | Monolito | Microservicios |
| --- | --- | --- |
| Despliegue | Todo junto | Cada servicio por separado |
| Escalado | Toda la app | Solo lo que lo necesita |
| Transacciones | Simples, en una base | Distribuidas, difíciles |
| Operación | Sencilla | Requiere automatización y observabilidad |

- Empieza simple. Un **monolito modular** suele ser una buena primera opción.
- Separa un servicio cuando tiene un equipo propio, escala distinto, necesita otro ritmo de despliegue o debe aislar fallos.
- Migración gradual: patrón **strangler fig**, que mueve funciones de una en una.

<a id="comunicacion"></a>
### Comunicación síncrona y asíncrona

- **Síncrona** (REST, gRPC): quien llama espera. Simple, pero acopla la disponibilidad.
- **Asíncrona** (colas y eventos): quien envía sigue. Absorbe picos y tolera caídas, pero la respuesta llega después.
- **Cola:** cada mensaje lo procesa un consumidor. **Pub/sub:** cada suscriptor recibe una copia.
- **Dead-letter queue:** guarda mensajes que fallan repetidamente.
- En IA: una tarea larga (procesar 500 documentos) va a una cola. La API responde `202 Accepted` con un identificador para consultar el estado.

<a id="resiliencia"></a>
### Timeouts, reintentos y circuit breaker

- **Timeout:** toda llamada de red lo necesita.
- **Reintentos:** solo para errores temporales y operaciones idempotentes, con backoff y jitter, y con un máximo.
- **Circuit breaker:** tras muchos fallos, deja de llamar por un tiempo (*open*), luego prueba unas pocas llamadas (*half-open*).
- **Bulkhead:** separa recursos para que un fallo no los agote todos.
- Reintentos en varias capas se multiplican y empeoran una caída.

<a id="idempotencia"></a>
### Idempotencia

- Repetir la operación tiene el mismo efecto que hacerla una vez.
- En HTTP, `GET`, `PUT` y `DELETE` son idempotentes por definición. `POST` no.
- Para `POST`: el cliente envía una **idempotency key**. El servidor la guarda con restricción única y devuelve el mismo resultado si se repite.
- Los consumidores de mensajes deben ser idempotentes, porque los mensajes pueden llegar dos veces.

<a id="consistencia"></a>
### Una base de datos por servicio y consistencia eventual

- Cada servicio es dueño de sus datos. Otros los obtienen por su API o sus eventos.
- Compartir una base acopla los despliegues.
- **Consistencia eventual:** las copias coinciden después de un rato. La interfaz debe contemplarlo, por ejemplo con el estado "procesando".
- Para analítica, los datos de varios servicios se juntan en un warehouse, no con joins entre bases de producción.

<a id="saga-outbox"></a>
### Saga y transactional outbox

- **Saga:** una operación distribuida como serie de transacciones locales. Si un paso falla, se ejecutan **compensaciones** (por ejemplo, reembolsar). Puede ser **orquestada** (un coordinador) o **coreografiada** (por eventos).
- **Problema de doble escritura:** guardar en la base y publicar un evento no es atómico.
- **Outbox:** guarda el dato y el evento en la misma transacción. Otro proceso publica el evento. Puede publicarlo dos veces, así que el consumidor debe ser idempotente.

<a id="api-gateway"></a>
### API gateway

- Punto de entrada único: enrutamiento, autenticación, límites de tasa y TLS.
- **BFF** (backend for frontend): una capa por tipo de cliente.
- No pongas lógica de negocio en el gateway.
- Un **AI gateway** aplica la misma idea a los modelos: claves, cuotas, registro de costos y fallback entre proveedores.

<a id="observabilidad"></a>
### Logs, métricas y trazas distribuidas

- **Logs:** eventos, idealmente estructurados.
- **Métricas:** números en el tiempo. Vigila latencia, tráfico, errores y saturación.
- **Trazas:** el recorrido de una solicitud entre servicios, unido por un `trace_id` propagado en las cabeceras.
- **Health checks** en Kubernetes: si falla **liveness**, reinicia el contenedor. Si falla **readiness**, deja de enviarle tráfico. No hagas que liveness dependa de una base externa.

<a id="contratos"></a>
### Contratos y versionado de APIs

- El contrato se describe con OpenAPI, Protobuf o un esquema de eventos.
- Cambios compatibles: agregar campos opcionales. Los consumidores ignoran lo que no conocen.
- Cambios incompatibles: nueva versión, período de convivencia y aviso.
- **Contract tests:** verifican que el proveedor siga cumpliendo lo que cada consumidor usa.

## Ejemplo de aplicación (inventado)

Una funcionalidad que genera resúmenes de campañas.

```
web -> API gateway -> summaries-api -- guarda job + outbox --> cola -> summary-worker -> LLM
                           |                                             |
                        202 + jobId                            guarda resultado y publica evento
```

- El worker escala según el tamaño de la cola, sin escalar la API.
- El `jobId` sirve de idempotency key: no se paga dos veces al LLM por el mismo trabajo ya terminado.
- Si el proveedor falla, hay reintentos y después dead-letter queue.

## Errores comunes y trade-offs

- **Monolito distribuido:** servicios que deben desplegarse juntos.
- Cadenas largas de llamadas síncronas: la latencia se suma y la disponibilidad baja.
- Reintentar un cobro sin idempotency key.
- Crear microservicios para un equipo pequeño sin automatización.
- **Trade-off:** independencia de equipos contra costo de operación.
- **Trade-off:** eventos desacoplan, pero el flujo es más difícil de seguir.

## Preguntas orales probables

**When would you choose microservices over a monolith?**
> "When teams need to deploy independently or parts have very different scaling or reliability needs. Otherwise I'd start with a modular monolith, because microservices add network, data and operational complexity."

**How do services communicate, and how do you choose?**
> "Synchronous calls when the caller needs the answer now. Messaging for long or bursty work, or when I don't want one service's outage to stop another."

**How do you keep data consistent across services?**
> "Each service owns its data. For multi-step operations I use a saga with compensating actions, and an outbox so that state changes and events don't get out of sync."

**A downstream service is slow. How do you protect yours?**
> "Timeouts, limited retries with backoff, a circuit breaker, isolated connection pools, and a degraded response when possible."

**Where would you put an LLM call in a microservice architecture?**
> "Behind its own service or worker, so provider limits, keys, retries and cost tracking live in one place. Long jobs go through a queue."

**How do you debug a request that crosses five services?**
> "With distributed tracing. A trace ID propagated across calls shows where time went or where it failed, and I correlate it with structured logs."

## Fuentes

- [Martin Fowler: Microservices](https://martinfowler.com/articles/microservices.html)
- [microservices.io: Saga](https://microservices.io/patterns/data/saga.html)
- [microservices.io: Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html)
- [Azure: Circuit Breaker pattern](https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker)
- [RFC 9110: idempotent methods](https://www.rfc-editor.org/rfc/rfc9110#name-idempotent-methods)
- [Kubernetes: liveness and readiness probes](https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/)
- [OpenTelemetry: traces](https://opentelemetry.io/docs/concepts/signals/traces/)
