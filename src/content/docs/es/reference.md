---
title: "Referencia"
description: "Referencia de Centrex: las variables de entorno que lee y la carpeta de salida donde guarda planes, respuestas, archivos de flujos y el registro de apply."
order: 7
headTitle: "Referencia: entorno y carpeta de salida"
source: "docs/reference.md"
---

## Entorno

- `GENESYSCLOUD_REGION`, `GENESYSCLOUD_OAUTHCLIENT_ID`, `GENESYSCLOUD_OAUTHCLIENT_SECRET`: el dominio de la región de la org
  y el cliente OAuth (grant Client Credentials). `search` y `describe` no necesitan ninguna; `status`, `execute`,
  `plan` y `apply` informan de una que falte como `ConfigError` antes de cualquier petición.
- `CENTREX_OUTPUT_DIR`: la carpeta de salida (abajo). `CENTREX_READ_ONLY=1`: rechazar toda escritura.
  `CENTREX_CATALOG_DIR`: una carpeta de catálogo distinta de la del paquete.
- `CENTREX_LOGIN_BASE_URL`, `CENTREX_API_BASE_URL`: sustituciones de los hosts de la región solo para pruebas, para un servidor
  falso local. Se rechazan (`ConfigError`) salvo que apunten a `localhost`, `127.0.0.1` o `[::1]`, para que el secreto
  del cliente y el token nunca puedan enviarse a otro host.

## Carpeta de salida

Todo lo que Centrex guarda está en `~/Centrex` (o `CENTREX_OUTPUT_DIR`), con una subcarpeta privada por org:
`org.json`, `plans/` (planes pendientes; el que un apply está ejecutando queda en `plans/applying/`, los aplicados pasan a
`plans/applied/` y los caducados a `plans/expired/` en cuanto `status`, `plan` o `apply` los encuentran),
`responses/`, `flows/` (archivos de flujos exportados, creada con la primera exportación), `apply-log.jsonl` y, cuando el modelo le ha añadido una línea, `suspects.md` (la lista de sospechosos
local de la org).
Los parámetros y estados del registro de apply se ocultan por nombre de campo de secreto.
