// ABOUTME: Addresses of the Centrex documentation pages on this site, in one language, for the other pages to
// ABOUTME: link to. Kept apart from docs.ts so it loads outside Astro (tests, build scripts).
import { type Lang, localized } from "./i18n.ts";

export function docPath(slug: string, lang: Lang): string {
  return localized(slug === "index" ? "/centrex/docs/" : `/centrex/docs/${slug}/`, lang);
}

/** Heading anchors that pages link to; they come from the heading text, so they differ by language. */
const neverAllowListApplyAnchor = {
  en: "never-allow-list-apply",
  es: "nunca-pongas-apply-en-la-lista-de-permitidos",
};

export function docsLinks(lang: Lang) {
  return {
    home: docPath("index", lang),
    writingSafely: docPath("writing-safely", lang),
    neverAllowListApply: `${docPath("writing-safely", lang)}#${neverAllowListApplyAnchor[lang]}`,
    claudeCode: docPath("claude-code", lang),
    githubCopilot: docPath("github-copilot", lang),
    devin: docPath("devin", lang),
  };
}
