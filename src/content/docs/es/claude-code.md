---
title: "Usar Centrex desde Claude Code (MCP)"
description: "Usa Centrex desde Claude Code como servidor MCP: claude mcp add o .mcp.json, variantes para Windows y npx, y permisos que dejan apply tras un aviso."
order: 3
source: "docs/claude-code.md"
---

`centrex mcp` inicia un servidor MCP sobre stdio con seis herramientas, una por acción: `search`, `describe`,
`execute`, `plan`, `apply` y `status`. La descripción de cada herramienta enseña el flujo seguro (search,
describe, execute para lecturas; plan y luego apply para escrituras), su esquema de entrada refleja las opciones
de la acción y su resultado es el mismo JSON que imprime la CLI. Un error vuelve como error de herramienta cuyo
texto es el `{ "error": { ... } }` de la CLI. Stdout solo lleva mensajes MCP; todo diagnóstico va a stderr. El
servidor arranca sin credenciales, para que el cliente pueda listar sus herramientas; una variable que falta se
informa como el error de la primera llamada a herramienta que necesita Genesys.

Agrégalo con la CLI de Claude Code:

```sh
claude mcp add centrex \
  -e GENESYSCLOUD_REGION=mypurecloud.ie \
  -e GENESYSCLOUD_OAUTHCLIENT_ID=<client id> \
  -e GENESYSCLOUD_OAUTHCLIENT_SECRET=<client secret> \
  -- centrex mcp
```

O en el `.mcp.json` de un proyecto, leyendo las credenciales de tu entorno en lugar de escribirlas en el archivo:

```json
{
  "mcpServers": {
    "centrex": {
      "command": "centrex",
      "args": ["mcp"],
      "env": {
        "GENESYSCLOUD_REGION": "mypurecloud.ie",
        "GENESYSCLOUD_OAUTHCLIENT_ID": "${GENESYSCLOUD_OAUTHCLIENT_ID}",
        "GENESYSCLOUD_OAUTHCLIENT_SECRET": "${GENESYSCLOUD_OAUTHCLIENT_SECRET}"
      }
    }
  }
}
```

En Windows nativo, donde `centrex` es un shim `.cmd` de npm, usa `cmd` como comando y `["/c", "centrex", "mcp"]`
como argumentos.

Sin una instalación global, `npx` descarga Centrex la primera vez: termina el comando con `-- npx -y centrex-genesys-cloud-mcp-server mcp`,
o usa `"command": "npx"` y `"args": ["-y", "centrex-genesys-cloud-mcp-server", "mcp"]` en el archivo (`cmd` y
`["/c", "npx", "-y", "centrex-genesys-cloud-mcp-server", "mcp"]` en Windows nativo).

**Nunca pongas la herramienta `apply` en la lista de permitidos.** Su aviso de permiso es el único momento en que
una persona aprueba una escritura. En Claude Code, las herramientas de solo lectura pueden ir en
`permissions.allow`, pero `mcp__centrex__apply` no, y tampoco el servidor entero (`mcp__centrex` o
`mcp__centrex__*`), que la incluiría:

```json
{
  "permissions": {
    "allow": [
      "mcp__centrex__search",
      "mcp__centrex__describe",
      "mcp__centrex__execute",
      "mcp__centrex__plan",
      "mcp__centrex__status"
    ],
    "ask": ["mcp__centrex__apply"]
  }
}
```
