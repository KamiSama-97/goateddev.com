// ABOUTME: Reads and writes the record of the date and text fingerprint of every dated page. The site keeps
// ABOUTME: it in content-dates.json, at the root of the repository, committed with the change it records.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { ContentDates } from "./content-dates.ts";

export function readContentDates(file: string): ContentDates {
  return existsSync(file) ? (JSON.parse(readFileSync(file, "utf8")) as ContentDates) : {};
}

/** Writes the record with its pages in order, so a change shows as a small diff. */
export function writeContentDates(file: string, record: ContentDates): void {
  const sorted = Object.fromEntries(Object.entries(record).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(file, `${JSON.stringify(sorted, null, 2)}\n`);
}
