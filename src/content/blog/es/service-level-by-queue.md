---
title: "Nivel de servicio por cola en Genesys Cloud: la fórmula, las opciones y la consulta exacta"
description: "Cómo se calcula el nivel de servicio por cola en Genesys Cloud, qué cambian los abandonos y la consulta exacta para comparar días sin promediar mal."
date: 2026-12-29
headTitle: "Nivel de servicio por cola en Genesys Cloud"
---

Genesys Cloud™ divide las interacciones atendidas dentro del tiempo objetivo de la cola entre las interacciones que decide contar.
Por defecto cuenta las atendidas más las abandonadas, y deja fuera las que un flujo o una transferencia sacó de la cola antes de que nadie respondiera (flowouts). Tres
interruptores cambian ese segundo número. Si tu cifra no cuadra con otro informe, empieza por ellos.

Para verlo ahora, abre **Queue Performance** en **Menu > Analytics > Analytics Workspace** y mira la columna
[Service Level](https://help.genesys.cloud/articles/queues-performance-summary-view/). Solo cubre interacciones entrantes.

## La fórmula, en métricas

La [definición de Genesys](https://help.genesys.cloud/glossary/service-level/), con los nombres que usa la API:

```text
nivel de servicio = (tAnswered - nOverSla) / (tAnswered + abandonos que cuentan + flowouts que cuentan)
```

Cada nombre representa un número de interacciones. `nOverSla` son las atendidas que pasaron del objetivo. El reloj empieza cuando
la interacción entra en la cola y se para cuando responde un agente.

## Qué le hace cada interruptor al mismo día

Los interruptores están en **Menu > Analytics > Analytics Settings**, en la
[pestaña Settings](https://help.genesys.cloud/articles/configure-contact-center-analytics-options/). Son de la org, no de una cola.

Toma un día inventado: 100 atendidas, 90 de ellas a tiempo, 10 abandonadas (4 muy rápido) y 5 flowouts.

| Configuración | Cálculo | Nivel de servicio |
|---|---|---|
| Por defecto: con abandonos y abandonos cortos, sin flowouts | 90 / (100 + 10) | 81,8 % |
| Sin abandonos cortos | 90 / (100 + 10 - 4) | 84,9 % |
| Sin ningún abandono | 90 / 100 | 90,0 % |
| Por defecto más los flowouts | 90 / (100 + 10 + 5) | 78,3 % |

Es el mismo día y el mismo equipo, con casi doce puntos entre los extremos. Anota la configuración junto a cualquier nivel de
servicio que envíes a un cliente.

«Corto» también es una opción. El límite es la columna A de los
[intervalos de abandono](https://help.genesys.cloud/articles/configure-contact-center-analytics-options/), 6 segundos por defecto.
Compara los callbacks aparte de las llamadas. Por defecto usan el tiempo de respuesta estándar. Genesys describe
[una opción propia para ellos](https://help.genesys.cloud/glossary/service-level/), desactivada por defecto, que mide desde la petición hasta la conexión.
En diciembre de 2026 esa página todavía la anuncia como próxima.

## La consulta exacta, día a día

Envía este cuerpo a `POST /api/v2/analytics/conversations/aggregates/query`, operación
`postAnalyticsConversationsAggregatesQuery`, permiso `analytics:conversationAggregate:view`:

```json
{
  "interval": "2026-12-14T00:00:00+01:00/2026-12-21T00:00:00+01:00",
  "granularity": "P1D",
  "timeZone": "Europe/Madrid",
  "groupBy": ["queueId"],
  "metrics": ["oServiceLevel", "oServiceTarget", "nOffered", "tAnswered", "nOverSla", "tAbandon", "tShortAbandon", "tFlowOut"],
  "filter": {
    "type": "and",
    "predicates": [
      { "dimension": "mediaType", "value": "voice" },
      { "dimension": "queueId", "value": "<queueId>" }
    ]
  }
}
```

- `interval` acaba al empezar el día siguiente al último. Ponle el desfase de tu zona horaria, o los días se cortarán a medianoche
  UTC.
- `granularity` tiene que [dividir el intervalo en partes iguales](https://developer.genesys.cloud/analyticsdatamanagement/analytics/aggregate/conversation/).
  Usa `PT30M` o `PT1H` para mirar dentro de un día. El mínimo es un minuto, y en el intervalo caben
  [1.000 bloques como máximo](https://developer.genesys.cloud/analyticsdatamanagement/analytics/aggregate/).
- Para todas las colas, quita el predicado `queueId` y deja `groupBy`. Para unas cuantas, Genesys aconseja [unos 20 valores por cada OR](https://developer.genesys.cloud/analyticsdatamanagement/analytics/aggregate/), y una consulta no admite más de 100 predicados.

Pedir las partes junto con `oServiceLevel` te permite rehacer el cálculo con otras opciones sin cambiar la org.

## Leer la respuesta

Hay un grupo por cola y, dentro, un bloque por día. Un ejemplo con valores inventados:

```json
{
  "metric": "oServiceLevel",
  "stats": { "ratio": 0.9, "numerator": 270, "denominator": 300 }
}
```

| Campo | Significado |
|---|---|
| `numerator` | Interacciones atendidas dentro del objetivo |
| `denominator` | Interacciones contadas, según los interruptores |
| `ratio` | El nivel de servicio. 0.9 es el 90 % |
| `target` | [El objetivo de nivel de servicio de la cola](https://developer.genesys.cloud/analyticsdatamanagement/analytics/metrics) |

En las métricas que empiezan por `t`, como `tAnswered`, el número de interacciones está en `count`. `sum` son milisegundos de
espera, una fuente frecuente de porcentajes absurdos.

## Comparar días sin engañarte

1. **No promedies porcentajes.** Con números inventados: lunes, 380 de 400 (95 %); domingo, 10 de 20 (50 %). La media dice 72,5 %.
   La cifra real es 390 de 420, un 92,9 %. Genesys también
   [suma numeradores y denominadores](https://help.genesys.cloud/glossary/service-level/).
2. **Mira el volumen.** Enseña el denominador junto al porcentaje. En un día de 8 llamadas, una vale 12,5 puntos.
3. **Compara lo comparable.** Un lunes con otros lunes, y el mismo tipo de medio.
4. **Cuidado con la noche.** El tiempo de espera
   [no se para cuando cierra la cola](https://help.genesys.cloud/glossary/service-level/). Una llamada que espera toda la noche pasa
   del objetivo y cuenta en el día en que se atendió.
5. **Comprueba si cambió el objetivo.** Lee el actual con `getRoutingQueue`, en `mediaSettings.call.serviceLevel`: `durationMs` es el tiempo y `percentage` la meta, de 0 a 1. No hemos podido confirmar en la documentación si un cambio recalcula los días pasados, así que
   apunta la fecha de cada cambio.

## Dejar que Claude escriba la consulta

Con [Centrex](/es/centrex/) pides la comparación y Claude pone los ids y las fechas:

```text
Compara el nivel de servicio de voz de la cola Soporte de cada día del 14 al 20 de diciembre, hora de Madrid.
Enseña atendidas, atendidas tarde, abandonadas, abandonos cortos, numerador, denominador y porcentaje por día.
Da el total de la semana a partir de las sumas, no de la media de los días.
```

Claude busca la cola con `getRoutingQueues`, comprueba los nombres de las métricas con `describe` y lanza la consulta con `execute`.
No se escribe nada. Pídele que te enseñe la consulta que usó, para poder repetirla.

Dos límites. No hemos encontrado en el catálogo de la API una operación que lea los tres interruptores:
`getAnalyticsReportingSettings` solo devuelve opciones para ocultar datos. Míralos en la pantalla, o compara el denominador con las
partes. Y Centrex responde cuando le preguntas. No es un panel en vivo: para vigilar el momento usa la vista
[Queues Activity Detail](https://help.genesys.cloud/articles/queues-activity-detail-view/), y para recibir un archivo cada lunes, la
[exportación programada](https://help.genesys.cloud/articles/export-view-data/) de las vistas de rendimiento.

## Más información

- [Encontrar agentes inactivos en una cola](/es/centrex/blog/agents-inactive-in-queue/)
- [Error 429 en la API de Genesys Cloud: qué límite has superado](/es/centrex/blog/api-429-rate-limit/)
- [Conectar Claude a Genesys Cloud, paso a paso](/es/centrex/claude/)
- [Centrex comparado con otras opciones](/es/centrex/compare/)
- Genesys: [Nivel de servicio](https://help.genesys.cloud/glossary/service-level/) (en inglés)
- Genesys: [Agregados de conversaciones](https://developer.genesys.cloud/analyticsdatamanagement/analytics/aggregate/conversation/) (en inglés)
