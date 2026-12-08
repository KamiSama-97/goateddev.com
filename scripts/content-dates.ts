// ABOUTME: Keeps the date of each page honest: a page whose text changed since its date was recorded must
// ABOUTME: change its date too, or the build fails. The record is content-dates.json, written by "npm run dates".
import { createHash } from "node:crypto";
import { type Page, readPages } from "./site-checks.ts";

/** What was last recorded for a page: the day it says it changed, and a fingerprint of its text that day. */
export type DatedPage = { updated: string; fingerprint: string };
/** The record of every dated page, by address: "/centrex/". */
export type ContentDates = Record<string, DatedPage>;

/** The day a page says it last changed: the first dateModified of its structured data. */
function updatedOf(html: string): string | undefined {
  const blocks = html.matchAll(/<script\b[^>]*type\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
  for (const block of blocks) {
    let data: unknown;
    try {
      data = JSON.parse(block[1] ?? "");
    } catch {
      continue; // checkSite reports structured data that does not parse
    }
    const graph = (data as { "@graph"?: unknown })["@graph"];
    for (const node of Array.isArray(graph) ? graph : [data]) {
      const updated = (node as { dateModified?: unknown } | null)?.dateModified;
      if (typeof updated === "string") return updated;
    }
  }
  return undefined;
}

/** A fingerprint of what a visitor reads on the page: the text of its main part, without menus, scripts,
 *  styles or markup, so a change of look or of the list of other pages does not count as a change of content. */
function fingerprintOf(html: string): string {
  const main = /<main\b[^>]*>([\s\S]*)<\/main>/i.exec(html)?.[1] ?? html;
  const text = main
    .replace(/<(script|style|nav)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return createHash("sha256").update(text).digest("hex").slice(0, 16);
}

/** Where the date of a page is set, so the message can say it. */
function whereDateIsSet(url: string): string {
  const english = url.startsWith("/es/") ? url.slice("/es".length) : url;
  if (english === "/centrex/") return "centrex.landingUpdated in src/config.ts";
  if (english.startsWith("/centrex/docs/")) return "centrex.docsDates in src/config.ts";
  if (english === "/centrex/blog/") return "updated in the front matter of the article that changed";
  if (english.startsWith("/centrex/blog/")) return "updated in the front matter of the article";
  return "centrexPageDates in src/centrex-pages.ts";
}

type State = { url: string; now: DatedPage; problem: string | undefined; stale: boolean };

function stateOf(page: Page, updated: string, recorded: ContentDates): State {
  const now = { updated, fingerprint: fingerprintOf(page.html) };
  const before = recorded[page.url];
  let problem: string | undefined;
  let stale = false;
  if (before === undefined) {
    problem = `${page.url}: its date is not recorded. Run "npm run dates"`;
  } else if (before.fingerprint !== now.fingerprint && before.updated === now.updated) {
    stale = true;
    problem = `${page.url}: the content changed but its date is still ${now.updated}. Set the day it changed (${whereDateIsSet(page.url)}), then run "npm run dates"`;
  } else if (before.fingerprint !== now.fingerprint || before.updated !== now.updated) {
    problem = `${page.url}: its content and date changed. Run "npm run dates" to record them`;
  }
  return { url: page.url, now, problem, stale };
}

function datedPages(root: string, recorded: ContentDates): State[] {
  return readPages(root).flatMap((page) => {
    const updated = updatedOf(page.html);
    return updated === undefined ? [] : [stateOf(page, updated, recorded)];
  });
}

/** The pages of the built site whose date does not match the record, each as a line that says what to do. */
export function checkContentDates(root: string, recorded: ContentDates): string[] {
  const pages = datedPages(root, recorded);
  const dated = new Set(pages.map((page) => page.url));
  const gone = Object.keys(recorded)
    .filter((url) => !dated.has(url))
    .map((url) => `${url}: recorded but no longer a dated page. Run "npm run dates"`);
  return [...pages.flatMap((page) => (page.problem === undefined ? [] : [page.problem])), ...gone];
}

/** The record of the built site as it is now. A page whose text changed while its date stayed the same is
 *  not recorded again: it keeps its old entry and is returned as a problem, so the record cannot hide it. */
export function recordContentDates(root: string, recorded: ContentDates): { record: ContentDates; problems: string[] } {
  const record: ContentDates = {};
  const problems: string[] = [];
  for (const page of datedPages(root, recorded)) {
    const before = recorded[page.url];
    if (page.stale && before !== undefined && page.problem !== undefined) {
      record[page.url] = before;
      problems.push(page.problem);
    } else {
      record[page.url] = page.now;
    }
  }
  return { record, problems };
}
