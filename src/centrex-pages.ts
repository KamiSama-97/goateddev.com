// ABOUTME: Search facts of the Centrex pages that target one query each: title, meta description and the
// ABOUTME: query itself, per language. Both languages use the same slug, under /centrex/ and /es/centrex/.
import { type Lang, localized } from "./i18n.ts";

type SearchFacts = {
  /** The search query the page is built around; the title and the description contain it. */
  query: string;
  title: string;
  description: string;
};

/** Title and meta description of the landing page, /centrex/. The title opens with the name, set apart by a bar. */
export const centrexLanding = {
  en: {
    title: "Centrex | Genesys Cloud MCP Server for Claude and Copilot",
    description:
      "Centrex is an MCP server for Genesys Cloud that lets Claude, GitHub Copilot and other AI assistants read your org and change it safely. Install in two commands.",
  },
  es: {
    title: "Centrex | Servidor MCP para Genesys Cloud: Claude, Copilot e IA",
    description:
      "Centrex es un servidor MCP para Genesys Cloud que deja a Claude, Copilot y otras IA leer tu org y cambiarla con seguridad. Se instala con dos comandos.",
  },
} satisfies Record<Lang, { title: string; description: string }>;

export const centrexPages = {
  "mcp-server": {
    en: {
      query: "what is an MCP server for Genesys Cloud",
      title: "What is an MCP server for Genesys Cloud? | Centrex",
      description:
        "What is an MCP server for Genesys Cloud? How it connects Claude or GitHub Copilot to your org, what it can read and change, and how to install one.",
    },
    es: {
      query: "qué es un servidor MCP para Genesys Cloud",
      title: "Qué es un servidor MCP para Genesys Cloud (IA) | Centrex",
      description:
        "Qué es un servidor MCP para Genesys Cloud: cómo conecta la IA (Claude o GitHub Copilot) con tu org, qué puede leer y cambiar, y cómo instalarlo.",
    },
  },
  "safe-writes": {
    en: {
      query: "safe writes in Genesys Cloud",
      title: "Safe writes in Genesys Cloud with AI: plan, approve, apply | Centrex",
      description:
        "Safe writes in Genesys Cloud with an AI assistant: every change is a plan you see and approve, re-checked before it writes, then verified and logged.",
    },
    es: {
      query: "escrituras seguras en Genesys Cloud",
      title: "Escrituras seguras en Genesys Cloud con IA: plan y apply | Centrex",
      description:
        "Escrituras seguras en Genesys Cloud con un asistente de IA: cada cambio es un plan que ves y apruebas, se revisa antes de escribir, se verifica y se registra.",
    },
  },
  claude: {
    en: {
      query: "Genesys Cloud Claude",
      title: "Genesys Cloud Claude: how to connect them with MCP | Centrex",
      description:
        "Genesys Cloud Claude setup with MCP, step by step: install Centrex, add it to Claude Code, read your org and approve every write before it happens.",
    },
    es: {
      query: "conectar Claude a Genesys Cloud",
      title: "Conectar Claude a Genesys Cloud: guía MCP con IA | Centrex",
      description:
        "Cómo conectar Claude a Genesys Cloud paso a paso: instala Centrex, añádelo a Claude Code como servidor MCP, lee tu org y aprueba cada escritura antes.",
    },
  },
  "github-copilot": {
    en: {
      query: "GitHub Copilot Genesys Cloud",
      title: "GitHub Copilot Genesys Cloud setup in VS Code with MCP | Centrex",
      description:
        "GitHub Copilot Genesys Cloud setup, step by step: install Centrex, add it to VS Code as an MCP server, read your org from Copilot Chat and approve every write.",
    },
    es: {
      query: "GitHub Copilot con Genesys Cloud",
      title: "GitHub Copilot con Genesys Cloud: guía de IA en VS Code | Centrex",
      description:
        "Usa GitHub Copilot con Genesys Cloud en VS Code: instala Centrex, añádelo como servidor MCP, lee tu org desde Copilot Chat y aprueba cada escritura.",
    },
  },
  compare: {
    en: {
      query: "Genesys Cloud MCP servers compared",
      title: "Genesys Cloud MCP servers compared: which one fits you | Centrex",
      description:
        "Genesys Cloud MCP servers compared from their public pages: what each covers, whether it writes, where it runs, which AI clients it works with, and its price.",
    },
    es: {
      query: "servidores MCP para Genesys Cloud",
      title: "Servidores MCP para Genesys Cloud: comparativa para IA | Centrex",
      description:
        "Comparativa de servidores MCP para Genesys Cloud según sus páginas públicas: qué cubre cada uno, si escribe, dónde corre, con qué IA funciona y su precio.",
    },
  },
} satisfies Record<string, Record<Lang, SearchFacts>>;

/** The day each search page first went out and the day it last changed what it says. Set `updated` again with
 *  every change to the content of the page: the page shows both dates and its structured data carries them. */
export const centrexPageDates = {
  "mcp-server": { published: "2026-12-05", updated: "2026-12-23" },
  "safe-writes": { published: "2026-12-05", updated: "2026-12-23" },
  claude: { published: "2026-12-06", updated: "2026-12-23" },
  "github-copilot": { published: "2026-12-06", updated: "2026-12-23" },
  compare: { published: "2026-12-08", updated: "2026-12-08" },
} satisfies Record<keyof typeof centrexPages, { published: string; updated: string }>;

/** The address of a Centrex page in a language: `centrexPagePath("safe-writes", "es")` is `/es/centrex/safe-writes/`. */
export function centrexPagePath(slug: keyof typeof centrexPages, lang: Lang): string {
  return localized(`/centrex/${slug}/`, lang);
}
