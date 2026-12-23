---
title: "Registro de cambios"
description: "Cada cambio de comportamiento o de formato del paquete centrex que un agente, un script o una persona puede notar, versión por versión."
order: 8
headTitle: "Registro de cambios de Centrex"
source: "CHANGELOG.md"
---

Cada cambio de comportamiento o de formato del paquete de Centrex que un agente, un script o una persona puede notar. El formato sigue [Keep a Changelog](https://keepachangelog.com/en/1.1.0/); `0.1.0` es la primera versión.

## [Unreleased]

## [0.1.5] - 2026-12-23

### Cambiado

- **El paquete de npm pasa a llamarse `centrex-genesys-cloud-mcp-server`**; antes era `centrex`. El comando sigue siendo `centrex` y el servidor MCP sigue siendo `centrex mcp`. Para cambiar, ejecuta `npm uninstall -g centrex` y luego `npm install -g centrex-genesys-cloud-mcp-server`: los dos paquetes instalan el mismo comando, así que el antiguo tiene que salir primero. Con `npx`, usa `npx -y centrex-genesys-cloud-mcp-server mcp`. El paquete `centrex` se queda en 0.1.4 y no recibe más versiones.
- La entrada del MCP Registry oficial es ahora `io.github.KamiSama-97/centrex-genesys-cloud-mcp-server`, con el título "Centrex: MCP server for Genesys Cloud™".
- La documentación pública y el gestor de incidencias se han movido a `https://github.com/KamiSama-97/centrex-genesys-cloud-mcp-server`.

## [0.1.4] - 2026-12-06

### Añadido

- La entrada del MCP Registry oficial lleva el icono de Centrex: `server.json` lo declara como PNG y como SVG, ambos servidos por el sitio web. Los clientes y catálogos que leen el registro pueden mostrarlo junto al nombre. No cambia nada en el comando ni en el servidor MCP.
- El README, que es también la página del paquete en npm, empieza con el logo de Centrex.

## [0.1.3] - 2026-12-06

### Cambiado

- La página del paquete en npm y la entrada del MCP Registry oficial llevan al sitio web, `https://goateddev.com/centrex/`, mediante `homepage` y `websiteUrl`; la documentación completa está allí en inglés y en español. `repository` y `bugs` siguen apuntando al repositorio público de documentación. El README enlaza al sitio web. No cambia nada en el comando ni en el servidor MCP.

## [0.1.2] - 2026-12-05

### Cambiado

- La descripción en npm dice qué es Centrex con las palabras que la gente busca: un servidor MCP para Genesys Cloud™ que permite a Claude, GitHub Copilot y otros asistentes de IA leer una org y cambiarla con seguridad, cada escritura un plan aprobado antes. Palabras clave nuevas: `ai-assistant`, `claude`, `claude-code`, `github-copilot`, `copilot`, `platform-api`.

### Añadido

- Alta en el MCP Registry oficial como `io.github.KamiSama-97/centrex`: `package.json` lleva `mcpName`, y un nuevo `server.json` declara el paquete de npm, el transporte stdio que se inicia con `centrex mcp` y las tres credenciales `GENESYSCLOUD_*`, con el secreto del cliente marcado como secreto. No cambia nada en el comando ni en el servidor MCP.

## [0.1.1] - 2026-12-04

### Cambiado

- La página del paquete en npm enlaza a la documentación pública y al gestor de incidencias, `https://github.com/KamiSama-97/centrex-docs`, mediante `repository`, `homepage` y `bugs`. El README dice dónde están. No cambia nada en el comando ni en el servidor MCP.

## [0.1.0] - 2026-12-04

Primera versión en npm, bajo la licencia propietaria de `LICENSE`: se puede instalar y usar gratis, pero no copiar, modificar ni redistribuir. El paquete incluye su código empaquetado y minificado.

### Añadido: los formatos de la v1

Estas son las formas de las que dependen los scripts y los agentes; cualquier cambio en una de ellas se registra debajo.

- Códigos de salida de la CLI: `0` éxito (incluido un trabajo aún pendiente: lee `job.status`), `1` fallo de la acción, `2` error de uso (comando u opción desconocidos, valor de flag incorrecto, `--params` o `--secrets` que no son el JSON esperado). Los resultados son JSON en stdout.
- Los errores de `exec`, `plan` y `apply` se imprimen en stderr como `{ "error": { "name", "message", ...fields } }`; el servidor MCP devuelve el mismo objeto como texto de un error de herramienta. `ApiError` lleva `operationId`, `status`, `code`, `contextId`, `details`, `missingPermissions`, `attempts` y `retryAfterSeconds` cuando se conocen; `StalePlanError` lleva `planId` y `changedFields`; `TimeoutError` y `NetworkError` llevan un `code` (`timeout`, `network.error`).
- Una lectura de tipo trabajo que sigue en curso al llegar su tiempo límite es un resultado, no un error: `job: { id, state, status: "pending", polls, waitedMs, statusOperation, resultsOperation?, resume: { operationId, options: { jobId } }, note }`, con el último estado como `response`. Uno completado tiene `job.status: "completed"` y sus resultados como `response`.
- Las respuestas de hasta 20 KB de JSON (20.480 bytes; `maxInlineBytes`) vuelven en línea; las más grandes se guardan, ocultando los valores por nombre de campo de secreto, en `<org folder>/responses/<operationId>-<ISO stamp>.json` y vuelven como `saved: { file, bytes, summary: { elements, topLevelKeys, first }, note }`.
- `allPages` reúne como máximo 1.000 elementos por llamada; una nota de listado indica `{ style, pagesRead, itemsReturned, pageNumber?, pageSize?, pageCount?, total?, morePages, cappedAt?, next?, note }`.
- Un archivo de plan, `plans/<planId>.json`, contiene `{ planId, status, orgId, operationId, verb, path, params, secretFields, permissions, createdAt, expiresAt, appliedAt? }` más lo que registró su forma de escritura (`kind`: `update`, `create`, `action`, `delete` o `stateUnknown`, con el estado leído, los campos tocados, los cambios o el contenido). El resultado del plan muestra lo mismo sin los resúmenes hash de los secretos, más `planFile`. Los planes caducan 30 minutos después de crearse.
- El registro de apply, `apply-log.jsonl`, solo admite añadir líneas, un objeto JSON por línea: tras una escritura, `{ timestamp, orgId, planId, operationId, verb, path, params, stateBefore, stateAfter, result | error, confirmed?, warnings? }`; tras un rechazo, `{ timestamp, orgId, planId, operationId?, verb?, path?, params?, result: "refused", reason, error }`. Los parámetros y los estados se ocultan por nombre de campo de secreto.

### Añadido: exportación y publicación de flujos

- `execute postFlowsExportJobs` exporta un flujo como YAML. Se ejecuta como lectura aunque el catálogo clasifica el POST como escritura: cuerpo `{ flows: [{ flow: { id | name + type, version? }, exportType?: "Yaml" }] }`, exactamente un flujo. El archivo queda en `<org folder>/flows/<name>-<type>-<version>.yaml` (carpeta nueva, privada) y nunca se sobrescribe: si el contenido es idéntico no se toca, si es distinto recibe `-2`, `-3`... El resultado es `{ operationId, verb, path, response: { file, written, flow: { id, name, type, version }, bytes, sha256 }, notes }`.
- `plan postFlowsJobs` recibe `body: { file }` (un archivo YAML dentro de la carpeta de la org; se rechaza un `createStubs` distinto de `false`) y devuelve un plan de un `kind` nuevo, `flowPublish`: `{ flow: { name, type }, target: { action: "update", flowId, publishedVersion } | { action: "create" }, file, frozen: { sha256, bytes }, base: { version, sha256 } | null, diff: { identical, added, removed, lines, truncated } | null, validation: { ran: false, note } | { ran: true, validator, valid, problems }, warnings }`. El archivo de plan también guarda `frozen.yaml` (el archivo, con los valores bajo nombres de campo de secreto ocultos) y `frozen.redactions`; `secretFields` los nombra `flow.L<line>.<key>`.
- `apply` de un plan `flowPublish` publica la copia congelada: registra el trabajo con `createStubs: false`, sube el archivo y consulta `getFlowsJob` hasta que termina. Su resultado tiene `state: { flow: { id, name, type, publishedVersion } }` y `response: { jobId, status, messages }`. Se rechaza con un `StalePlanError` (`changedFields`: `publishedVersion` o `published flow content`) cuando el flujo en vivo cambió desde el plan. `confirmed` es true cuando el flujo tiene una versión publicada más nueva (un flujo nuevo: existe con el nombre y el tipo planeados).
- Errores nuevos: `FlowJobFailedError` (`operationId`, `jobId`, `messages`) para un trabajo de exportación o publicación que terminó en Failure, `FlowJobError`, `StorageError` (`status`, `code`, `attempts`) y `StorageUrlError` (`code: "storage.url.refused"`) para las URL firmadas. Ningún error, plan, registro ni resultado lleva una URL firmada.
- El cliente llama a un host distinto de los hosts de inicio de sesión y de la API en un único caso: una URL firmada que `postFlowsJobs` o `getFlowsExportJob` acaba de devolver, solo https, sin token, sin redirecciones y, para la subida, solo con los encabezados que devolvió la API (`Client.storage`).
- `describe` de `postFlowsExportJobs` y `postFlowsJobs` añade un texto `flowFile` que explica cómo se usa cada uno.
- `ExecutorOptions.flowValidator` es donde se conecta al plan una validación de un archivo de flujo que no lo publica. Todavía no se incluye ninguna: todos los planes dicen `validation.ran: false`.

### Añadido: el método del agente experto

- `describe` responde a tres ids nuevos, `method`, `method:diagnosis` y `method:testing`, con `{ kind: "method", id, part, bootstrapFormat, ids, text }`. Son texto incluido en `catalog/method/`, nunca aparecen en `search`, y una parte desconocida falla con un `MethodError` que lista los ids válidos.
- `method:diagnosis` añade `suspects: { base, local, localPath, localNote? }`: la lista de sospechosos base de `catalog/method/suspects.md` y las líneas de `<org folder>/suspects.md`. Es el único `describe` que llega a la org (para saber de qué org se trata); cuando no puede, `local` está vacío, `localPath` es null y `localNote` dice por qué.
- Comando nuevo `centrex bootstrap [--dir <folder>] [--force]`: escribe `.claude/skills/centrex-expert/SKILL.md` e imprime `{ path, action, format, previousFormat, message }`, donde `action` es `created`, `unchanged`, `replaced` o `kept`. `kept` (hay un archivo distinto y no se dio `--force`) sale con `1` y no escribe nada.
- Las instrucciones del servidor MCP terminan con una indicación de hacer `describe` del id `method` antes de un trabajo de diseño, construcción, corrección o diagnóstico.
- `catalog build` hacia otra carpeta `--out` copia `method/` junto a `recipes/`.

### Añadido: el bootstrap para Devin

- `centrex bootstrap` acepta `--client <claude|devin>` (por defecto `claude`). `--client devin` escribe la misma indicación en `.devin/skills/centrex-expert/SKILL.md`, para Devin Local y Devin CLI; el comando que nombra para reemplazarse a sí mismo es `centrex bootstrap --client devin --force`. Cualquier otro valor es un error de uso (salida `2`). El archivo escrito para Claude Code no cambia, y el número de formato sigue siendo `1`.
- El resultado de `centrex bootstrap` gana `client` (`"claude"` o `"devin"`).
- La biblioteca exporta `BOOTSTRAP_CLIENTS`, `BootstrapClient` e `isBootstrapClient`; `bootstrapPath`, `bootstrapText` e `installBootstrap` reciben el cliente.
- El núcleo del método le dice al agente experto que le dé a la persona el comando de reemplazo que nombra su bootstrap cuando ese comando lleva `--client`.

### Cambiado: search encuentra más operaciones

- `search` entiende más palabras: `encuesta` por `survey`, `llamar` por `call`, y `do not call`, `no llamar` y `lista de no llamar` por `dnc`. Los grupos están en `catalog/synonyms.json`, como antes.
- Nuevo archivo de datos mantenido a mano, `catalog/search-keywords.json`: `{ "<operationId>": ["extra words", ...] }`, indexado junto con el resumen de esa operación. `postFlowsJobs` ahora responde a "publish flow", "import flow" y "subir flow"; `getConversation` responde a "get conversation participants". `catalog build` y `catalog update` nunca reescriben el archivo, que se copia a otra carpeta `--out`; una carpeta de catálogo sin él funciona como antes.
- El límite por defecto sigue siendo 8 y el motor no cambia. `test/fixtures/search-expectations.json` lista consultas con la operación que cada una debe devolver en los resultados por defecto; una prueba falla cuando una desaparece de ellos.

### Cambiado en la pasada de revisión

- La lista de permitidos de POST de consulta son datos revisados. `catalog/query-post-candidates.json` (nuevo) contiene la salida heurística del generador y se regenera con `catalog build` y `catalog update`; `catalog/query-posts.json` ahora solo se edita a mano, con las secciones `read`, `write` y `readJobs`, y es la única fuente de la clasificación como lectura de las operaciones POST. Un build nunca lo reescribe en su sitio, lo copia con `recipes/` a otra carpeta `--out` e informa en stderr (y en `review` de su resultado JSON) de los candidatos aún sin revisar y de las entradas que nombran operaciones que ya no existen. Las lecturas de tipo trabajo revisadas se movieron allí desde `src/catalog/readJobs.ts`; el export de la biblioteca `READ_JOBS` desaparece.
- 16 operaciones POST que ejecutan, prueban, disparan o exportan algo son ahora operaciones de escritura y necesitan `plan` y `apply`, entre ellas `postIntegrationsActionTest`, `postIntegrationsActionDraftTest`, `postOutboundContactlistExport`, `postOutboundDnclistExport`, `postTelephonySiptracesDownload`, `postConversationsSummariesPreview`, `postWorkforcemanagementHistoricaldataValidate` y `postScriptExport` (`docs/query-post-review.md` lista cada decisión).
- Una escritura POST o PATCH ya no se reintenta tras un 502, 503 o 504, porque Genesys puede haber actuado sobre ella; se sigue reintentando tras un 429. Las lecturas (incluidos los POST de consulta), PUT y DELETE se reintentan tras 502/503/504 como antes.
- `apply` reclama el plan antes que nada: su archivo pasa a `plans/applying/` (se crea en exclusiva y luego se elimina el archivo pendiente), así que dos apply del mismo plan a la vez escriben una sola vez y el otro se rechaza con un `ApplyError` ("being applied"). Una escritura fallida devuelve el plan a `plans/`.
- Los archivos de plan guardan sus parámetros con los valores bajo nombres de campo de secreto ocultos. El resultado del plan lista esas rutas con puntos en `secretFields`; `apply` necesita de nuevo sus valores (`centrex apply <planId> --secrets <json>`, o el nuevo argumento opcional `secrets` de la herramienta MCP `apply`) y rechaza, nombrándolos, cuando falta uno o es desconocido.
- En apply se detecta un cambio en un campo con nombre de secreto que el plan toca: el plan de actualización guarda un resumen SHA-256 de su valor en el archivo de plan (no en el resultado del plan) y un resumen distinto vuelve obsoleto el plan.
- Un plan PUT lista los campos que el cuerpo omite como cambios `{ field, before, removed: true }`, ya que un PUT reemplaza el recurso entero; no se listan los campos de solo lectura ni los que la definición del cuerpo no declara. Esos campos se suman a `touchedFields`, así que un cambio en ellos vuelve obsoleto el plan. `FieldChange.after` no aparece en un campo eliminado.
- `CENTREX_LOGIN_BASE_URL` y `CENTREX_API_BASE_URL` son solo para pruebas y solo se aceptan cuando apuntan a un host de loopback (`localhost`, `127.0.0.1`, `[::1]`); cualquier otro valor es un `ConfigError` antes de cualquier petición. `ExecutorOptions.baseUrls` no cambia.
- `search` y `describe` (y la lista de herramientas del servidor MCP) funcionan sin ninguna variable `GENESYSCLOUD_*`. `createExecutor` ya no lanza un error por credenciales que faltan; el primer `status`, `execute`, `plan` o `apply` lanza el `ConfigError`, antes de cualquier petición.
- `catalog update` (y `catalog build` sin `--public`/`--extended`) descarga los swaggers de `https://api.<GENESYSCLOUD_REGION>/api/v2/docs/swagger[all]` cuando la variable está definida, y de `api.mypurecloud.com` si no. `BuildOptions.region` hace lo mismo para la biblioteca.
- `execute` limita a ahora el `interval` (`start/end`, ISO 8601) del cuerpo de una lectura de analytics (POST de consulta `postAnalytics*` y trabajos de consulta) cuando termina en el futuro, envía el intervalo limitado y lo indica en un nuevo array `notes` del resultado. Un intervalo que empieza en el futuro es un `ExecuteError` antes de cualquier llamada.
- Cada apply añade un registro a `apply-log.jsonl`: un rechazo (plan desconocido o de otra org, caducado, ya aplicado, en aplicación, obsoleto, recurso desaparecido, modo solo lectura, secretos que faltan) añade `{ timestamp, orgId, planId, operationId?, verb?, path?, params?, result: "refused", reason, error }` y no escribe nada. En modo solo lectura, `apply` ahora lee la org (`GET /api/v2/organizations/me`) para encontrar su registro antes de rechazar; sigue sin escribir nada.
- Cuando el GET que lee el estado actual responde 403 o 404 al crear el plan, el plan se crea con `kind: "stateUnknown"`, un `stateNote` que dice por qué y un nuevo `stateError: { operationId, status, code }`; apply escribe sin la comprobación de cambios. Un 404 en el GET de un DELETE sigue siendo un error.
- Las operaciones compuestas de flujos leen los subflujos de un mismo nivel en paralelo, cinco a la vez (el pool de lectura masiva), en lugar de uno tras otro; sus resultados mantienen el orden de las llamadas.
- El tope de 1.000 elementos de `allPages` es un techo: `ExecutorOptions.maxItems` lo fija (1.000 por defecto), un `maxItems` por llamada por encima de él es un `ExecuteError` antes de cualquier llamada, y una lectura limitada en el techo le dice al agente que acote la consulta en lugar de subir `maxItems`.
- El resultado de apply y su registro en el log llevan `confirmed` y, cuando es false, `warnings`: un DELETE cuya relectura sigue devolviendo el recurso, una relectura de confirmación que falló tras una escritura correcta (el resultado ahora vuelve con `state: null` en lugar de un error, y el plan queda aplicado), un recurso creado sin id para releerlo, y una escritura sin GET.
- Los planes caducados se mueven de `plans/` a `plans/expired/` cuando `status`, `plan` o `apply` los encuentran, de modo que `plans/` solo contiene planes que aún se pueden aplicar. Aplicar uno se sigue rechazando por caducado.
- Una cabecera `Retry-After` en formato de fecha HTTP se respeta igual que la de segundos de espera (contada desde el reloj del cliente, incluido el techo de 60 segundos); antes se ignoraba en favor del backoff.
- Los cuerpos PUT y PATCH se validan al crear el plan igual que los cuerpos POST de creación: tipos y enums para ambos, campos obligatorios solo para PUT; una discrepancia es un `PlanError` que nombra cada campo. Un campo de primer nivel que la definición del cuerpo no declara es una nueva entrada `warnings` del plan (formas de actualización y de creación), no un error.
- La búsqueda indexa las descripciones de las operaciones con un peso bajo y da un pequeño impulso a las operaciones compuestas y a las recetas (1,15), así que `search "delete flow"` muestra primero `safe-delete` y `search "delete a queue"` la lista.
- Se renombraron identificadores que llevaban el nombre del proveedor: `GenesysError` es ahora `ApiError` (su `name` en JSON es `"ApiError"`), `GenesysErrorBody` es `ApiErrorBody`, `GenesysErrorContext` es `ApiErrorContext` y el tipo de swagger `GenesysVisibility` es `OperationVisibility`. La clave de swagger `x-genesys-visibility` no cambia.
- El mensaje 403 de una operación que no declara ningún permiso dice "this operation needs no specific permission" (antes decía "endpoint").
- Una escritura encuentra el GET que lee su estado por plantilla de ruta, se llamen como se llamen los parámetros (`Catalog.operationAt`), y lo llama con los valores de ruta de la escritura por posición. Seis operaciones DELETE y PATCH sobre mensajes y participantes de chat ahora crean su plan con su estado leído en lugar de desconocido.
