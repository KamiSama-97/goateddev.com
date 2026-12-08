// ABOUTME: Checks on the built site: every page has its own title and a meta description, no internal link is
// ABOUTME: broken, its structured data is valid JSON, and every Centrex page exists in English and Spanish.
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { site } from "../src/config.ts";
import { counterpartOf, isCentrexPage, langOf } from "../src/i18n.ts";

export type Page = { url: string; html: string };

function listFiles(folder: string): string[] {
  const root = resolve(folder);
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(root.length).replaceAll("\\", "/"));
}

function pageUrl(file: string): string {
  return file.endsWith("/index.html") ? file.slice(0, -"index.html".length) : file;
}

export function readPages(root: string): Page[] {
  return listFiles(root)
    .filter((file) => file.endsWith(".html"))
    .sort()
    .map((file) => ({ url: pageUrl(file), html: readFileSync(join(root, file), "utf8") }));
}

function titleOf(html: string): string {
  return /<title>([^<]*)<\/title>/i.exec(html)?.[1]?.trim() ?? "";
}

function tagsNamed(html: string, name: string): Map<string, string>[] {
  const tags = html.matchAll(new RegExp(`<${name}\\b([^>]*)>`, "gi"));
  return [...tags].map((tag) => {
    const attributes = new Map<string, string>();
    for (const attribute of (tag[1] ?? "").matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) {
      attributes.set((attribute[1] ?? "").toLowerCase(), attribute[2] ?? attribute[3] ?? "");
    }
    return attributes;
  });
}

function descriptionOf(html: string): string {
  const meta = tagsNamed(html, "meta").find((tag) => tag.get("name") === "description");
  return meta?.get("content")?.trim() ?? "";
}

function linksOf(html: string): string[] {
  return tagsNamed(html, "(?:a|link|img|script|iframe|source)")
    .map((tag) => tag.get("href") ?? tag.get("src"))
    .filter((link): link is string => link !== undefined);
}

/** Whether every JSON-LD block of the page parses; search engines drop a block that does not. */
function structuredDataParses(html: string): boolean {
  const blocks = html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
  for (const block of blocks) {
    try {
      JSON.parse(block[1] ?? "");
    } catch {
      return false;
    }
  }
  return true;
}

function fileOf(url: string): string {
  return url.endsWith("/") ? `${url}index.html` : url;
}

function idsOf(html: string): Set<string> {
  return new Set([...html.matchAll(/\sid\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)].map((m) => m[1] ?? m[2] ?? ""));
}

/** Whether an internal link leads to a file of the site and, when it names an anchor, to an element with that id. */
/** `ids` holds the element ids of each HTML file; a link into another kind of file is not checked for its anchor. */
function resolves(link: string, page: Page, files: Set<string>, ids: Map<string, Set<string>>): boolean {
  const target = new URL(link, site.origin + page.url);
  if (target.origin !== site.origin) return true;
  let path: string;
  let anchor: string;
  try {
    path = decodeURIComponent(target.pathname);
    anchor = decodeURIComponent(target.hash.slice(1));
  } catch {
    return false;
  }
  const candidates = path.endsWith("/")
    ? [fileOf(path)]
    : [path, `${path}/index.html`, `${path}.html`];
  const file = candidates.find((candidate) => files.has(candidate));
  if (file === undefined) return false;
  // An empty fragment and "#top" scroll to the top of any page (HTML standard).
  if (anchor === "" || anchor.toLowerCase() === "top") return true;
  const targetIds = ids.get(file);
  return targetIds === undefined || targetIds.has(anchor);
}

function pagesByTitle(pages: Page[]): Map<string, string[]> {
  const byTitle = new Map<string, string[]>();
  for (const page of pages) {
    const title = titleOf(page.html);
    if (title !== "") byTitle.set(title, [...(byTitle.get(title) ?? []), page.url]);
  }
  return byTitle;
}

export function checkSite(root: string): string[] {
  const problems: string[] = [];
  const files = new Set(listFiles(root));
  const pages = readPages(root);
  const byTitle = pagesByTitle(pages);
  const ids = new Map(pages.map((page) => [fileOf(page.url), idsOf(page.html)]));
  for (const page of pages) {
    const title = titleOf(page.html);
    if (title === "") problems.push(`${page.url}: missing <title>`);
    const [first, ...others] = byTitle.get(title) ?? [];
    if (first === page.url && others.length > 0) {
      problems.push(`${page.url}: title also used by ${others.join(", ")}`);
    }
    if (descriptionOf(page.html) === "") problems.push(`${page.url}: missing meta description`);
    if (!structuredDataParses(page.html)) problems.push(`${page.url}: structured data (JSON-LD) is not valid JSON`);
    for (const link of linksOf(page.html)) {
      if (!resolves(link, page, files, ids)) {
        problems.push(`${page.url}: broken internal link ${link}`);
      }
    }
    if (isCentrexPage(page.url)) {
      const counterpart = counterpartOf(page.url);
      if (!files.has(fileOf(counterpart))) {
        const language = langOf(counterpart) === "es" ? "Spanish" : "English";
        problems.push(`${page.url}: no ${language} counterpart at ${counterpart}`);
      }
    }
  }
  return problems;
}
