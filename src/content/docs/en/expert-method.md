---
title: "The method of the expert agent"
description: "The method of the expert agent: the catalog text that guides design, build, fix and diagnosis work, the bootstrap of each client and the suspects list."
order: 6
source: "docs/expert-method.md"
---

For work that designs, builds, fixes or diagnoses something (not a single lookup), the model follows the
**method**: a text that ships in the catalog, so it always has the catalog's version. It is read through
`describe` and never appears in `search`:

- `centrex describe method`: the core. No fact from memory, the phases, when to stop and ask.
- `centrex describe method:diagnosis`: diagnosing an incident, with the suspects list.
- `centrex describe method:testing`: testing what was built.

Each client carries only a bootstrap, a pointer to the method:

- **Claude Code:** run `centrex bootstrap` in the project. It writes `.claude/skills/centrex-expert/SKILL.md`,
  a few lines with the pointer and a format number. A different file already there is left alone and reported;
  `centrex bootstrap --force` replaces it. When the method expects a newer format, the model tells you to run
  that command again; nothing is rewritten automatically.
- **Devin (Local and CLI):** run `centrex bootstrap --client devin`. It writes the same pointer to
  `.devin/skills/centrex-expert/SKILL.md`, with the same rules; `centrex bootstrap --client devin --force`
  replaces a different file. Each client has its own file, so a project used from both runs both commands.
- **GitHub Copilot:** nothing to install. The MCP server sends the same pointer in its instructions when it
  connects. Whether Copilot follows it reliably is not verified yet.

The suspects list has two layers. The base list ships in `catalog/method/suspects.md` and changes only through
a reviewed change. Each org has its own `suspects.md` in its subfolder of the output folder; the model appends a
line there after you approve it, and that file is never shared between orgs. `describe method:diagnosis` returns
both, marked `base` and `local`, and reads which org this is to find the local file; without credentials it
returns the base list and says why the local one is missing.

