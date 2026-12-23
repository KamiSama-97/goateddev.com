---
title: "Centrex: servidor MCP para Genesys Cloud"
description: "Docs de Centrex, servidor MCP para Genesys Cloud: instalar, conectar Claude Code, GitHub Copilot o Devin, las seis acciones y por qué escribir es seguro."
order: 1
headTitle: "Documentación de Centrex: servidor MCP para Genesys Cloud"
source: "README.md"
---

Centrex es un servidor MCP para Genesys Cloud™ que permite a Claude, GitHub Copilot y otros asistentes de IA leer tu
org y cambiarla de forma segura: cada escritura es un plan que apruebas antes.

Funciona con seis acciones sobre la Platform API de Genesys Cloud: `search`, `describe`, `execute`, `plan`,
`apply` y `status`. Las lecturas se ejecutan directamente. Cada escritura pasa por un plan que una persona puede ver y luego por un apply de
ese plan que una persona aprueba.

Es un comando (`centrex`) y un servidor MCP (`centrex mcp`) en un solo paquete npm:
[centrex-genesys-cloud-mcp-server en npm](https://www.npmjs.com/package/centrex-genesys-cloud-mcp-server).

**Sitio web:** [goateddev.com/es/centrex](https://goateddev.com/es/centrex/) ·
[Servidor MCP para Genesys Cloud](https://goateddev.com/es/centrex/mcp-server/) ·
[Escrituras seguras: plan, aprobación y apply](https://goateddev.com/es/centrex/safe-writes/) ·
[Usar Claude con Genesys Cloud](https://goateddev.com/es/centrex/claude/) ·
[Usar GitHub Copilot con Genesys Cloud](https://goateddev.com/es/centrex/github-copilot/) ·
En inglés: [goateddev.com/centrex](https://goateddev.com/centrex/)

El repositorio público de documentación, [KamiSama-97/centrex-genesys-cloud-mcp-server](https://github.com/KamiSama-97/centrex-genesys-cloud-mcp-server), contiene esta documentación y el gestor
de incidencias. El código fuente no es público.

## Qué puedes pedir

Lo pides con tus palabras. El asistente encuentra las operaciones de la API de Genesys Cloud, lee tu org y
responde con lo que ha encontrado. Estos son ejemplos del [sitio web](https://goateddev.com/es/centrex/), con
datos inventados.

### «Ayer una llamada esperó 6 minutos y nadie la atendió. ¿Qué pasó?»

El asistente sigue la llamada por el flujo de Architect, la cola, el estado del agente y sus skills de
routing, y dice en qué paso falló.

![Claude analiza una llamada de Genesys Cloud que no se enrutó a un agente: el flujo, la cola y el estado del agente son correctos, y al agente le falta el skill de routing que pide el flujo](/img/centrex/chat-call-not-routed-es.png)

### «Revisa este flujo de Architect y dime qué le falla»

![Claude revisa un flujo de Architect de Genesys Cloud con Centrex y enumera cuatro puntos débiles: una acción de datos sin salida de fallo, un menú que cuelga, un horario sin festivos y una transferencia que pide un skill poco común](/img/centrex/chat-flow-review-es.png)

### «Dale a Marta el skill Voz»

Una escritura es primero un plan. Aquí alguien cambió al mismo agente entre el plan y el apply, así que Centrex
lo rechaza y no se escribe nada.

![Centrex rechaza aplicar un plan obsoleto: los skills de routing del agente cambiaron después del plan, así que no se escribe nada en la org de Genesys Cloud](/img/centrex/chat-stale-plan-es.png)

Más cosas que pedir:

- «¿Qué roles tiene este usuario y en qué divisiones?»
- «Enséñame todas las colas sin miembros.»
- «Crea una cola llamada Soporte Fin de Semana y comprueba antes que no exista.»
  ([paso a paso](/es/centrex/blog/create-queue-with-claude/))
- «Exporta este flujo como YAML.»

## Mira la demo

[![Ver en YouTube: demo de Centrex, servidor MCP para Genesys Cloud con Claude y GitHub Copilot (escrituras seguras)](/img/centrex/demo-video.jpg)](https://www.youtube.com/watch?v=RPSzSMO5p0I)

## Instalación

Centrex necesita Node.js 22 o posterior.

```sh
npm install -g centrex-genesys-cloud-mcp-server
centrex --help
```

Para usarlo sin instalarlo, pon `npx -y centrex-genesys-cloud-mcp-server` en lugar de `centrex`.

## Conéctalo a tu agente

Con Claude Code, un solo comando añade el servidor MCP:

```sh
claude mcp add centrex \
  -e GENESYSCLOUD_REGION=mypurecloud.ie \
  -e GENESYSCLOUD_OAUTHCLIENT_ID=<client id> \
  -e GENESYSCLOUD_OAUTHCLIENT_SECRET=<client secret> \
  -- npx -y centrex-genesys-cloud-mcp-server mcp
```

| Cliente | Guía | Guía paso a paso | Estado |
|---|---|---|---|
| Claude Code | [Claude Code](/es/centrex/docs/claude-code/) | [Usar Claude con Genesys Cloud](https://goateddev.com/es/centrex/claude/) ([en inglés](https://goateddev.com/centrex/claude/)) | Compatible |
| GitHub Copilot en VS Code | [GitHub Copilot](/es/centrex/docs/github-copilot/) | [Usar GitHub Copilot con Genesys Cloud](https://goateddev.com/es/centrex/github-copilot/) ([en inglés](https://goateddev.com/centrex/github-copilot/)) | En pruebas |
| Devin (Local y CLI) | [Devin](/es/centrex/docs/devin/) | | En pruebas |

Centrex inicia sesión con un cliente OAuth de tu org (grant Client Credentials). El agente solo puede hacer lo que
permiten los roles de ese cliente.

## Las seis acciones

| Acción | Qué hace | Escribe en la org |
|---|---|---|
| `search` | Encuentra la operación para una pregunta hecha con tus propias palabras, en inglés o en español | No |
| `describe` | Muestra los parámetros de una operación, los permisos que necesita y si lee o escribe | No |
| `execute` | Ejecuta una operación de lectura. Rechaza toda escritura | No |
| `plan` | Prepara una escritura y muestra qué cambiaría, antes y después | No |
| `apply` | Ejecuta un plan: vuelve a leer, escribe, confirma y registra | Sí, después de que lo apruebes |
| `status` | Muestra la org, la región, el token y los planes pendientes | No |

El catálogo que hay detrás tiene 3.301 operaciones de la Platform API, además de recetas para tareas que llevan varios
pasos.

Desde una terminal, las mismas acciones son comandos:

```sh
centrex search "queue members"
centrex describe getRoutingQueueMembers
centrex exec getRoutingQueueMembers --params '{"path":{"queueId":"<queueId>"}}'
centrex plan putRoutingQueue --params '{"path":{"queueId":"<queueId>"},"body":{"name":"Support Tier 1"}}'
centrex apply <planId>
```

## Por qué es seguro dárselo a un agente

- **Ninguna escritura sin plan.** `execute` rechaza las escrituras. `plan` no escribe nada y muestra el cambio. `apply` es
  la única acción que escribe.
- **Tú apruebas cada escritura.** La aprobación es el aviso de permiso de tu cliente sobre `apply`. Nunca pongas `apply` en
  una lista de permitidos.
- **Un plan obsoleto se rechaza.** Si alguien cambió el mismo recurso entre el plan y el apply, no se escribe
  nada.
- **Los planes son de un solo uso** y caducan a los 30 minutos.
- **Los secretos se ocultan** por nombre de campo en planes, registros y respuestas guardadas.
- **Cada escritura se registra** en `apply-log.jsonl`, con el estado antes y después. Los rechazos también se registran.
- **Modo solo lectura.** Con `CENTREX_READ_ONLY=1`, `plan` y `apply` rechazan toda escritura.
- **Nada sale de tu equipo** salvo las llamadas a la región de tu propia org. Sin telemetría.

Los detalles están en [Escribir de forma segura](/es/centrex/docs/writing-safely/).

## Preguntas frecuentes

**¿Hay un servidor MCP para Genesys Cloud?**
Sí: Centrex. Da a un asistente de IA la Platform API de Genesys Cloud con seis acciones, con 3.301
operaciones en su catálogo.

**¿Con qué asistentes de IA funciona?**
Claude Code es compatible. GitHub Copilot en VS Code y Devin están en pruebas. Consulta
[Conéctalo a tu agente](#conéctalo-a-tu-agente).

**¿Puede el asistente cambiar mi org sin preguntar?**
No, salvo que tú lo permitas. Una escritura necesita `apply`, y tu cliente te pregunta antes de ejecutar `apply`.
No pongas `apply` en ninguna lista de permitidos. Con `CENTREX_READ_ONLY=1` no es posible ninguna escritura.

**¿Qué puede ver y hacer el asistente?**
Solo lo que permiten los roles del cliente OAuth que le das.

**¿Salen mis datos de mi equipo?**
Centrex solo llama a la región de tu propia org. No envía telemetría.

**¿Es gratis?**
Es gratis para instalar y usar. La licencia es propietaria y el código fuente no es público.

**¿Sustituye a CX as Code o a Archy?**
No. Consulta [Qué no es Centrex](#qué-no-es-centrex). Sí exporta y publica archivos de flujos de Architect sin
Archy: consulta [Escribir de forma segura](/es/centrex/docs/writing-safely/).

## Documentación

- [Sitio web: Centrex, el servidor MCP para Genesys Cloud](https://goateddev.com/es/centrex/)
  ([en inglés](https://goateddev.com/centrex/))
- [Servidor MCP para Genesys Cloud: qué cubre Centrex y qué clientes funcionan](https://goateddev.com/es/centrex/mcp-server/)
- [Escrituras seguras: plan, aprobación y apply](https://goateddev.com/es/centrex/safe-writes/)
- [Usar Claude con Genesys Cloud](https://goateddev.com/es/centrex/claude/), paso a paso
  ([en inglés](https://goateddev.com/centrex/claude/))
- [Usar GitHub Copilot con Genesys Cloud](https://goateddev.com/es/centrex/github-copilot/), paso a paso
  ([en inglés](https://goateddev.com/centrex/github-copilot/))
- [Escribir de forma segura: plan y luego apply](/es/centrex/docs/writing-safely/), incluidos los archivos de flujos de Architect
- [Claude Code](/es/centrex/docs/claude-code/)
- [GitHub Copilot](/es/centrex/docs/github-copilot/)
- [Devin](/es/centrex/docs/devin/)
- [El método del agente experto](/es/centrex/docs/expert-method/)
- [Referencia: variables de entorno y carpeta de salida](/es/centrex/docs/reference/)
- [Registro de cambios](/es/centrex/docs/changelog/)

## Qué no es Centrex

Centrex no sustituye a CX as Code (el proveedor de Terraform para Genesys Cloud). No exporta ni importa una
org entera y no migra configuración en bloque entre orgs. Trabaja sobre una org a la vez, una
escritura aprobada a la vez.

## Preguntas y problemas

Abre una [incidencia](https://github.com/KamiSama-97/centrex-genesys-cloud-mcp-server/issues). Nunca pegues un secreto de cliente, un token ni
datos de tu org en una incidencia. Para informar de un problema de seguridad, consulta [Seguridad](/es/centrex/docs/security/).

## Licencia

Centrex es software propietario: gratis para instalar y usar, no para copiar, modificar ni redistribuir. Consulta
la [Licencia](/es/centrex/docs/license/). Esta documentación está cubierta por el mismo copyright.

Centrex no está afiliado, respaldado ni patrocinado por Genesys. Genesys y Genesys Cloud son marcas comerciales de
Genesys Cloud Services, Inc.
