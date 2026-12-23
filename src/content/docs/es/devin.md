---
title: "Usar Centrex desde Devin (CLI o MCP)"
description: "Usa Centrex desde Devin Local y Devin CLI: la configuración MCP, dónde va el secreto y la regla ask que deja apply tras un aviso."
order: 5
source: "docs/devin.md"
---

Devin Local (el agente local de Devin Desktop) y Devin CLI comparten un formato de configuración. Ambos corren en
tu equipo, preguntan antes de una llamada a herramienta y leen skills, así que usan Centrex como lo hace Claude
Code: mediante el comando `centrex` en la terminal, mediante el servidor MCP o ambos. Lo que sigue viene de la
documentación de Devin y todavía no está verificado con un Devin real.

Para el servidor MCP, añade Centrex a `.devin/mcp_config.local.json` en el proyecto (un archivo pensado para
quedar fuera del control de versiones) o al `mcp_config.json` del usuario:

```json
{
  "mcpServers": {
    "centrex": {
      "command": "centrex",
      "args": ["mcp"],
      "env": {
        "GENESYSCLOUD_REGION": "mypurecloud.ie",
        "GENESYSCLOUD_OAUTHCLIENT_ID": "<client id>",
        "GENESYSCLOUD_OAUTHCLIENT_SECRET": "<client secret>"
      }
    }
  }
}
```

Esto necesita Centrex instalado (`npm install -g centrex-genesys-cloud-mcp-server`). En Windows nativo usa `"command": "cmd"` y
`"args": ["/c", "centrex", "mcp"]`.

La documentación de Devin no dice que los valores de `env` se puedan leer de tu entorno, así que, hasta que la
prueba diga lo contrario, el secreto se escribe en ese archivo: mantenlo local y nunca lo pongas en
`.devin/mcp_config.json`, que se comparte mediante el control de versiones.

**Haz que `apply` siempre pregunte.** Devin pregunta antes de una llamada a herramienta MCP por defecto y ofrece
recordar la respuesta; una regla `ask` mantiene la pregunta para `apply` sea lo que sea lo recordado. Ponla en el
`.devin/config.json` de cada proyecto donde Devin use Centrex:

```json
{
  "permissions": {
    "ask": ["mcp__centrex__apply", "Exec(centrex apply)", "Exec(centrex.cmd apply)"]
  }
}
```

- Nunca respondas al aviso de `apply` con una opción que lo recuerde (para la sesión, para el proyecto, siempre
  o para el servidor entero), y nunca pongas `apply` ni `mcp__centrex__*` en `allow`.
- No uses el modo **Bypass Permissions** con Centrex. Aprueba toda llamada a herramienta; la documentación de
  Devin solo promete que sobreviven a él las reglas que impone un administrador de la organización.
- Un `centrex apply` iniciado de otra forma (`node .../main.js apply`) no coincide con las reglas `Exec` de
  arriba. Devin pregunta antes de un comando de shell por defecto; tampoco recuerdes esa respuesta.
- Un Devin sin una persona que responda sus avisos (sesiones en la nube, sesiones en sandbox en modo Autonomous)
  solo debe recibir Centrex con `CENTREX_READ_ONLY=1`.
