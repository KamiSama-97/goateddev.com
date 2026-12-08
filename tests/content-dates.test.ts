// ABOUTME: Tests for the build check that keeps the date of a page honest: a page whose text changed must
// ABOUTME: change its date too. Each test writes a small built site to a temp folder.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { checkContentDates, recordContentDates } from "../scripts/content-dates.ts";

const folders: string[] = [];

afterEach(() => {
  for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true });
});

/** A built page that states its date in structured data, as the pages of the site do. */
function page(text: string, updated: string | null, extra = ""): string {
  const data = updated === null ? "" : `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [{ "@type": "Organization", name: "x" }, { "@type": "TechArticle", dateModified: updated }],
  })}</script>`;
  return `<!DOCTYPE html><html><head><title>t</title><meta name="description" content="d">${data}</head><body><header>menu</header><main id="content">${text}${extra}</main><footer>foot</footer></body></html>`;
}

function builtSite(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), "content-dates-"));
  folders.push(root);
  for (const [path, content] of Object.entries(files)) {
    const target = join(root, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
  return root;
}

const recordOf = (files: Record<string, string>) => recordContentDates(builtSite(files), {}).record;

describe("checkContentDates", () => {
  it("finds no problem when nothing changed since the dates were recorded", () => {
    const files = { "centrex/index.html": page("<p>Hello</p>", "2026-12-08") };
    expect(checkContentDates(builtSite(files), recordOf(files))).toEqual([]);
  });

  it("reports a page whose text changed while its date stayed the same", () => {
    const record = recordOf({ "centrex/claude/index.html": page("<p>Hello</p>", "2026-12-08") });
    const root = builtSite({ "centrex/claude/index.html": page("<p>Hello there</p>", "2026-12-08") });
    expect(checkContentDates(root, record)).toEqual([
      '/centrex/claude/: the content changed but its date is still 2026-12-08. Set the day it changed (centrexPageDates in src/centrex-pages.ts), then run "npm run dates"',
    ]);
  });

  it("says where the date of each kind of page is set", () => {
    const pages = {
      "centrex/index.html": "centrex.landingUpdated in src/config.ts",
      "es/centrex/docs/reference/index.html": "centrex.docsDates in src/config.ts",
      "centrex/blog/a-post/index.html": "updated in the front matter of the article",
    };
    for (const [file, where] of Object.entries(pages)) {
      const record = recordOf({ [file]: page("<p>Before</p>", "2026-12-08") });
      const [problem] = checkContentDates(builtSite({ [file]: page("<p>After</p>", "2026-12-08") }), record);
      expect(problem).toContain(`(${where})`);
    }
  });

  it("asks to record a page whose text and date both changed", () => {
    const record = recordOf({ "centrex/index.html": page("<p>Hello</p>", "2026-12-08") });
    const root = builtSite({ "centrex/index.html": page("<p>Hello there</p>", "2026-12-20") });
    expect(checkContentDates(root, record)).toEqual([
      '/centrex/: its content and date changed. Run "npm run dates" to record them',
    ]);
  });

  it("asks to record a dated page that is new", () => {
    const root = builtSite({ "centrex/new/index.html": page("<p>New</p>", "2026-12-20") });
    expect(checkContentDates(root, {})).toEqual(['/centrex/new/: its date is not recorded. Run "npm run dates"']);
  });

  it("asks to drop the record of a page that is gone", () => {
    const record = recordOf({ "centrex/old/index.html": page("<p>Old</p>", "2026-12-08") });
    expect(checkContentDates(builtSite({ "index.html": page("<p>Home</p>", null) }), record)).toEqual([
      '/centrex/old/: recorded but no longer a dated page. Run "npm run dates"',
    ]);
  });

  it("leaves a page without a date alone", () => {
    expect(checkContentDates(builtSite({ "index.html": page("<p>Home</p>", null) }), {})).toEqual([]);
  });

  it("looks only at what a visitor reads: not at markup, menus, scripts or the page frame", () => {
    const record = recordOf({ "centrex/index.html": page("<p>Hello   world</p>", "2026-12-08") });
    const restyled = page(
      '<p class="lead" data-x="1">Hello\n world</p>',
      "2026-12-08",
      '<nav><a href="/other/">A new article</a></nav><script>let a = 1;</script><style>p { color: red; }</style>',
    ).replace("<header>menu</header>", "<header>another menu</header>");
    expect(checkContentDates(builtSite({ "centrex/index.html": restyled }), record)).toEqual([]);
  });
});

describe("recordContentDates", () => {
  it("records the date and a fingerprint of every dated page", () => {
    const { record, problems } = recordContentDates(
      builtSite({
        "centrex/index.html": page("<p>Hello</p>", "2026-12-08"),
        "index.html": page("<p>Home</p>", null),
      }),
      {},
    );
    expect(problems).toEqual([]);
    expect(Object.keys(record)).toEqual(["/centrex/"]);
    expect(record["/centrex/"]).toEqual({ updated: "2026-12-08", fingerprint: expect.stringMatching(/^[0-9a-f]{16}$/) });
  });

  it("refuses to record a page whose text changed while its date stayed the same", () => {
    const before = recordOf({ "centrex/index.html": page("<p>Hello</p>", "2026-12-08") });
    const { record, problems } = recordContentDates(
      builtSite({ "centrex/index.html": page("<p>Hello there</p>", "2026-12-08") }),
      before,
    );
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("the content changed but its date is still 2026-12-08");
    expect(record).toEqual(before);
  });

  it("records a changed page once its date changed, and forgets pages that are gone", () => {
    const before = recordOf({
      "centrex/index.html": page("<p>Hello</p>", "2026-12-08"),
      "centrex/old/index.html": page("<p>Old</p>", "2026-12-08"),
    });
    const { record, problems } = recordContentDates(
      builtSite({ "centrex/index.html": page("<p>Hello there</p>", "2026-12-20") }),
      before,
    );
    expect(problems).toEqual([]);
    expect(Object.keys(record)).toEqual(["/centrex/"]);
    expect(record["/centrex/"]?.updated).toBe("2026-12-20");
    expect(record["/centrex/"]?.fingerprint).not.toBe(before["/centrex/"]?.fingerprint);
  });
});

describe("the build and dates commands", () => {
  const run = (script: string, root: string, datesFile: string) =>
    spawnSync(process.execPath, [script, root, datesFile], { encoding: "utf8" });

  it("records the dates, passes the build, then fails it when the text changes with the same date", () => {
    const datesFile = join(builtSite({}), "content-dates.json");
    const first = builtSite({ "about/index.html": page("<p>Hello</p>", "2026-12-08") });

    expect(run("scripts/check-site.ts", first, datesFile).stderr).toContain("its date is not recorded");
    expect(run("scripts/record-dates.ts", first, datesFile).status).toBe(0);
    expect(Object.keys(JSON.parse(readFileSync(datesFile, "utf8")))).toEqual(["/about/"]);
    expect(run("scripts/check-site.ts", first, datesFile).status).toBe(0);

    const edited = builtSite({ "about/index.html": page("<p>Hello there</p>", "2026-12-08") });
    const check = run("scripts/check-site.ts", edited, datesFile);
    expect(check.status).toBe(1);
    expect(check.stderr).toContain("/about/: the content changed but its date is still 2026-12-08");
    expect(run("scripts/record-dates.ts", edited, datesFile).status).toBe(1);
  });
});
