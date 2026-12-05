// ABOUTME: The two languages of the site and how an address maps to its other-language counterpart.
// ABOUTME: English lives at the root, Spanish under /es/, with the same path after the prefix.

export type Lang = "en" | "es";

export function langOf(path: string): Lang {
  return path === "/es" || path.startsWith("/es/") ? "es" : "en";
}

export function counterpartOf(path: string): string {
  return langOf(path) === "es" ? path.slice("/es".length) || "/" : `/es${path}`;
}

/** The address of an English path in the given language: `localized("/centrex/", "es")` is `/es/centrex/`. */
export function localized(englishPath: string, lang: Lang): string {
  return lang === "es" ? `/es${englishPath}` : englishPath;
}

export function isCentrexPage(path: string): boolean {
  const english = langOf(path) === "es" ? counterpartOf(path) : path;
  return english.startsWith("/centrex/");
}
