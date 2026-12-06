// ABOUTME: Addresses of the Centrex articles on this site and how an article's date is written.
// ABOUTME: Kept apart from blog.ts so it loads outside Astro (tests, build scripts).
import { type Lang, localized } from "./i18n.ts";

/** The address of an article, or of the list of articles for the slug "index". */
export function blogPath(slug: string, lang: Lang): string {
  return localized(slug === "index" ? "/centrex/blog/" : `/centrex/blog/${slug}/`, lang);
}

/** An article's day in the reader's language, or as an ISO date ("iso") for a time element. */
export function blogDate(date: Date, format: Lang | "iso"): string {
  if (format === "iso") return date.toISOString().slice(0, 10);
  return date.toLocaleDateString(format === "es" ? "es-ES" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
