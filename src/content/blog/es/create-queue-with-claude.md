---
title: "Crear una cola en Genesys Cloud con Claude, paso a paso"
description: "Cómo crear una cola en Genesys Cloud pidiéndoselo a Claude: Centrex encuentra la operación de la API, muestra un plan y solo escribe si lo apruebas."
date: 2026-12-06
headTitle: "Crear una cola en Genesys Cloud con Claude e IA: paso a paso"
---

Crear una cola en las pantallas de administración de Genesys Cloud™ lleva un minuto. Crearla igual en tres orgs,
o que alguien la revise antes de que exista, lleva más. Este artículo sigue una petición, «crea una cola», desde
la frase que escribes en Claude Code hasta la cola en tu org, y muestra el único momento en el que decides tú.

Claude llega a tu org a través de [Centrex](/es/centrex/), un servidor MCP para Genesys Cloud. Centrex le da a
Claude seis acciones. Cuatro solo consultan, una prepara un cambio sin hacerlo y una hace el cambio después de
que lo apruebes.

## Qué necesitas

- Claude Code conectado a tu org con Centrex: sigue la
  [guía paso a paso](/es/centrex/claude/).
- Un cliente OAuth cuyo rol tenga los permisos `routing:queue:view` y `routing:queue:add`. Claude solo puede
  hacer lo que ese rol permite.

## 1. Pídelo con tus palabras

En Claude Code, en la carpeta donde añadiste Centrex:

```text
Crea una cola llamada "Soporte Fin de Semana" con la descripción "Llamadas fuera del horario de oficina".
Antes comprueba que no exista ya una cola con ese nombre.
```

No nombras ninguna operación de la API ni escribes JSON. Encontrarlas es trabajo de Claude.

## 2. Claude encuentra la operación

Claude llama a la acción `search` con palabras de tu petición. Entre los primeros resultados que Centrex
devuelve para «crear cola» está este:

```json
{
  "kind": "operation",
  "id": "postRoutingQueues",
  "verb": "post",
  "path": "/api/v2/routing/queues",
  "summary": "Create a queue"
}
```

La misma búsqueda en inglés, «create queue», devuelve la misma operación. Todavía no se ha tocado tu org:
`search` lee un catálogo que viene dentro de Centrex.

## 3. Claude revisa qué necesita la operación

Después viene `describe`, que también lee solo el catálogo. De `postRoutingQueues` dice, entre otras cosas:

```json
{
  "id": "postRoutingQueues",
  "summary": "Create a queue",
  "classification": "write",
  "permissions": {
    "type": "ANY",
    "permissions": ["routing:queue:add"]
  }
}
```

Aquí importan tres datos. La operación es una **escritura**, así que no se puede ejecutar directamente. Necesita
el permiso `routing:queue:add`. Y de los 43 campos que admite una cola, solo uno es obligatorio: `name`. Todo lo
que no indiques queda con el valor por defecto que Genesys Cloud da a una cola nueva.

## 4. Claude lee tu org

Pediste una comprobación, y leer está permitido sin plan. Claude llama a `execute` con la operación de lectura
`getRoutingQueues`, filtrando por nombre. `execute` solo ejecuta lecturas: si Claude intentara crear la cola con
ella, Centrex lo rechazaría.

Si ya existe una cola llamada «Soporte Fin de Semana», te enteras aquí, antes de que se cree nada.

## 5. Claude prepara un plan

Ahora la escritura. Claude llama a `plan` con la operación y los datos:

```json
{
  "name": "Soporte Fin de Semana",
  "description": "Llamadas fuera del horario de oficina"
}
```

`plan` no crea nada. Para un recurso nuevo comprueba los datos contra lo que acepta la operación (campos
obligatorios, tipos, valores permitidos) y rechaza los incorrectos, nombrando cada campo erróneo. Después
muestra los datos que se enviarían y los permisos que necesita la operación, y le da un id al plan.

Claude te enseña ese plan. Este es el momento de leerlo: el nombre, la descripción y nada que no hayas pedido.

## 6. Tú apruebas, y solo entonces se crea

Para hacer el cambio, Claude tiene que llamar a `apply` con el id del plan, y Claude Code te pide permiso antes.
Ese aviso es tu aprobación. Si lo permites, Centrex:

1. crea la cola;
2. la vuelve a leer por el id que devolvió Genesys Cloud, para confirmar que existe;
3. añade una línea a un archivo de registro en tu equipo con lo que se escribió.

Si lo rechazas, no pasa nada. El plan se puede aplicar una sola vez y caduca 30 minutos después de crearse.

**Nunca pongas `apply` en la lista de herramientas que Claude puede usar sin preguntar.** Ese aviso es el único
momento en que una persona aprueba una escritura. [Escrituras seguras](/es/centrex/safe-writes/) explica por qué
y cómo configurar los permisos.

## Lo mismo desde una terminal

Centrex también es un comando, así que puedes hacer cada paso tú:

```sh
centrex search "crear cola"
centrex describe postRoutingQueues
centrex exec getRoutingQueues --params '{"query":{"name":"Soporte Fin de Semana"}}'
centrex plan postRoutingQueues --params '{"body":{"name":"Soporte Fin de Semana","description":"Llamadas fuera del horario de oficina"}}'
centrex apply <planId>
```

## Qué pedir después

Una cola sin nadie no atiende nada. En la misma conversación puedes seguir:

- «Añade a Ana y a Luis a Soporte Fin de Semana.» Claude planifica un cambio en los miembros de la cola.
- «Ponle a Soporte Fin de Semana los códigos de finalización (wrap-up) de la cola Soporte.» Claude lee una cola y planifica el
  cambio en la otra.
- «Enséñame todas las colas sin miembros.» Una lectura: sin plan y sin aprobación.

Cada cambio vuelve a ser un plan que ves y un apply que apruebas.

## Más información

- [Conectar Claude a Genesys Cloud: guía paso a paso](/es/centrex/claude/)
- [Escrituras seguras: plan, aprobación y apply](/es/centrex/safe-writes/)
- [Qué es Centrex: el servidor MCP para Genesys Cloud](/es/centrex/mcp-server/)
