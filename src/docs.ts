// ABOUTME: The Centrex documentation pages of one language, in menu order, and the route entries built from them.
// ABOUTME: A page's slug is its file name: "index" is /centrex/docs/, "reference" is /centrex/docs/reference/.
import { type CollectionEntry, getCollection } from "astro:content";
import type { Lang } from "./i18n.ts";

export type DocPage = CollectionEntry<"docs">;

function langFolder(page: DocPage): string {
  return page.id.split("/")[0] ?? "";
}

/** The file name of a page without its language folder: "es/reference" is "reference". The loader gives
 * an index file the id of its folder ("es"), so that one is "index". */
export function docSlug(page: DocPage): string {
  return page.id.split("/").slice(1).join("/") || "index";
}

export async function docsIn(lang: Lang): Promise<DocPage[]> {
  const pages = await getCollection("docs", (page) => langFolder(page) === lang);
  return pages.sort((a, b) => a.data.order - b.data.order);
}

/** Route entries for a docs route file: the index page has no slug parameter. */
export async function docRoutes(lang: Lang) {
  const pages = await docsIn(lang);
  return pages.map((page) => {
    const slug = docSlug(page);
    return { params: { slug: slug === "index" ? undefined : slug }, props: { page } };
  });
}
