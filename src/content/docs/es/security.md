---
title: "Seguridad"
description: "Cómo informar de un problema de seguridad en Centrex y qué hace Centrex con tus credenciales y tus datos."
order: 9
headTitle: "Seguridad de Centrex"
source: "SECURITY.md"
---

## Informar de un problema

No abras una incidencia pública para un problema de seguridad. Usa **Report a vulnerability** en la pestaña Security del
[repositorio público de documentación](https://github.com/KamiSama-97/centrex-genesys-cloud-mcp-server/security); el informe es privado.

Indica qué versión de Centrex usas (`npm ls -g centrex-genesys-cloud-mcp-server`), qué
hiciste y qué pasó. Nunca incluyas un secreto de cliente, un token ni datos de tu org. Sustituye cada identificador
por uno inventado.

## Qué hace Centrex con tus credenciales y tus datos

- Las credenciales se leen solo del entorno (`GENESYSCLOUD_REGION`, `GENESYSCLOUD_OAUTHCLIENT_ID`,
  `GENESYSCLOUD_OAUTHCLIENT_SECRET`). Se envían solo a los hosts de inicio de sesión y de API de esa región.
- Centrex no envía telemetría. Las únicas llamadas fuera de esos dos hosts son las URL de almacenamiento firmadas que la
  propia Platform API devuelve para descargar o subir un archivo de flujo de Architect.
- Lo que Centrex guarda se queda en tu equipo, en `~/Centrex` (o `CENTREX_OUTPUT_DIR`), con una subcarpeta privada por
  org. Los valores de campos con nombre de secreto se ocultan en los planes, en el registro de apply y en las respuestas guardadas.

Los detalles están en [Escribir de forma segura](/es/centrex/docs/writing-safely/) y en [Referencia](/es/centrex/docs/reference/).
