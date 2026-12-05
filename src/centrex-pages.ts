// ABOUTME: Search facts of the Centrex pages that target one query each: title, meta description and the
// ABOUTME: query itself, per language. Both languages use the same slug, under /centrex/ and /es/centrex/.
import { type Lang, localized } from "./i18n.ts";

type SearchFacts = {
  /** The search query the page is built around; the title and the description contain it. */
  query: string;
  title: string;
  description: string;
};

export const centrexPages = {
  "mcp-server": {
    en: {
      query: "Genesys Cloud MCP server",
      title: "Genesys Cloud MCP server for Claude and GitHub Copilot | Centrex",
      description:
        "Centrex is a Genesys Cloud MCP server: Claude, GitHub Copilot and other AI assistants use the whole Platform API through six actions. You approve every write.",
    },
    es: {
      query: "servidor MCP para Genesys Cloud",
      title: "Servidor MCP para Genesys Cloud: Claude, Copilot e IA | Centrex",
      description:
        "Con Centrex, servidor MCP para Genesys Cloud, Claude, GitHub Copilot y otros asistentes de IA usan toda la Platform API con seis acciones. Apruebas cada cambio.",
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
} satisfies Record<string, Record<Lang, SearchFacts>>;

/** The address of a Centrex page in a language: `centrexPagePath("safe-writes", "es")` is `/es/centrex/safe-writes/`. */
export function centrexPagePath(slug: keyof typeof centrexPages, lang: Lang): string {
  return localized(`/centrex/${slug}/`, lang);
}
