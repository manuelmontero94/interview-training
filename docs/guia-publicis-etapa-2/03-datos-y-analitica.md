# Datos y analítica (temas 2 y 6)

[Volver al plan](00-plan.md)

El tema 2 cubre herramientas y modelado. El tema 6 cubre volumen, tiempo y calidad.

---

## Tema 2. Databricks, data warehouses y BI

### Conceptos

<a id="lakehouse"></a>
#### Data warehouse, data lake y lakehouse

| | Qué guarda | Fortaleza | Riesgo |
| --- | --- | --- | --- |
| Warehouse | Datos estructurados y modelados | SQL rápido y gobernado | Menos flexible |
| Lake | Archivos de cualquier tipo en almacenamiento de objetos | Barato y flexible | Se vuelve un "pantano" sin gobierno |
| Lakehouse | Archivos abiertos con una capa de tablas transaccionales | Une ambos para BI y ML | Requiere diseño y gobierno igual |

**Databricks** es una plataforma lakehouse basada en Apache Spark, Delta Lake y Unity Catalog. Otros warehouses comunes: Snowflake, BigQuery y Redshift.

<a id="etl-elt"></a>
#### ETL y ELT

- **ETL:** extrae, transforma y luego carga.
- **ELT:** carga los datos crudos y transforma dentro del warehouse o lakehouse.
- ELT permite reprocesar, porque conservas el dato original.
- ETL conviene si no debes guardar ciertos datos crudos, por ejemplo datos personales.
- **Orquestadores:** Airflow, Databricks Jobs y similares. Manejan dependencias, reintentos y horarios.

<a id="delta-lake"></a>
#### Delta Lake

Es una capa de tablas sobre archivos Parquet con un registro de transacciones.

- **ACID:** un lector no ve escrituras a medias.
- **MERGE:** inserta y actualiza en una sola operación (upsert).
- **Time travel:** consulta versiones anteriores, mientras sus archivos se conserven. `VACUUM` elimina archivos viejos.
- **Schema enforcement:** rechaza escrituras que no cumplen el esquema.

<a id="medallion"></a>
#### Arquitectura medallion

| Capa | Contenido |
| --- | --- |
| Bronze | Datos crudos, tal como llegan |
| Silver | Limpios, deduplicados y con tipos correctos |
| Gold | Agregados y modelos listos para BI y ML |

Es una convención, no una obligación. Permite reconstruir silver y gold desde bronze.

<a id="modelado-dimensional"></a>
#### Modelado dimensional

- **Tabla de hechos:** eventos medibles, como ventas o clics. Define su **grano**: qué representa una fila.
- **Dimensión:** contexto para filtrar y agrupar, como cliente, campaña o fecha.
- **Star schema:** hechos en el centro, dimensiones alrededor.
- **SCD** (slowly changing dimension): tipo 1 sobrescribe. Tipo 2 crea una fila nueva y conserva la historia.
- Error clásico: unir tablas con distinto grano y duplicar sumas.

<a id="spark"></a>
#### Apache Spark: particiones, shuffle y skew

- Spark divide los datos en **particiones** y las procesa en paralelo.
- Las **transformaciones** son perezosas. Una **acción** (`count`, `write`) las ejecuta.
- Un **shuffle** mueve datos entre nodos, por ejemplo en `join` o `groupBy`. Es caro.
- **Skew:** una clave concentra muchos datos y una tarea tarda mucho más que las demás. Opciones: Adaptive Query Execution, filtrar la clave nula o repartir la clave (salting).
- **Broadcast join:** copia la tabla pequeña a cada nodo y evita el shuffle de la grande.
- Evita traer datos grandes al driver con `collect()`.

<a id="gobierno"></a>
#### Unity Catalog, gobierno y linaje

- **Unity Catalog:** gobierno central en Databricks. Nombres en tres niveles: `catalog.schema.table`.
- Permisos por tabla, y también por fila o columna.
- **Linaje:** de dónde viene un dato y quién lo consume. Sirve para medir el impacto de un cambio.
- Para IA: un asistente no debe mostrar datos que el usuario no puede consultar.

<a id="bi"></a>
#### Herramientas de BI y capa semántica

- Ejemplos: Power BI, Tableau, Looker y los dashboards de Databricks.
- **Capa semántica:** define métricas una vez. Así dos reportes no calculan "usuario activo" distinto.
- **Extracto** (copia en la herramienta): rápido, pero puede estar viejo. **Consulta directa:** actual, pero carga el warehouse.
- Text-to-SQL con un LLM: usa la capa semántica, un usuario de solo lectura, límites de costo y muestra la consulta generada.

### Ejemplo de aplicación (inventado)

Reporte diario de rendimiento de campañas.

1. Bronze recibe exportaciones de tres plataformas de anuncios.
2. Silver unifica monedas, zonas horarias y nombres, y deduplica.
3. Gold tiene `fact_ad_spend` (grano: anuncio por día) y `dim_campaign`.
4. El dashboard lee gold. Una funcionalidad de IA resume cambios usando las mismas métricas.

### Errores comunes y trade-offs

- Dashboards que leen datos crudos y repiten la lógica.
- No declarar el grano de una tabla de hechos.
- Usar Spark para datos que caben en una sola máquina.
- **Trade-off:** star schema duplica algo de información, a cambio de consultas simples.
- **Trade-off:** dejar un cluster encendido responde antes, pero cuesta más.

### Preguntas orales probables

**What is a lakehouse?**
> "It keeps data in open files on cheap object storage and adds a table layer with transactions and governance, so BI and ML can use the same data."

**Explain the medallion architecture.**
> "Bronze keeps raw data, silver is cleaned and deduplicated, and gold is modeled for consumption. If a transformation has a bug, I can rebuild from bronze."

**A Spark job is slow. What do you check?**
> "The Spark UI: which stage is slow, how much it shuffles, and whether a few tasks take much longer than the rest, which suggests skew."

**Have you used Databricks?** (Responde con la verdad.)
> "Not in production. I know the core ideas, Delta tables, medallion layers, Spark partitions and Unity Catalog, and my SQL carries over directly."

---

## Tema 6. Plataformas analíticas e intensivas en datos

### Conceptos

<a id="oltp-olap"></a>
#### OLTP y OLAP

| | OLTP | OLAP |
| --- | --- | --- |
| Uso | Operaciones de la app | Análisis |
| Consultas | Pocas filas, muchas veces | Muchas filas, agregaciones |
| Almacenamiento típico | Por filas | Por columnas |

No ejecutes analítica pesada en la base de producción. Usa una réplica o un warehouse.

<a id="batch-streaming"></a>
#### Batch y streaming

- **Batch:** procesa bloques en un horario. Simple y barato.
- **Streaming:** procesa eventos al llegar. Menor latencia, más complejidad. Ejemplos: Kafka, Spark Structured Streaming, Kinesis.
- **Micro-batch:** punto intermedio.
- Pregunta siempre: "¿qué tan fresco necesita estar el dato?".

<a id="particionado"></a>
#### Particionado y formatos columnares

- **Parquet** es columnar: lee solo las columnas necesarias y comprime bien.
- **Particionar** (por fecha, por ejemplo) permite saltar archivos (**partition pruning**).
- No particiones por una columna con demasiados valores, como `user_id`: genera muchos archivos pequeños.
- En Delta, `OPTIMIZE` compacta archivos. Databricks recomienda **liquid clustering** para tablas nuevas.

<a id="cargas-incrementales"></a>
#### Cargas incrementales, idempotencia y backfills

- **Incremental:** procesa solo lo nuevo o cambiado, usando un **watermark** (última fecha procesada) o **CDC** (change data capture).
- **Idempotente:** correr dos veces da el mismo resultado. Usa `MERGE` por clave o reemplaza la partición completa.
- **Backfill:** reprocesar un período pasado. Debe usar la misma lógica idempotente.

<a id="calidad"></a>
#### Calidad de datos y contratos de datos

- Dimensiones: completitud, unicidad, validez, consistencia y frescura.
- Valida en la entrada. Las filas malas van a **cuarentena**, o el pipeline se detiene si son críticas.
- **Contrato de datos:** acuerdo entre productor y consumidor sobre esquema, significado y frescura.
- Un modelo de IA hereda los errores de sus datos.

<a id="entrega-orden"></a>
#### Semántica de entrega, orden y datos tardíos

- **At-most-once:** puede perder. **At-least-once:** puede duplicar. **Exactly-once:** requiere soporte de extremo a extremo.
- En la práctica: at-least-once más escrituras idempotentes.
- En Kafka, el orden se garantiza dentro de una partición.
- **Event time** es cuándo ocurrió. **Processing time** es cuándo se procesó.
- Un **watermark** de streaming define cuánto esperar datos tardíos.

<a id="esquema"></a>
#### Cambios de esquema

- Agregar una columna opcional suele ser seguro.
- Renombrar, borrar o cambiar un tipo puede romper consumidores.
- Patrón **expand and contract:** agrega lo nuevo, migra consumidores y luego quita lo viejo.

<a id="rendimiento"></a>
#### Optimización de consultas, caché y preagregados

1. Mide: revisa el plan de ejecución.
2. Lee menos: filtra temprano, pide solo las columnas necesarias, aprovecha particiones.
3. Revisa los joins: filas que se multiplican y skew.
4. Preagrega o usa vistas materializadas.
5. Cachea resultados repetidos, y define cuándo se invalidan.

En OLTP se usan índices. En un lakehouse pesa más la organización de los archivos.

### Ejemplo de aplicación (inventado)

Eventos de clics de una web.

1. La app publica eventos con un `event_id` en Kafka.
2. Un job de streaming los escribe en bronze.
3. Silver deduplica por `event_id`, porque la entrega es at-least-once.
4. Gold agrega por hora según event time y acepta datos tardíos hasta un límite.
5. Una alerta avisa si el dato más reciente tiene más de 30 minutos.

### Errores comunes y trade-offs

- Elegir streaming cuando un reporte diario bastaba.
- Usar `append` en un job que se puede reintentar.
- Medir solo que el job terminó, sin revisar los datos.
- **Trade-off:** frescura contra costo y complejidad.
- **Trade-off:** detener el pipeline protege la calidad, pero retrasa los reportes.

### Preguntas orales probables

**How do you make a pipeline idempotent?**
> "Each run writes by key with a MERGE, or overwrites its own partition. Then retries and backfills don't create duplicates."

**Batch or streaming?**
> "It depends on how fresh the data needs to be and what that freshness is worth. I default to batch and move to streaming when there's a real latency requirement."

**How do you handle data quality?**
> "Checks at ingestion for schema, nulls, uniqueness and freshness, a quarantine for bad rows, alerts with an owner, and agreements with the producers."

**A dashboard shows wrong numbers. What do you do?**
> "I confirm the discrepancy, tell the users, and trace lineage back layer by layer to find where the numbers diverge. Then I fix, backfill and add a check for that case."

## Fuentes

- [Databricks: lakehouse](https://docs.databricks.com/aws/en/lakehouse/)
- [Databricks: medallion architecture](https://docs.databricks.com/aws/en/lakehouse/medallion)
- [Delta Lake](https://docs.delta.io/)
- [Databricks: liquid clustering](https://docs.databricks.com/aws/en/delta/clustering)
- [Unity Catalog](https://docs.databricks.com/aws/en/data-governance/unity-catalog/)
- [Spark: SQL performance tuning](https://spark.apache.org/docs/latest/sql-performance-tuning.html)
- [Spark: Structured Streaming](https://spark.apache.org/docs/latest/streaming/index.html)
- [Kafka: documentation](https://kafka.apache.org/documentation/)
