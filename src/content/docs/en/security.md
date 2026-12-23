---
title: "Security"
description: "How to report a security problem in Centrex, and what Centrex does with your credentials and data."
order: 9
headTitle: "Security of Centrex"
source: "SECURITY.md"
---

## Reporting a problem

Do not open a public issue for a security problem. Use **Report a vulnerability** in the Security tab of the
[public documentation repository](https://github.com/KamiSama-97/centrex-genesys-cloud-mcp-server/security); the report is private.

Say which version of Centrex you use (`npm ls -g centrex-genesys-cloud-mcp-server`), what you
did and what happened. Never include a client secret, a token or data of your org. Replace every identifier
with a made-up one.

## What Centrex does with your credentials and data

- Credentials are read only from the environment (`GENESYSCLOUD_REGION`, `GENESYSCLOUD_OAUTHCLIENT_ID`,
  `GENESYSCLOUD_OAUTHCLIENT_SECRET`). They are sent only to the login and API hosts of that region.
- Centrex sends no telemetry. The only calls outside those two hosts are the signed storage URLs that the
  Platform API itself returns to download or upload an Architect flow file.
- What Centrex saves stays on your machine, in `~/Centrex` (or `CENTREX_OUTPUT_DIR`), one private subfolder per
  org. Values under secret field names are redacted in plans, in the apply log and in saved responses.

The details are in [Writing safely](/centrex/docs/writing-safely/) and [Reference](/centrex/docs/reference/).
