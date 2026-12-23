// ABOUTME: Tests for the search facts of the Centrex pages: each title and meta description carries the
// ABOUTME: query the page targets, in both languages, within the lengths search engines show.
import { describe, expect, it } from "vitest";
import { centrexLanding, centrexPages } from "../src/centrex-pages.ts";

const languages = ["en", "es"] as const;

describe("centrexLanding", () => {
  it("opens the title with the name Centrex, set apart so it reads as the brand", () => {
    expect(centrexLanding.en.title).toMatch(/^Centrex \| /);
    expect(centrexLanding.es.title).toMatch(/^Centrex \| /);
  });

  it("keeps the title within what search results show", () => {
    for (const lang of languages) expect(centrexLanding[lang].title.length).toBeLessThanOrEqual(70);
  });
});

describe("centrexPages", () => {
  it("has the MCP server, safe writes, Claude, GitHub Copilot and comparison pages", () => {
    expect(Object.keys(centrexPages).sort()).toEqual(["claude", "compare", "github-copilot", "mcp-server", "safe-writes"]);
  });

  it("targets the comparison query with the comparison page", () => {
    expect(centrexPages.compare.en.query).toBe("Genesys Cloud MCP servers compared");
    expect(centrexPages.compare.es.query).toBe("servidores MCP para Genesys Cloud");
  });

  it("targets the client queries with the guides", () => {
    expect(centrexPages.claude.en.query).toBe("Genesys Cloud Claude");
    expect(centrexPages["github-copilot"].en.query).toBe("GitHub Copilot Genesys Cloud");
  });

  it("leaves the main search query to the landing page, so the MCP server page explains the term", () => {
    expect(centrexLanding.en.title).toContain("Genesys Cloud MCP Server");
    expect(centrexLanding.es.title).toContain("MCP para Genesys Cloud");
    expect(centrexPages["mcp-server"].en.query).toBe("what is an MCP server for Genesys Cloud");
  });

  for (const [slug, page] of Object.entries(centrexPages)) {
    for (const lang of languages) {
      it(`puts the target query in the title and description of ${slug} (${lang})`, () => {
        const { title, description, query } = page[lang];
        expect(title.toLowerCase()).toContain(query.toLowerCase());
        expect(description.toLowerCase()).toContain(query.toLowerCase());
      });

      it(`keeps the title and description of ${slug} (${lang}) within what search results show`, () => {
        const { title, description } = page[lang];
        expect(title.length).toBeLessThanOrEqual(70);
        expect(description.length).toBeLessThanOrEqual(160);
      });
    }
  }

  it("gives the Spanish pages \"IA\" in their titles", () => {
    for (const page of Object.values(centrexPages)) expect(page.es.title).toMatch(/\bIA\b/);
  });
});
