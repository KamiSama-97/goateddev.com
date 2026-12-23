// ABOUTME: Tests for the build checks that run on the built site before it is published.
// ABOUTME: Each test writes a small built site to a temp folder and reads the problems found.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { checkSite } from "../scripts/site-checks.ts";

const folders: string[] = [];

afterEach(() => {
  for (const folder of folders.splice(0)) rmSync(folder, { recursive: true, force: true });
});

function page(title: string | null, description: string | null, body = ""): string {
  const titleTag = title === null ? "" : `<title>${title}</title>`;
  const descriptionTag =
    description === null ? "" : `<meta name="description" content="${description}">`;
  return `<!DOCTYPE html><html><head>${titleTag}${descriptionTag}</head><body>${body}</body></html>`;
}

function builtSite(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), "site-checks-"));
  folders.push(root);
  for (const [path, content] of Object.entries(files)) {
    const target = join(root, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
  return root;
}

const centrexWithInstallHeading = page(
  "Centrex",
  "Centrex in English",
  '<h2 id="install">Install</h2><a href="/es/centrex/">ES</a>',
);

const goodSite = {
  "index.html": page("Home", "The home page", '<a href="/centrex/">Centrex</a>'),
  "centrex/index.html": page("Centrex", "Centrex in English", '<a href="/es/centrex/">ES</a>'),
  "es/centrex/index.html": page("Centrex ES", "Centrex en español", '<a href="/centrex/">EN</a>'),
};

describe("checkSite", () => {
  it("finds no problem on a correct site", () => {
    expect(checkSite(builtSite(goodSite))).toEqual([]);
  });

  it("reports structured data that is not valid JSON", () => {
    const broken = '<script type="application/ld+json">{"@type": "Organization",}</script>';
    const fine = '<script type="application/ld+json">{"@type": "Organization"}</script>';
    const root = builtSite({
      ...goodSite,
      "about/index.html": page("About", "About", broken),
      "contact/index.html": page("Contact", "Contact", fine),
    });
    expect(checkSite(root)).toEqual(["/about/: structured data (JSON-LD) is not valid JSON"]);
  });

  it("reports a page without a title", () => {
    const root = builtSite({ ...goodSite, "about/index.html": page(null, "About") });
    expect(checkSite(root)).toEqual(["/about/: missing <title>"]);
  });

  it("reports a page without a meta description, or with an empty one", () => {
    const root = builtSite({
      ...goodSite,
      "about/index.html": page("About", null),
      "contact/index.html": page("Contact", "  "),
    });
    expect(checkSite(root)).toEqual([
      "/about/: missing meta description",
      "/contact/: missing meta description",
    ]);
  });

  it("reads a meta description whatever the order of its attributes", () => {
    const html =
      '<!DOCTYPE html><html><head><title>About</title><meta content="About us" name="description"></head></html>';
    expect(checkSite(builtSite({ ...goodSite, "about/index.html": html }))).toEqual([]);
  });

  it("reports an internal link to a page or file that does not exist", () => {
    const links = [
      '<a href="/centrex/blog/">blog</a>',
      '<a href="https://goateddev.com/missing/">full address</a>',
      '<link rel="alternate" hreflang="es" href="https://goateddev.com/es/about/">',
      '<img src="/missing.png" alt="">',
      '<a href="../nowhere/">relative</a>',
    ].join("");
    const root = builtSite({ ...goodSite, "about/index.html": page("About", "About", links) });
    expect(checkSite(root)).toEqual([
      "/about/: broken internal link /centrex/blog/",
      "/about/: broken internal link https://goateddev.com/missing/",
      "/about/: broken internal link https://goateddev.com/es/about/",
      "/about/: broken internal link /missing.png",
      "/about/: broken internal link ../nowhere/",
    ]);
  });

  it("accepts internal links that resolve, and ignores external ones", () => {
    const links = [
      '<a href="/centrex">no trailing slash</a>',
      '<a href="/centrex/#install">with a fragment</a>',
      '<a href="https://goateddev.com/es/centrex/?ref=1">full address with a query</a>',
      '<a href="../centrex/">relative</a>',
      '<a href="#top">same page</a>',
      '<a href="/llms.txt">file</a>',
      '<a href="https://www.npmjs.com/package/centrex-genesys-cloud-mcp-server">npm</a>',
      '<a href="mailto:someone@example.com">mail</a>',
      '<iframe src="https://www.youtube-nocookie.com/embed/abc"></iframe>',
    ].join("");
    const root = builtSite({
      ...goodSite,
      "centrex/index.html": centrexWithInstallHeading,
      "llms.txt": "# llms",
      "about/index.html": page("About", "About", links),
    });
    expect(checkSite(root)).toEqual([]);
  });

  it("reports a Centrex page that exists in only one language", () => {
    const root = builtSite({
      ...goodSite,
      "centrex/claude/index.html": page("Claude", "Claude guide"),
      "es/centrex/seguridad/index.html": page("Seguridad", "Guía de seguridad"),
    });
    expect(checkSite(root)).toEqual([
      "/centrex/claude/: no Spanish counterpart at /es/centrex/claude/",
      "/es/centrex/seguridad/: no English counterpart at /centrex/seguridad/",
    ]);
  });

  it("reports an internal link to an anchor the target page does not have", () => {
    const links = [
      '<a href="/centrex/#install">exists</a>',
      '<a href="/centrex/#missing">missing</a>',
      '<a href="#here">same page</a>',
      '<a href="#nowhere">same page, missing</a>',
      '<a href="#">top</a>',
    ].join("");
    const root = builtSite({
      ...goodSite,
      "centrex/index.html": centrexWithInstallHeading,
      "about/index.html": page("About", "About", `<h2 id='here'>Here</h2>${links}`),
    });
    expect(checkSite(root)).toEqual([
      "/about/: broken internal link /centrex/#missing",
      "/about/: broken internal link #nowhere",
    ]);
  });

  it("reports two pages that share a title", () => {
    const root = builtSite({ ...goodSite, "about/index.html": page("Centrex", "About") });
    expect(checkSite(root)).toEqual(["/about/: title also used by /centrex/"]);
  });

  it("reports a link with a malformed escape instead of crashing", () => {
    const root = builtSite({ ...goodSite, "about/index.html": page("About", "About", '<a href="/bad%zz/">x</a>') });
    expect(checkSite(root)).toEqual(["/about/: broken internal link /bad%zz/"]);
  });

  it("checks the counterpart of a Centrex file that is not an index page", () => {
    const root = builtSite({
      ...goodSite,
      "centrex/notes.html": page("Notes", "Notes"),
      "centrex/ok.html": page("Ok", "Ok"),
      "es/centrex/ok.html": page("Ok ES", "Ok ES"),
    });
    expect(checkSite(root)).toEqual([
      "/centrex/notes.html: no Spanish counterpart at /es/centrex/notes.html",
    ]);
  });

  it("fails the build command when a problem is found, and passes on a correct site", () => {
    const run = (root: string) =>
      spawnSync(process.execPath, ["scripts/check-site.ts", root], { encoding: "utf8" });
    const broken = run(builtSite({ ...goodSite, "about/index.html": page(null, "About") }));
    expect(broken.status).toBe(1);
    expect(broken.stderr).toContain("/about/: missing <title>");
    expect(run(builtSite(goodSite)).status).toBe(0);
  });

  it("does not ask for counterparts outside the Centrex pages", () => {
    const root = builtSite({ ...goodSite, "about/index.html": page("About", "About") });
    expect(checkSite(root)).toEqual([]);
  });
});
