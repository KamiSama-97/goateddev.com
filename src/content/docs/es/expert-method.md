---
title: "El método del agente experto"
description: "Método del agente experto: el texto del catálogo que guía diseñar, construir, corregir y diagnosticar, el bootstrap por cliente y la lista de sospechosos."
order: 6
source: "docs/expert-method.md"
---

Para trabajo que diseña, construye, corrige o diagnostica algo (no una sola consulta), el modelo sigue el
**método**: un texto que viene en el catálogo, así que siempre tiene la versión del catálogo. Se lee con
`describe` y nunca aparece en `search`:

- `centrex describe method`: el núcleo. Ningún dato de memoria, las fases, cuándo parar y preguntar.
- `centrex describe method:diagnosis`: diagnosticar un incidente, con la lista de sospechosos.
- `centrex describe method:testing`: probar lo que se construyó.

Cada cliente lleva solo un bootstrap, un puntero al método:

- **Claude Code:** ejecuta `centrex bootstrap` en el proyecto. Escribe `.claude/skills/centrex-expert/SKILL.md`,
  unas pocas líneas con el puntero y un número de formato. Si ya hay un archivo distinto, se deja como está y se informa;
  `centrex bootstrap --force` lo sustituye. Cuando el método espera un formato más nuevo, el modelo te dice que vuelvas a ejecutar
  ese comando; nada se reescribe automáticamente.
- **Devin (Local y CLI):** ejecuta `centrex bootstrap --client devin`. Escribe el mismo puntero en
  `.devin/skills/centrex-expert/SKILL.md`, con las mismas reglas; `centrex bootstrap --client devin --force`
  sustituye un archivo distinto. Cada cliente tiene su propio archivo, así que un proyecto que se usa desde los dos ejecuta los dos comandos.
- **GitHub Copilot:** no hay nada que instalar. El servidor MCP envía el mismo puntero en sus instrucciones cuando
  se conecta. Todavía no está verificado si Copilot lo sigue de forma fiable.

La lista de sospechosos tiene dos capas. La lista base viene en `catalog/method/suspects.md` y solo cambia mediante
un cambio revisado. Cada org tiene su propio `suspects.md` en su subcarpeta de la carpeta de salida; el modelo añade una
línea ahí después de que la apruebes, y ese archivo nunca se comparte entre orgs. `describe method:diagnosis` devuelve
las dos, marcadas `base` y `local`, y lee de qué org se trata para encontrar el archivo local; sin credenciales
devuelve la lista base y dice por qué falta la local.
