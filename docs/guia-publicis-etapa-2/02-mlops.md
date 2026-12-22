# MLOps (tema 3)

[Volver al plan](00-plan.md)

MLOps aplica prácticas de ingeniería de software a modelos. La diferencia principal: el resultado depende del **código** y también de los **datos**. Un sistema puede degradarse sin que nadie cambie una línea.

## Conceptos

<a id="ciclo-de-vida"></a>
### Ciclo de vida de un modelo

```
problema y métrica -> datos -> entrenamiento -> evaluación -> registro -> despliegue -> monitoreo -> reentrenamiento
        ^                                                                                  |
        +----------------------------------------------------------------------------------+
```

- Cada etapa necesita un criterio para avanzar.
- Define antes la métrica de negocio y la métrica del modelo. No son la misma.
- Retirar un modelo también es parte del ciclo.

<a id="versionado"></a>
### Versionado de datos, código, modelos y prompts

Para reproducir un resultado necesitas:

| Qué | Cómo |
| --- | --- |
| Código | Git, con el commit registrado en cada entrenamiento |
| Datos | Snapshot o versión de tabla, o herramientas como DVC |
| Entorno | Dependencias fijadas e imagen de contenedor |
| Configuración | Hiperparámetros y semillas |
| Modelo | Artefacto en un registry |
| LLM | Versión del prompt, identificador exacto del modelo, índice y modelo de embeddings |

Fijar semillas ayuda, pero no siempre garantiza resultados idénticos.

<a id="model-registry"></a>
### Model registry (MLflow)

- **Experiment tracking:** guarda parámetros, métricas y artefactos de cada corrida.
- **Model registry:** catálogo de modelos con versiones, origen (qué corrida lo creó), etiquetas y descripción.
- En MLflow, un **alias** (por ejemplo `champion`) apunta a una versión. El servicio carga `models:/churn@champion`.
- Para revertir, mueves el alias a la versión anterior. Los procesos que ya cargaron el modelo deben recargarlo.
- Los *stages* antiguos (Staging, Production) de MLflow están obsoletos. Usa alias.

<a id="drift"></a>
### Data drift y concept drift

| Tipo | Qué cambia | Ejemplo |
| --- | --- | --- |
| Data drift | La distribución de las entradas | Llegan clientes de un país nuevo |
| Concept drift | La relación entre entradas y resultado | La misma conducta ya no predice abandono |

- Detecta data drift comparando distribuciones actuales con una referencia (por ejemplo, PSI o la prueba de Kolmogorov-Smirnov).
- Concept drift se confirma con los resultados reales, que pueden llegar tarde.
- Drift no implica reentrenar. Primero investiga: puede ser un pipeline roto.

<a id="monitoreo"></a>
### Monitoreo en producción

Cuatro capas:

1. **Servicio:** errores, latencia p95/p99, throughput, CPU y memoria.
2. **Datos:** nulos, rangos, categorías nuevas, frescura.
3. **Modelo:** distribución de predicciones y, con etiquetas, precisión, recall u otra métrica.
4. **Negocio:** conversión, ingresos, quejas.

- Si las etiquetas tardan, usa señales indirectas: cambios en entradas y predicciones.
- Cada alerta necesita un responsable y una acción.

<a id="despliegue"></a>
### Despliegue: shadow, canary, A/B y rollback

| Estrategia | Qué hace | Sirve para |
| --- | --- | --- |
| Shadow | El modelo nuevo recibe tráfico real, pero su respuesta no se usa | Probar sin riesgo para el usuario |
| Canary | Un porcentaje pequeño usa el nuevo, y sube gradualmente | Limitar el daño |
| A/B | Grupos comparables usan cada versión | Medir impacto en el negocio |
| Blue-green | Dos entornos, el tráfico cambia de uno a otro | Cambiar y revertir rápido |

- Shadow no mide cómo reacciona el usuario.
- Define el criterio de rollback **antes** de desplegar.

<a id="feature-store"></a>
### Training-serving skew y feature store

- **Skew:** la feature se calcula distinto al entrenar y al servir. El modelo falla en producción aunque sus métricas offline sean buenas.
- **Feature store:** define las features una vez y las ofrece para entrenamiento (offline) y para inferencia (online).
- **Point-in-time correctness:** al armar datos de entrenamiento, usa solo valores que existían en ese momento. Lo contrario es **data leakage**.
- Un feature store añade complejidad. Con un modelo y pocas features, una función compartida puede bastar.

<a id="batch-online"></a>
### Inferencia batch y en línea

| | Batch | En línea |
| --- | --- | --- |
| Cuándo se calcula | Programado | Con cada solicitud |
| Ventaja | Barato, simple, fácil de revisar | Usa datos del momento |
| Costo | Resultados pueden estar viejos | Latencia, disponibilidad, escalado |

Elige batch si el negocio tolera la demora. También existe inferencia en streaming, sobre eventos.

<a id="cicd-ml"></a>
### CI/CD y reentrenamiento automático

- **CI:** pruebas de código, validación de datos y pruebas del pipeline.
- **CD:** publica el pipeline o el modelo en un entorno.
- **CT** (continuous training): reentrena por horario, por datos nuevos o por degradación.
- **Puerta de calidad:** el modelo nuevo se promueve solo si supera al actual en el mismo conjunto de evaluación, también por segmentos.
- No promuevas a producción sin control solo porque terminó el entrenamiento.

## Ejemplo de aplicación (inventado)

Modelo de abandono de clientes para un equipo de marketing.

1. Un job semanal lee tablas versionadas y valida esquema y nulos.
2. Entrena y registra parámetros, métricas y modelo en MLflow.
3. Compara con `champion` en los mismos datos, por país.
4. Si gana, recibe el alias `challenger` y corre en shadow una semana.
5. Una persona aprueba y mueve el alias `champion`.
6. Se monitorean entradas y puntajes. El abandono real se conoce 60 días después.

## Cómo se aplica a LLMs (LLMOps)

- Versiona prompt, modelo e índice juntos.
- La puerta de calidad es el conjunto de evals.
- Monitorea tokens, costo, latencia, rechazos y feedback.
- Si el proveedor retira un modelo, necesitas evals para migrar.

## Errores comunes y trade-offs

- Monitorear solo CPU y latencia. El servicio responde 200 y las predicciones son malas.
- Evaluar con datos que ya se usaron para entrenar.
- Reentrenar con datos corruptos porque el pipeline es automático.
- Reentrenar con etiquetas influidas por el propio modelo (ciclo de retroalimentación).
- Desplegar sin saber a qué versión volver.
- **Trade-off:** reentrenar seguido mantiene el modelo al día, pero cuesta más y agrega riesgo.
- **Trade-off:** más automatización es más rápida, pero exige mejores validaciones.

## Preguntas orales probables

**How do you version and reproduce a model?**
> "I track the code commit, data version, environment, parameters and the resulting artifact for every run, for example with MLflow. Then the registry tells me which run produced the model in production."

**What's the difference between data drift and concept drift?**
> "Data drift means the inputs changed. Concept drift means the relationship between inputs and the outcome changed. I can detect the first from inputs alone, but confirming the second usually needs labels."

**How would you monitor a model in production?**
> "In four layers: service health, data quality, model behavior and business impact. When labels arrive late, I watch input and prediction distributions as early signals."

**How do you roll out a new model safely?**
> "Offline evaluation first, then shadow, then a canary with clear rollback criteria. The registry alias lets me switch back to the previous version quickly."

**The model looks great offline but fails in production. Why?**
> "I'd check for training-serving skew, data leakage in the offline set, and a population that differs from the training data. I'd compare the features logged in production with the training ones."

**When would you retrain?**
> "When monitoring or new labels show degradation, or on a schedule if the domain changes predictably. The new model still has to pass the same quality gate."

## Si no tienes experiencia en MLOps

Conéctalo con lo que ya haces. No presentes una analogía como experiencia real.

> "I haven't run a full ML platform. I have worked with CI/CD, monitoring and rollbacks, and MLOps applies those ideas while also versioning data and models."

## Fuentes

- [MLflow Model Registry](https://mlflow.org/docs/latest/ml/model-registry/)
- [MLflow Tracking](https://mlflow.org/docs/latest/ml/tracking/)
- [Google Cloud: MLOps, continuous delivery and automation](https://docs.cloud.google.com/architecture/mlops-continuous-delivery-and-automation-pipelines-in-machine-learning)
- [Google: Rules of Machine Learning (training-serving skew)](https://developers.google.com/machine-learning/guides/rules-of-ml)
- [Databricks Feature Store](https://docs.databricks.com/aws/en/machine-learning/feature-store/)
- [DVC: versioning data and models](https://dvc.org/doc/use-cases/versioning-data-and-models)
