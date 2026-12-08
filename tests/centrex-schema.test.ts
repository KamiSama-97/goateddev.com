// ABOUTME: Tests for the structured data (JSON-LD) of the Centrex landing page: what Centrex is, who made
// ABOUTME: it and when, and the questions the page answers, in both languages.
import { describe, expect, it } from "vitest";
import { centrexFaq, centrexPageFaq, centrexPageStructuredData, centrexStructuredData } from "../src/centrex-schema.ts";

type Node = Record<string, unknown>;

function node(lang: "en" | "es", type: string): Node {
  const found = centrexStructuredData(lang)["@graph"].find((entry: Node) => entry["@type"] === type);
  if (found === undefined) throw new Error(`no ${type} in the graph`);
  return found;
}

describe("centrexStructuredData", () => {
  it("is a schema.org graph with the software, its publisher and the questions", () => {
    const data = centrexStructuredData("en");
    expect(data["@context"]).toBe("https://schema.org");
    const types = data["@graph"].map((entry: Node) => entry["@type"]);
    expect(types).toEqual(expect.arrayContaining(["SoftwareApplication", "Organization", "FAQPage"]));
  });

  it("names the software Centrex, at the address of the page in each language", () => {
    expect(node("en", "SoftwareApplication")).toMatchObject({
      name: "Centrex",
      url: "https://goateddev.com/centrex/",
      inLanguage: "en",
    });
    expect(node("es", "SoftwareApplication")).toMatchObject({
      name: "Centrex",
      url: "https://goateddev.com/es/centrex/",
      inLanguage: "es",
    });
  });

  it("describes the software as the meta description of the page does", () => {
    expect(node("en", "SoftwareApplication").description).toMatch(/^Centrex is an MCP server for Genesys Cloud /);
    expect(node("es", "SoftwareApplication").description).toMatch(/^Centrex es un servidor MCP para Genesys Cloud /);
  });

  it("says who made Centrex and when it was released and last updated", () => {
    const software = node("en", "SoftwareApplication");
    expect(software.author).toMatchObject({ "@type": "Person", name: "Alexis Bermúdez" });
    expect(software.datePublished).toBe("2026-12-04");
    expect(software.dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(String(software.dateModified) >= "2026-12-04").toBe(true);
  });

  it("links the publisher to GitHub and LinkedIn and says where to reach it", () => {
    const organization = node("en", "Organization");
    expect(organization.name).toBe("goateddev");
    expect(organization.sameAs).toEqual(
      expect.arrayContaining(["https://github.com/KamiSama-97", "https://www.linkedin.com/in/alexis-bermudez/"]),
    );
    expect(organization.contactPoint).toMatchObject({
      "@type": "ContactPoint",
      url: "https://github.com/KamiSama-97/centrex-docs/issues",
    });
  });

  it("carries the questions of the page, each with its answer", () => {
    const first = { en: "What is Centrex?", es: "¿Qué es Centrex?" };
    for (const lang of ["en", "es"] as const) {
      const questions = node(lang, "FAQPage").mainEntity as Node[];
      expect(questions).toHaveLength(6);
      expect(questions[0]?.name).toBe(first[lang]);
      for (const question of questions) {
        expect(question.name).toMatch(/\?$/);
        expect(question["@type"]).toBe("Question");
        expect(question.acceptedAnswer).toMatchObject({ "@type": "Answer", text: expect.stringMatching(/.{20,}/) });
      }
    }
  });

  it("asks the same number of questions in both languages", () => {
    expect(centrexFaq.es.length).toBe(centrexFaq.en.length);
  });
});

describe("centrexPageStructuredData", () => {
  const slugs = ["mcp-server", "claude", "github-copilot"] as const;
  const pageNode = (slug: (typeof slugs)[number], lang: "en" | "es", type: string): Node => {
    const found = centrexPageStructuredData(slug, lang)["@graph"].find((entry: Node) => entry["@type"] === type);
    if (found === undefined) throw new Error(`no ${type} in the graph of ${slug}`);
    return found;
  };

  it("describes each page as an article about Centrex, at its own address", () => {
    expect(pageNode("mcp-server", "en", "TechArticle")).toMatchObject({
      url: "https://goateddev.com/centrex/mcp-server/",
      inLanguage: "en",
      about: { "@type": "SoftwareApplication", name: "Centrex", url: "https://goateddev.com/centrex/" },
    });
    expect(pageNode("claude", "es", "TechArticle")).toMatchObject({
      url: "https://goateddev.com/es/centrex/claude/",
      inLanguage: "es",
      about: { name: "Centrex", url: "https://goateddev.com/es/centrex/" },
    });
  });

  it("gives each article its headline, author and dates", () => {
    const article = pageNode("mcp-server", "en", "TechArticle");
    expect(article.headline).toBe("Genesys Cloud MCP server for Claude and GitHub Copilot | Centrex");
    expect(article.author).toMatchObject({ "@type": "Person", name: "Alexis Bermúdez" });
    expect(article.datePublished).toBe("2026-12-05");
    expect(pageNode("claude", "en", "TechArticle").datePublished).toBe("2026-12-06");
    expect(pageNode("github-copilot", "en", "TechArticle").datePublished).toBe("2026-12-06");
    expect(String(article.dateModified) >= "2026-12-08").toBe(true);
  });

  it("names the publisher with its profiles and contact on every page", () => {
    for (const slug of slugs) {
      expect(pageNode(slug, "en", "Organization")).toMatchObject({
        name: "goateddev",
        sameAs: expect.arrayContaining(["https://www.linkedin.com/in/alexis-bermudez/"]),
        contactPoint: { url: "https://github.com/KamiSama-97/centrex-docs/issues" },
      });
    }
  });

  it("carries the questions of each page, in both languages", () => {
    for (const slug of slugs) {
      expect(centrexPageFaq[slug].es).toHaveLength(centrexPageFaq[slug].en.length);
      for (const lang of ["en", "es"] as const) {
        const questions = pageNode(slug, lang, "FAQPage").mainEntity as Node[];
        expect(questions.length).toBeGreaterThanOrEqual(4);
        for (const question of questions) {
          expect(question.name).toMatch(/\?$/);
          expect(question.acceptedAnswer).toMatchObject({ "@type": "Answer", text: expect.stringMatching(/.{20,}/) });
        }
      }
    }
  });

  it("answers whether Centrex is a connector on the MCP server page", () => {
    expect(centrexPageFaq["mcp-server"].en.map(([question]) => question).join(" ")).toMatch(/connector/);
    expect(centrexPageFaq["mcp-server"].es.map(([question]) => question).join(" ")).toMatch(/conector/);
  });

  it("places the page under Centrex in its breadcrumb", () => {
    const crumbs = pageNode("claude", "en", "BreadcrumbList").itemListElement as Node[];
    expect(crumbs.map((crumb) => crumb.item)).toEqual([
      "https://goateddev.com/centrex/",
      "https://goateddev.com/centrex/claude/",
    ]);
  });
});
