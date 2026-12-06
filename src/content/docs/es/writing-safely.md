---
title: "Escribir de forma segura: plan y luego apply"
description: "Cómo escribe Centrex en Genesys Cloud: plan muestra el cambio sin escribir; apply revisa, escribe, confirma y registra. También exportar y publicar flujos."
order: 2
source: "docs/writing-safely.md"
---

```sh
centrex plan putRoutingQueue --params '{"path":{"queueId":"..."},"body":{"name":"Support Tier 1"}}'
centrex apply <planId>
```

- `plan` no escribe nada. Lo que muestra depende de la escritura:
  - PUT o PATCH: lee el recurso actual con el GET de la misma ruta y muestra los campos que cambian, con su
    valor antes y después. Un PUT reemplaza el recurso entero, así que los campos que su cuerpo omite aparecen
    como `removed` (salvo los campos de solo lectura y los campos que la definición del cuerpo no declara). Antes
    se valida el cuerpo contra su definición: tipos y enums en ambos casos, campos obligatorios solo en un PUT;
    si no coincide, se rechaza, nombrando cada campo.
  - POST de creación (un POST a una colección que tiene un GET en `<path>/{id}`, como `postRoutingQueues`):
    valida el contenido contra la forma del cuerpo (campos obligatorios, tipos, enums) y lo repite; un contenido
    incorrecto se rechaza.
  - En los tres casos, un campo de primer nivel del cuerpo que la definición no declara aparece en los
    `warnings` del plan.
  - POST de acción (cualquier otro POST, como `postConversationDisconnect`): lee el recurso sobre el que actúa
    y describe la llamada.
  - DELETE: lee y muestra el recurso entero.
  - Cuando ningún GET lee el estado actual (`postFlowsActionsPublish`, `putConversationTags`), o el GET responde
    403 o 404: lo dice (`stateKnown: false`, con `stateError` nombrando el GET, el estado y el código cuando
    respondió), repite la llamada y el contenido, y `apply` escribe sin la comprobación de cambios. Un
    DELETE cuyo GET responde 404 se rechaza: no hay nada que borrar.

  Lista los permisos que requiere la operación, guarda el plan en la carpeta `plans/` de la org e imprime el
  `planId`. Los valores de campos con nombre de secreto (`apiKey`, `password`, `token`, `secret`,
  `credential`...) se ocultan en el archivo del plan y se listan en `secretFields` por ruta con puntos
  (`body.apiKey`); vuelve a darlos a `apply` (`centrex apply <planId> --secrets '{"body.apiKey":"..."}'`, o el
  argumento `secrets` de la herramienta MCP `apply`). Se envían con la escritura y nunca se guardan ni se
  registran. Un cambio en un campo con nombre de secreto que toca el plan se sigue detectando en apply: el plan
  guarda un resumen SHA-256 de su valor, nunca el valor.
- `apply <planId>` vuelve a leer el recurso y se niega cuando algún campo que toca el plan (o la `version` del
  recurso) ha cambiado desde el plan, nombrando el campo, o cuando un recurso que borrar o sobre el que actuar
  ya no existe. Si no, escribe, vuelve a leer para confirmar (un recurso creado, por el id devuelto; uno borrado
  debe responder 404), añade una línea JSON al `apply-log.jsonl` de la org y marca el plan como aplicado. El
  resultado dice `confirmed: true` cuando la relectura muestra la escritura; si no, `confirmed: false` con
  `warnings` (un recurso borrado que todavía se lee, una relectura que falló, una escritura sin GET para
  releerla). La escritura se hizo en ambos casos, y el plan queda aplicado. Un plan se aplica una vez
  y caduca 30 minutos después de crearse. Un apply primero reclama el plan (su archivo pasa a `plans/applying/`),
  así que dos apply del mismo plan a la vez escriben una sola vez: el segundo se rechaza. Cuando la escritura
  falla, el plan vuelve a pendiente. Un rechazo (desconocido, caducado, ya aplicado o en aplicación, obsoleto,
  modo solo lectura, secretos que faltan) no escribe nada y también añade un registro, con `"result": "refused"`
  y el `reason`.
- `execute` rechaza toda operación de escritura.
- Con `CENTREX_READ_ONLY=1`, `plan` y `apply` rechazan toda escritura.

## Archivos de flujo: exportar y publicar

Centrex exporta un flujo de Architect como YAML y publica un archivo YAML, sin Archy.

```sh
centrex exec postFlowsExportJobs --params '{"body":{"flows":[{"flow":{"id":"<flowId>"}}]}}'
centrex plan postFlowsJobs --params '{"body":{"file":"main-ivr-inboundcall-3.yaml"}}'
centrex apply <planId>
```

- **Exportar** es una lectura y no necesita plan. `execute` registra el trabajo de exportación de un flujo (por
  `flow.id`, o por `flow.name` y `flow.type`; la versión publicada salvo que se indique `flow.version`; solo
  YAML), lo consulta hasta que termina, descarga el archivo y lo escribe en
  `<org folder>/flows/<name>-<type>-<version>.yaml`, privado para el usuario. Un archivo existente nunca se
  sobrescribe: si el contenido es el mismo, se deja como está (`written: false`); si es distinto, recibe un
  nombre numerado (`-2`, `-3`...). El resultado da la ruta del archivo y su hash, no el YAML.
- **Plan** recibe `body.file`: un archivo YAML dentro de la carpeta de la org (un nombre sin ruta se busca en
  `flows/`). Lee el nombre y el tipo del flujo del archivo y muestra:
  - `target`: `update` del flujo existente con ese nombre y tipo, o `create`. Un nombre cambiado crea un flujo
    nuevo y deja el original como está; el primer aviso lo dice en mayúsculas.
  - `diff`: un diff por líneas contra el flujo publicado, exportado en ese momento (`base` guarda su versión y
    hash).
  - `validation`: qué validó el archivo, o `ran: false` con una nota. Todavía no se incluye ninguna validación,
    así que hoy cada plan dice que no se ejecutó ninguna; un problema en el archivo aparece como un error del
    trabajo de publicación.
  - `warnings`: que publicar reemplaza un flujo en producción de inmediato.

  El archivo del plan guarda una copia congelada del archivo y su SHA-256. Editar el archivo después no cambia
  nada: `apply` publica la copia que congeló el plan. Los valores de campos con nombre de secreto se ocultan en
  esa copia y se listan en `secretFields` como `flow.L<line>.<key>`; vuelve a dar cada uno a `apply` como el
  texto escrito en el archivo después de la clave.
- **Apply** se niega cuando el flujo ya no es el que vio el plan (otra versión publicada, otro contenido, un
  flujo que apareció o desapareció). Después registra el trabajo con `createStubs: false` (siempre: una
  referencia que el flujo no puede resolver debe hacer fallar el trabajo, no crear recursos), sube el archivo,
  consulta el trabajo hasta que termina y comprueba que el flujo tiene una versión publicada más nueva (para un
  flujo nuevo: que existe con ese nombre y tipo). Un trabajo fallido es un `FlowJobFailedError` con los mensajes
  del trabajo; no se publica nada y el plan sigue pendiente. Un trabajo que sigue en curso después de cinco
  minutos se informa como aplicado pero con `confirmed: false`, con el id del trabajo para seguirlo.
- **URL firmadas.** La descarga y la subida van a un host de almacenamiento mediante URL firmadas, las únicas
  llamadas que Centrex hace fuera de los hosts de inicio de sesión y de la API. Solo se hacen para una URL que
  `postFlowsJobs` o `getFlowsExportJob` acaba de devolver, por https, sin token y sin más cabeceras que las que
  la API devolvió para la subida, y sin seguir redirecciones. Una URL firmada nunca se escribe en un plan, en el
  registro de apply, en un resultado ni en un error.

## Nunca pongas `apply` en la lista de permitidos

Centrex no intenta demostrar que una persona aprobó un plan. El control humano es el aviso de permiso de tu
cliente sobre `apply` (el comando `centrex apply`, o la herramienta `apply` del servidor MCP). **Nunca añadas
`apply` a la lista de permitidos del cliente** (por ejemplo, `permissions.allow` de Claude Code): un `apply` en
la lista de permitidos deja que el agente escriba en la org sin que nadie vea el plan. Las acciones de solo
lectura (`search`, `describe`, `execute`, `status`, `plan`) sí pueden estar en la lista de permitidos.
