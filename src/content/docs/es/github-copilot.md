---
title: "Usar Centrex desde GitHub Copilot (MCP)"
description: "Usa Centrex desde GitHub Copilot Chat en VS Code, modo Agent: el archivo .vscode/mcp.json, la política MCP para puestos Business y aprobar cada apply."
order: 4
source: "docs/github-copilot.md"
---

GitHub Copilot Chat en VS Code, en modo Agent, usa el mismo servidor MCP que
[Claude Code](/es/centrex/docs/claude-code/). Con el archivo de abajo, la primera vez que arranca el servidor VS Code pide la región,
el ID del cliente y el secreto del cliente, y los guarda en su almacenamiento de secretos, nunca en el archivo.

Esta configuración sigue la documentación de VS Code y GitHub Copilot y todavía se está probando con un Copilot
real.

Con un puesto de Copilot Business o Copilot Enterprise, un administrador de la organización o empresa de GitHub
debe activar primero la política **MCP servers in Copilot**, que está desactivada por defecto; hasta entonces
Copilot no usa ningún servidor MCP.

Instala Centrex (`npm install -g centrex-genesys-cloud-mcp-server`) y pon un `.vscode/mcp.json` en tu proyecto:

```json
{
  "inputs": [
    { "type": "promptString", "id": "genesyscloud-region", "description": "Region domain of the org" },
    { "type": "promptString", "id": "genesyscloud-oauthclient-id", "description": "OAuth client ID" },
    {
      "type": "promptString",
      "id": "genesyscloud-oauthclient-secret",
      "description": "OAuth client secret",
      "password": true
    }
  ],
  "servers": {
    "centrex": {
      "type": "stdio",
      "command": "centrex",
      "args": ["mcp"],
      "env": {
        "GENESYSCLOUD_REGION": "${input:genesyscloud-region}",
        "GENESYSCLOUD_OAUTHCLIENT_ID": "${input:genesyscloud-oauthclient-id}",
        "GENESYSCLOUD_OAUTHCLIENT_SECRET": "${input:genesyscloud-oauthclient-secret}"
      }
    }
  }
}
```

En Windows nativo, donde `centrex` es un shim `.cmd` de npm, usa `"command": "cmd"` y
`"args": ["/c", "centrex", "mcp"]`.

**Aprueba cada `apply` de una llamada en una.** VS Code pregunta antes de cada llamada a herramienta MCP; las
herramientas de solo lectura se pueden permitir para la sesión o siempre, pero `apply` nunca: ni para la sesión,
ni para el proyecto, ni siempre, ni mediante la opción que aprueba todas las herramientas, que lo incluiría. Para
una sesión que solo debe leer, añade `"CENTREX_READ_ONLY": "1"` a `env`.

Otros clientes de Copilot:

- Un cliente que llama a herramientas sin una persona que responda sus avisos, como el agente de código de
  Copilot en GitHub, solo debe recibir Centrex con `CENTREX_READ_ONLY=1`.
- Microsoft 365 Copilot y Copilot Studio solo se conectan a servidores MCP remotos por HTTP. El servidor MCP de
  Centrex solo habla stdio, así que no pueden usarlo.
