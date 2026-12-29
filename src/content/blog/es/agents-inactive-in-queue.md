---
title: "Agente inactivo en la cola de Genesys Cloud: miembro, activo y On Queue son tres cosas"
description: "Un agente puede ser miembro de una cola, estar On Queue y no recibir llamadas por estar inactivo en ella. Qué es cada estado y cómo ver quién lo está."
date: 2026-12-29
headTitle: "Agente inactivo en la cola de Genesys Cloud"
---

Un agente inactivo pertenece a la cola, pero la tiene apagada, así que sus interacciones pasan de largo aunque esté
On Queue. Para arreglarlo en Genesys Cloud™, abre la vista Queues Agents Detail de esa cola, pulsa el enlace
**(Inactive)** del final, marca a los agentes y pulsa **Activate Agents**. También puede hacerlo el propio agente:
ajustes de usuario y **Activate Queues**. No hace falta sacar a nadie de la cola y volver a añadirlo.

## Tres interruptores que parecen uno

| Estado | Pregunta a la que responde | Quién lo cambia | En la API |
| --- | --- | --- | --- |
| Miembro | ¿Pertenece este agente a la cola? | Un administrador, o un grupo asignado a la cola | El agente sale en `getRoutingQueueMembers` |
| Activo (joined) | ¿Tiene encendida esta cola? | El agente o un supervisor | `joined` es `true` |
| On Queue | ¿Está atendiendo interacciones ahora? | El agente o un supervisor | `routingStatus.status`; `OFF_QUEUE` significa que no |

Un agente necesita los tres. Los miembros
[reciben interacciones de sus colas activadas mientras están On Queue](https://help.genesys.cloud/articles/activate-agents-on-queues/),
y [activar o desactivar una cola no cambia la pertenencia](https://help.genesys.cloud/articles/choose-queues-work/).
On Queue es un único estado de la persona, mientras que activo se marca cola por cola. Por eso alguien puede pasar
la mañana atendiendo llamadas de Ventas sin recibir ninguna de Soporte.

## Lee la combinación

| Miembro | Activo | On Queue | Qué ocurre |
| --- | --- | --- | --- |
| Sí | Sí | Sí | Puede recibir interacciones, si las skills y la capacidad lo permiten |
| Sí | Sí | No | Normal fuera de su horario |
| Sí | **No** | Sí | El caso oculto: parece disponible y no recibe nada de esta cola |
| Sí | No | No | Nadie lo nota hasta el siguiente turno |
| No | | Sí | Hay que añadirlo como miembro antes de poder activarlo |

## Lista todos los miembros inactivos de una cola

En pantalla, el enlace (Inactive) de la vista
[Queues Agents Detail](https://help.genesys.cloud/articles/queues-agents-detail-view/) basta para una cola. Para
activar a gente desde ahí necesitas Routing > Queue > Edit o Routing > QueueMember > Manage.

Para muchas colas, la API es más rápida. La lectura de miembros tiene un filtro justo para esto:

```sh
centrex exec getRoutingQueueMembers --params '{"path":{"queueId":"<queueId>"},"query":{"joined":false,"pageSize":100,"pageNumber":1}}'
```

En una página caben 100 personas como mucho, y esta lectura no dice cuántas páginas hay. Si una llega con 100, pide el
`pageNumber` 2, 3 y siguientes hasta que una venga vacía. No te fíes aquí de `--all-pages`: como no hay un total, Centrex puede
tomar la primera página por la última.

Sin Centrex, es un GET a `/api/v2/routing/queues/{queueId}/members` con `joined=false`. Cada miembro viene con
`name`, `joined`, `ringNumber`, `memberBy` y `routingStatus`.

Para saber qué colas abrir primero, léelas todas con `getRoutingQueues`. Cada cola trae `memberCount` y
`joinedMemberCount`:

- Los dos son iguales: no hay nadie inactivo.
- `joinedMemberCount` es menor: la diferencia es el número de inactivos.
- `joinedMemberCount` es 0 y `memberCount` no: ningún miembro recibe sus interacciones, esté en el estado que esté.

Son contadores guardados. La propia API tiene una opción para recalcularlos cuando se descuadran, así que confírmalo con la
lista de miembros antes de actuar.

Desde el lado del agente, `getUserQueues` con `joined` a `false` da las colas que una persona tiene apagadas.

## ¿Por qué se quedaron inactivos?

Hay dos vías documentadas: lo hizo el agente o lo hizo un supervisor, de uno en uno o en bloque. En un
[hilo de octubre de 2026](https://community.genesys.com/discussion/all-agents-became-inactive-in-a-queue-how-can-we-identify-the-cause),
todos los agentes de una cola aparecían inactivos mientras las llamadas esperaban. Su autor volvió para contar la causa: un
supervisor los había desactivado a todos sin querer. La casilla de la cabecera de la vista marca a todo el mundo, así que es
fácil equivocarse.

Para saber quién fue, abre el Audit Viewer a esa hora. Personal de Genesys
[dijo en 2024](https://community.genesys.com/discussion/supervisorwfm) que una desactivación en bloque aparece ahí con el tipo de entidad
**Queue** y la acción **Member Update**. Busca un `joined` que pase de true a false. El visor
[cubre los últimos 14 días](https://help.genesys.cloud/articles/view-audit-events/). No he encontrado ningún proceso documentado que
desactive a los miembros por su cuenta.

Si los agentes no deben apagar colas, el permiso que hay que revisar es
[Routing > Queue > Join](https://help.genesys.cloud/articles/choose-queues-work/). Un partner del hilo de octubre cuenta que quitarlo del rol de agente funcionó en una org de pruebas, dejando Routing > QueueMember > Manage a los
supervisores. Pruébalo antes con un solo agente, porque los permisos de varios roles se suman.

## Una revisión diaria con Claude

Con [Centrex](/es/centrex/) puedes preguntar por toda la org y recibir una lista con la que trabajar:

```text
Lee todas las colas y compara memberCount con joinedMemberCount. En las colas donde no coincidan, dime los
miembros inactivos con su nombre y su estado de enrutamiento actual. Lee los miembros página a página hasta que
una venga vacía. Pon primero a quienes están On Queue ahora y
las colas sin ningún miembro activo. No cambies nada.
```

Claude lee las colas y después los miembros de las que no cuadran. Un ejemplo de la respuesta, con datos inventados:

| Cola | Miembros | Activos | Inactivos y On Queue ahora |
| --- | --- | --- | --- |
| Soporte | 12 | 0 | Ana, Luis |
| Ventas | 8 | 7 | Marta |

Estar inactivo no siempre es un error. Alguien puede tener una cola apagada a propósito, como un agente de refuerzo.
El informe no puede saberlo, así que consulta al supervisor antes de activar a nadie.

## Activar a alguien desde la misma conversación

Esto es una escritura, así que pasa por un plan y por tu aprobación. Para un miembro, Claude planifica
`patchRoutingQueueMember` con el id de la cola, el id del miembro y estos datos:

```json
{
  "joined": true
}
```

Tres cosas que conviene saber antes de usarlo:

- **El plan no puede enseñar el valor actual.** La API no tiene una lectura de un solo miembro en esa dirección. El
  plan dice que el estado es desconocido y muestra la llamada que hará. Mira antes la lista.
- **El apply no puede confirmarlo por sí solo.** Pide a Claude que vuelva a leer los miembros después y compruebe que
  `joined` es `true`.
- **Es una persona por plan.** La API tiene además una operación en bloque, `patchRoutingQueueMembers`, para hasta 100
  usuarios, pero Centrex se niega a planificarla: este tipo de cambio lo compara campo a campo, y aquí los datos son una lista. Para activar a un equipo entero van mejor las
  casillas de la vista Queues Agents Detail.

La lectura necesita `routing:queue:view`; el cambio, `routing:queueMember:manage` o `routing:queue:edit`.

## Más información

- [Nivel de servicio por cola: cómo se calcula](/es/centrex/blog/service-level-by-queue/)
- [Escrituras seguras: plan, aprobación y apply](/es/centrex/safe-writes/)
- [Crear una cola en Genesys Cloud con Claude](/es/centrex/blog/create-queue-with-claude/)
- [Activar y desactivar agentes en colas](https://help.genesys.cloud/articles/activate-agents-on-queues/) (Genesys, en inglés)
- [Elegir en qué colas trabajar](https://help.genesys.cloud/articles/choose-queues-work/) (Genesys, en inglés)
