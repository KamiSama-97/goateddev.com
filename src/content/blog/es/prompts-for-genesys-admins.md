---
title: "25 prompts de IA para administradores de Genesys Cloud, con sus operaciones de la API"
description: "Prompts para colas, accesos, flujos, outbound, Messenger, conocimiento e informes. Cada uno dice qué operaciones usa y si lee o escribe."
date: 2026-12-29
headTitle: "Prompts de IA para administradores de Genesys Cloud"
---

Un buen prompt para administrar Genesys Cloud™ nombra el objeto, dice qué campos quieres ver y aclara si el asistente
puede cambiar algo. Aquí tienes 25 para copiar. Junto a cada uno están las operaciones de la Platform API a las que
lleva, para que compruebes qué ha hecho el asistente o hagas tú las mismas llamadas.

Hace falta un asistente que llegue a tu org. Sin esa conexión, un chatbot solo puede explicarte cómo se hace la tarea.
Genesys tiene su propio asistente,
[Genesys Cloud Copilot](https://help.genesys.cloud/articles/about-genesys-cloud-copilot/), con agentes de IA para
usuarios, colas, auditorías y campañas outbound, entre otros. Si tu organización lo tiene activado, pruébalo primero
para las tareas del día a día. Los prompts de aquí están pensados para Claude u otro asistente conectado con
[Centrex](/es/centrex/).

**Cómo leer las tablas.** *Lee* significa que no cambia nada. *Escribe* significa que el asistente tiene que enseñarte
un plan y que no pasa nada hasta que lo apruebas. Los nombres son ejemplos: pon los tuyos. El asistente puede elegir
otra operación que haga lo mismo. Las tablas no incluyen las lecturas que convierten un nombre en un id, como
`postUsersSearch` para personas o `getRoutingSkills` para habilidades.

## Colas y agentes

| N.º | Prompt | Operaciones | Tipo |
|---|---|---|---|
| 1 | «Lista todas las colas sin miembros. Dame nombre, división y fecha de creación.» | `getRoutingQueues` | Lee |
| 2 | «¿Quién está en la cola Soporte y quién está activo en ella ahora mismo? Lee página a página hasta que una llegue vacía.» | `getRoutingQueueMembers` | Lee |
| 3 | «Compara las colas Soporte y Soporte Fin de Semana. Enséñame solo los ajustes distintos.» | `getRoutingQueue` | Lee |
| 4 | «Añade a Ana a Soporte. Antes dime si ya la añade algún grupo.» | `getRoutingQueue`, `getGroupIndividuals`, `postRoutingQueueMembers` | Escribe |
| 5 | «Ponle a Soporte Fin de Semana los códigos de finalización que tiene Soporte y a ella le faltan.» | `getRoutingQueueWrapupcodes`, `postRoutingQueueWrapupcodes` | Escribe |
| 6 | «Añade la habilidad Facturación con nivel 4 a Ana y a Luis. Conserva las demás que tengan.» | `getUserRoutingskills`, `patchUserRoutingskillsBulk` | Escribe |

El prompt 2 pide ir página a página porque esa lista no da un total, y una lectura puede quedarse en la primera página sin
avisar. El prompt 4 pregunta por los grupos porque una cola puede tener grupos de miembros y su composición los sigue. En un
[hilo de la comunidad de 2024](https://community.genesys.com/discussion/queue-being-removed-from-agent-keeps-assigning-itself-automatically),
un usuario quitaba a un agente de una cola y el agente volvía a aparecer; la respuesta aceptada es hacer el cambio en el
grupo. En el prompt 6 es importante «conserva las demás»: existe otra operación masiva, `putUserRoutingskillsBulk`, que
sustituye todas las habilidades de un usuario. El plan del prompt 6 no puede enseñar las habilidades actuales, porque esa
ruta no tiene lectura, así que pídelas antes.

## Usuarios, roles y accesos

| N.º | Prompt | Operaciones | Tipo |
|---|---|---|---|
| 7 | «Enséñame todo sobre Ana: colas, habilidades, roles y divisiones de cada rol.» | `postUsersSearch`, `getUserQueues`, `getUserRoutingskills`, `getUserRoles`, `getAuthorizationSubject` | Lee |
| 8 | «¿Qué roles incluyen el permiso de borrar colas y quién los tiene?» | `getAuthorizationRoles`, `getAuthorizationRoleSubjectgrants` | Lee |
| 9 | «Lista los clientes OAuth con su tipo, estado y roles. Marca los que tengan un rol de administración.» | `getOauthClients`, `getAuthorizationRole` | Lee |
| 10 | «Añade al rol Informes el permiso de ver colas. No quites ningún otro permiso.» | `getAuthorizationRole`, `putAuthorizationRole` | Escribe |

En el prompt 9 solo verás roles en los clientes de tipo client credentials, porque la API no los asigna a los demás.

**Cuidado con el prompt 9.** La definición de un cliente OAuth en la API tiene un campo `secret`, y Centrex no lo oculta en una
respuesta corta. Si Genesys Cloud lo devuelve, el secreto acaba en la conversación. Para esa revisión es más segura la
pantalla de OAuth.

El prompt 10 cambia un rol con un PUT que sustituye todos sus permisos. Compara los
permisos de antes y de después: uno más y ninguno menos.

## Flujos, horarios y datos

| N.º | Prompt | Operaciones | Tipo |
|---|---|---|---|
| 11 | «Lista los flujos que nunca se han publicado, por tipo.» | `getFlows` | Lee |
| 12 | «¿Qué usa la data action Buscar Cliente? Quiero saber qué se rompe si la cambio.» | `getIntegrationsActions`, `getArchitectDependencytrackingConsumingresources` | Lee |
| 13 | «¿Qué números de teléfono llegan a qué flujo y en qué horario?» | `getArchitectIvrs`, `getArchitectSchedulegroups`, `getArchitectSchedules` | Lee |
| 14 | «Crea un horario para el 6 de enero de 2027, todo el día, llamado Reyes. No lo añadas todavía a ningún grupo.» | `postArchitectSchedules` | Escribe |
| 15 | «¿Hay algún grupo de emergencia activado?» | `getArchitectEmergencygroups` | Lee |
| 16 | «En la tabla de datos Oficinas, cambia el teléfono de la fila Madrid. Enséñame la fila antes y después.» | `getFlowsDatatables`, `getFlowsDatatableRows`, `putFlowsDatatableRow` | Escribe |

El horario del prompt 14 no hace nada por sí solo: tiene que incluirlo un grupo de horarios, y eso es otra escritura.

El prompt 16 tiene dos trampas. Las filas hay que leerlas con `showbrief` en `false`, o puede que solo recibas la clave de
cada una. Y la escritura es un PUT de la fila completa: el cuerpo tiene que llevar todas las columnas, no solo el teléfono.
Aquí el plan no avisa si falta una columna. En `touchedFields` nombra las que envía: comprueba que están todas.

## Outbound

| N.º | Prompt | Operaciones | Tipo |
|---|---|---|---|
| 17 | «La campaña Renovaciones está encendida pero no llama. Revisa estado, errores, lista de contactos, horarios, DNC y cola. Dime lo primero que falla.» | `getOutboundCampaign`, `getOutboundCampaignDiagnostics`, `getOutboundContactlist`, `getOutboundCallabletimeset`, `getRoutingQueue` | Lee |
| 18 | «¿Qué listas DNC usa cada campaña? Marca las campañas que no tengan ninguna.» | `getOutboundCampaigns`, `getOutboundMessagingcampaigns`, `getOutboundDnclists` | Lee |

En el prompt 18, pide las campañas de voz y las digitales: son dos listados distintos, y un asistente que solo lea el
primero da una respuesta que parece completa.

## Messenger y conocimiento

| N.º | Prompt | Operaciones | Tipo |
|---|---|---|---|
| 19 | «De cada despliegue de Messenger, dime estado, dominios, flujo y versión de la configuración. Marca los que no estén en la última versión.» | `getWebdeploymentsDeployments`, `getWebdeploymentsConfigurationVersions` | Lee |
| 20 | «Lista los artículos de conocimiento sin modificar en el último año, primero los más antiguos.» | `getKnowledgeKnowledgebases`, `postKnowledgeKnowledgebaseDocumentsQuery` | Lee |

En el prompt 19, un despliegue que no está en la última versión no siempre es un error: puede que alguien volviera atrás a
propósito.

## Informes e investigaciones

| N.º | Prompt | Operaciones | Tipo |
|---|---|---|---|
| 21 | «¿Cuánta gente espera ahora en Soporte y en Ventas, y cuántos agentes hay en cola?» | `postAnalyticsQueuesObservationsQuery` | Lee |
| 22 | «Llamadas ofrecidas, atendidas y abandonadas por cola la semana pasada, de lunes a domingo, hora de Madrid. Di qué métrica has usado para cada una.» | `postAnalyticsConversationsAggregatesQuery` | Lee |
| 23 | «Explica qué pasó en la conversación `<conversationId>`, paso a paso y con horas.» | `getAnalyticsConversationDetails` | Lee |
| 24 | «¿Quién ha cambiado la cola Soporte en los últimos 7 días y qué cambió?» | `postAuditsQuery` | Lee |
| 25 | «¿Qué conversaciones de voz de la semana pasada duraron más de una hora? Dame la cola y el id de la conversación, no el teléfono.» | `postAnalyticsConversationsDetailsQuery` | Lee |

En el prompt 22, si una cifra no cuadra con tu panel, compara primero la zona horaria y la métrica. En el prompt 25, «la semana pasada» se decide por el inicio de la conversación, así que puede faltar
una que empezara el domingo anterior.

## Cómo escribir los tuyos

Usa esta plantilla:

```text
Objeto: qué cola, flujo, campaña o usuario, con su nombre exacto.
Pregunta o cambio: una sola cosa.
Campos: las columnas que quieres en la respuesta.
Límites: fechas y zona horaria, división, cuántos resultados.
Permiso: "no cambies nada" o "prepara el cambio y enséñame el plan".
Prueba: "cita el valor que has leído" o "di qué operación has usado".
```

Tres costumbres ayudan más que una redacción ingeniosa:

- **Primero lee y escribe en otro mensaje.** La respuesta al primero suele cambiar el segundo.
- **Pregunta qué se ha quedado fuera.** En Centrex, la lectura de todas las páginas se detiene en 1.000 elementos, y el
  resultado lo dice.
- **Deja los datos personales fuera de la respuesta.** Lo que lee el asistente llega a tu proveedor de IA. Pide ids o
  recuentos cuando no necesites nombres ni teléfonos.

## Qué pasa cuando un prompt escribe

Tomemos el prompt 5. El asistente lee las dos colas, calcula qué códigos faltan y prepara un plan. Con ids
inventados, el cuerpo que va a enviar es:

```json
[
  { "id": "<wrapupCodeId1>" },
  { "id": "<wrapupCodeId2>" }
]
```

Lo que enseña el plan depende de la operación:

| Escritura | Qué ves en el plan |
|---|---|
| Cambios en un rol o en una fila de una tabla de datos (10, 16) | Cada campo que cambia, antes y después. En una fila puede faltar el valor anterior |
| Un horario nuevo (14) | El cuerpo entero |
| Habilidades en bloque (6) | El cuerpo entero y un aviso de que no se conoce el estado actual |
| Miembros o códigos de finalización que se añaden a una cola (4, 5) | La llamada y una primera página de lo que la cola tiene ahora, pero **no el cuerpo** |

Por eso, en los prompts 4 y 5, pide al asistente la lista de nombres e ids que va a añadir y compárala con el cuerpo de su
llamada a `plan`. Después aprueba o rechaza el `apply`. Para que esto te proteja, no dejes nunca que el asistente ejecute `apply` sin
preguntar: [Escrituras seguras](/es/centrex/safe-writes/) explica cómo configurarlo. Si solo quieres respuestas, inicia
Centrex con `CENTREX_READ_ONLY=1` y rechazará cualquier escritura.

El otro límite es el rol de tu cliente OAuth. Un asistente conectado con Centrex solo puede hacer lo que ese rol permite,
así que un rol con permisos de lectura basta para 19 de estos 25 prompts.

## Sin asistente

Cada nombre de las tablas es una operación de la Platform API pública. Puedes buscarla y probarla en el
[API Explorer](https://developer.genesys.cloud/devapps/api-explorer) o llamarla desde tu propio script. Con Centrex
instalado, la terminal te enseña su ruta, permisos y campos sin tocar tu org:

```sh
centrex describe getRoutingQueues
```

Para un solo cambio, las pantallas de administración suelen ser más rápidas que cualquier prompt. Los prompts compensan
cuando la respuesta está repartida entre muchos objetos, como en el 7, el 8, el 12 o el 19.

## Más información

- [Encontrar agentes inactivos en una cola](/es/centrex/blog/agents-inactive-in-queue/)
- [Nivel de servicio por cola: cómo se calcula](/es/centrex/blog/service-level-by-queue/)
- [Exportar flujos de Architect a YAML](/es/centrex/blog/export-architect-flow-yaml/)
- [Conectar Claude a Genesys Cloud: guía paso a paso](/es/centrex/claude/)
- [Crear una cola con Claude, paso a paso](/es/centrex/blog/create-queue-with-claude/)
- Genesys: [About Genesys Cloud Copilot](https://help.genesys.cloud/articles/about-genesys-cloud-copilot/) y el
  [API Explorer](https://developer.genesys.cloud/devapps/api-explorer)
