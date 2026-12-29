---
title: "Error 429 en la API de Genesys Cloud: qué límite has superado y cómo evitarlo"
description: "Los límites documentados de la API de Genesys Cloud, qué indica Retry-After, cuánto esperar antes de reintentar y cómo pedir lo mismo con menos llamadas."
date: 2026-12-29
headTitle: "Error 429 en la API de Genesys Cloud: soluciones"
---

Un 429 de la API de Genesys Cloud™ significa que tu petición se ha rechazado porque se ha superado un límite. Deja de
enviar, lee la cabecera `Retry-After`, espera esos segundos y vuelve a intentarlo. Con eso desaparece el error. Para que
no vuelva hay que saber qué límite era, porque hay muchos y el famoso «300 por minuto» es solo uno de ellos.

## Límites por defecto que conviene conocer

Estos valores por defecto salen de la [página oficial de límites](https://developer.genesys.cloud/organization/organization/limits),
consultada en diciembre de 2026.

| Límite | Valor por defecto | Se cuenta por |
|---|---|---|
| `token.rate.per.minute` | 300 peticiones por minuto | token de un usuario que ha iniciado sesión (Authorization Code, PKCE, Implicit, SAML2) |
| `client.credentials.token.rate.per.minute` | 1.000 peticiones por minuto | token de Client Credentials |
| `client.credentials.rate.per.minute` | 3.000 peticiones por minuto | cliente de Client Credentials, sumando todos sus tokens |
| `user.rate.per.minute` | 180 peticiones por minuto | token, en `api/v2/users/*` |
| `aggregates.rate.per.second` | 75 peticiones por segundo | consultas de agregados de analítica (la página no dice si por token o por org) |
| `activity.rate.per.second` | 20 peticiones por segundo | consultas de actividad y de observaciones (misma duda) |
| `details.jobs.concurrent.access.max` | 4 a la vez | trabajos (jobs) de detalle de analítica |
| `ivrconfigs.rate.per.minute` | 100 escrituras por minuto | organización, en rutas de llamada (IVR) |

Dos avisos sobre esta tabla.

**El valor de Client Credentials cambió dos veces en 2026.** Genesys subió el valor por defecto de 300 a
[500 el 19 de octubre](https://community.genesys.com/discussion/raising-the-default-client-credentials-token-rate-limit) y de 500 a
[1.000 el 4 de diciembre](https://community.genesys.com/discussion/raising-the-default-client-credentials-token-rate-limit-to-1-000-requests-per-minute).
El segundo anuncio es el más reciente y coincide con la página de límites. La
[introducción a la autorización](https://developer.genesys.cloud/authorization/platform-auth/) seguía diciendo 300 cuando la
consultamos, así que da esa cifra por desfasada. Si tu org tiene un valor propio, lo conserva: consúltalo como se explica más abajo.

**La lista no está completa.** Genesys dice en esa misma página que algunos límites no se publican. Las orgs de prueba y
las sandbox también pueden tener límites más bajos.

## Lee la respuesta antes de tocar el código

La [página sobre rate limits](https://developer.genesys.cloud/platform/api/rate-limits) señala dos cosas que mirar:

- **`Retry-After`**: viene en todos los 429 y está en segundos. Lo que envíes antes de que se cumpla solo alarga el bloqueo.
- **El objeto `limit`** del cuerpo, presente en la mayoría de las respuestas. Dice qué límite ha saltado.

Este ejemplo está montado con los valores que un partner de Genesys
[publicó en la comunidad](https://community.genesys.com/discussion/error-429-rate-limit-in-interaction-management-multiple-clients-affected)
en febrero de 2026. Les hemos dado formato JSON y hemos quitado el `contextId`:

```json
{
  "status": 429,
  "limit": {
    "key": "ui.token.rate.per.minute",
    "namespace": "micro.frontend",
    "value": 300
  }
}
```

La clave te dice dónde buscar. Aquí apunta a la interfaz de Genesys Cloud y no a una integración. El partner contó
después que, según Genesys, unos permisos nuevos habían aumentado el número de llamadas, y que bajó al quitar el permiso External
Contacts > All. El arreglo estaba en un rol, no en un script.

Si tu código todavía lee cabeceras como `inin-ratelimit-count`, no dependas de ellas: la página actual solo documenta
`Retry-After`. En los SDK el nombre de la cabecera distingue mayúsculas, así que pide exactamente `Retry-After`.

## Cuánto esperar antes de reintentar

| Respuesta | Espera | Después |
|---|---|---|
| 429 | Los segundos de `Retry-After`, con el resto de peticiones de ese token también en pausa | Reenvía |
| 502, 503, 504 | 3 segundos; tras cinco minutos de fallos, 9; tras diez minutos, 27 | Reenvía hasta agotar el retraso que puedas tolerar |
| Cualquier otro error | No reintentes de forma automática | Corrige la petición |

Los pasos de 3, 9 y 27 segundos son la recomendación de Genesys para el grupo de los 5xx. Una advertencia nuestra: tras
un 502 o un 504 no puedes estar seguro de que un POST no se haya procesado. Comprueba si el recurso existe antes de
volver a crearlo.

Un error habitual es lanzar diez procesos y dejar que cada uno espere por su cuenta. El límite es del token: cuando uno
recibe un 429, tienen que parar los diez.

## Haz menos llamadas

Esperar trata el síntoma. Esta lista elimina la causa, de más a menos útil:

1. **Pide páginas más grandes.** Leer 1.000 usuarios de 25 en 25 son 40 llamadas. De 100 en 100 son 10.
2. **Cambia los bucles por una consulta.** Una sola `postAnalyticsConversationsAggregatesQuery` agrupada por `queueId` sustituye a una llamada por cola.
3. **Usa un job para el histórico.** `postAnalyticsConversationsDetailsJobs` devuelve hasta 10.000 conversaciones por página; la
   consulta síncrona [se queda en 100](https://developer.genesys.cloud/organization/organization/limits).
4. **Deja de preguntar por el estado.** Genesys recomienda su servicio de notificaciones para la presencia y el estado de las conversaciones.
5. **Guarda en caché lo que casi no cambia**: colas, códigos de finalización, habilidades, divisiones.
6. **Reparte el resto.** 300 por minuto son cinco por segundo. A un ritmo constante de cuatro te quedas por debajo de ese límite, aunque no de los 180 por minuto de `api/v2/users/*`.
7. **Pide una ampliación, lo último.** Algunos límites figuran como configurables. Lo gestiona Customer Care: ten preparado
   lo que has probado ya. `client.credentials.token.rate.per.minute` es configurable; `token.rate.per.minute` no.

## Consulta los límites de tu org

La API devuelve los valores que se te aplican. Bastan dos lecturas:

- `getOrganizationsLimitsNamespace`, `GET /api/v2/organizations/limits/namespaces/{namespaceName}`: los límites efectivos. Usa
  `platform.api` para los del token.
- `postAnalyticsRatelimitsAggregatesQuery`, `POST /api/v2/analytics/ratelimits/aggregates/query`: cuánto te has acercado. Necesita el
  permiso `analytics:rateLimitAggregate:view`.

Un cuerpo para la segunda, válido tal cual en cuanto cambies las fechas:

```json
{
  "interval": "2026-12-14T00:00:00.000Z/2026-12-15T00:00:00.000Z",
  "granularity": "PT1H",
  "groupBy": ["namespace", "limitName"],
  "metrics": ["oRateLimitRecorded"]
}
```

En la respuesta, `max` es el valor más alto estimado. Solo hay datos cuando un límite alcanza el 90 % de su máximo, y solo para los
límites marcados como «Operational Events Enabled» en la página de límites. De la tabla anterior son los tres primeros; los de
analítica, usuarios e IVR no lo están, así que una respuesta vacía no dice nada sobre ellos. Genesys describe estos datos como
[una estimación aproximada](https://developer.genesys.cloud/analyticsdatamanagement/analytics/aggregate/rate-limit/), no como
prueba de que un límite se haya superado o no.

## Pregúntale a Claude qué límite está más cerca

[Centrex](/es/centrex/) es un servidor MCP con el que Claude hace esas lecturas por ti. En Claude Code:

```text
¿Qué límites de mi org se acercaron ayer a su máximo, hora a hora?
Compáralos con los límites efectivos del namespace platform.api.
```

Claude encuentra las dos operaciones con `search`, revisa sus campos con `describe` y las ejecuta con `execute`, que solo
lee. No hay plan ni aprobación. Recibes una lista de los límites que pasaron del 90 %, con el
valor más alto registrado junto al configurado, o una lista vacía si no hubo ninguno.

Lo mismo desde una terminal:

```sh
centrex exec getOrganizationsLimitsNamespace --params '{"path":{"namespaceName":"platform.api"}}'
```

Qué hace Centrex cuando el 429 le toca a él: reintenta, respeta `Retry-After` hasta 60 segundos y, si le piden esperar
más, devuelve el error con los segundos que indicó Genesys.

Qué no puede hacer: subir un límite, ver cuál de tus otras integraciones gastó las llamadas o arreglar un script mal
escrito. Además es un cliente más de la API, y sus peticiones cuentan contra su propio token.

## Más información

- [Nivel de servicio por cola: cómo se calcula](/es/centrex/blog/service-level-by-queue/)
- [Qué es Centrex: el servidor MCP para Genesys Cloud](/es/centrex/mcp-server/)
- [Conectar Claude a Genesys Cloud: guía paso a paso](/es/centrex/claude/)
- Genesys: [Rate limits](https://developer.genesys.cloud/platform/api/rate-limits) y
  [límites por namespace](https://developer.genesys.cloud/organization/organization/limits)
