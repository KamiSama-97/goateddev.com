// ABOUTME: Tests for the structured data (JSON-LD) of the Centrex landing page: what Centrex is, who made
// ABOUTME: it and when, and the questions the page answers, in both languages.
import { describe, expect, it } from "vitest";
import {
  blogIndexStructuredData,
  centrexFaq,
  centrexPageFaq,
  centrexPageStructuredData,
  centrexStructuredData,
  docStructuredData,
  homeStructuredData,
  postStructuredData,
} from "../src/centrex-schema.ts";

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
      url: "https://github.com/KamiSama-97/centrex-genesys-cloud-mcp-server/issues",
    });
  });

  it("carries the questions of the page, each with its answer", () => {
    const first = { en: "What is Centrex?", es: "¿Qué es Centrex?" };
    for (const lang of ["en", "es"] as const) {
      const questions = node(lang, "FAQPage").mainEntity as Node[];
      expect(questions).toHaveLength(7);
      expect(questions[0]?.name).toBe(first[lang]);
      for (const question of questions) {
        expect(question.name).toMatch(/\?$/);
        expect(question["@type"]).toBe("Question");
        expect(question.acceptedAnswer).toMatchObject({ "@type": "Answer", text: expect.stringMatching(/.{20,}/) });
      }
    }
  });

  it("says that Centrex does not work with ChatGPT, on the landing page and the MCP server page", () => {
    for (const faq of [centrexFaq, centrexPageFaq["mcp-server"]]) {
      for (const lang of ["en", "es"] as const) {
        const [, answer] = faq[lang].find(([question]) => question.includes("ChatGPT")) ?? [];
        expect(answer).toMatch(/^No\./);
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
        contactPoint: { url: "https://github.com/KamiSama-97/centrex-genesys-cloud-mcp-server/issues" },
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

const typed = (data: { "@graph": Node[] }, type: string): Node => {
  const found = data["@graph"].find((entry) => entry["@type"] === type);
  if (found === undefined) throw new Error(`no ${type} in the graph`);
  return found;
};
const types = (data: { "@graph": Node[] }) => data["@graph"].map((entry) => entry["@type"]);

describe("the safe writes page", () => {
  it("is an article about Centrex with no questions section", () => {
    const data = centrexPageStructuredData("safe-writes", "en");
    expect(typed(data, "TechArticle")).toMatchObject({
      url: "https://goateddev.com/centrex/safe-writes/",
      datePublished: "2026-12-05",
      author: { name: "Alexis Bermúdez" },
    });
    expect(types(data)).not.toContain("FAQPage");
  });
});

describe("the comparison page", () => {
  it("is an article with the questions it answers, in both languages", () => {
    const data = centrexPageStructuredData("compare", "es");
    expect(typed(data, "TechArticle")).toMatchObject({
      url: "https://goateddev.com/es/centrex/compare/",
      datePublished: "2026-12-08",
      dateModified: "2026-12-08",
    });
    expect(types(data)).toContain("FAQPage");
  });
});

describe("docStructuredData", () => {
  const page = { title: "Writing safely", description: "What plan shows and what apply checks." };

  it("describes a documentation page as an article about Centrex, under the documentation", () => {
    const data = docStructuredData("writing-safely", "es", page);
    expect(typed(data, "TechArticle")).toMatchObject({
      headline: "Writing safely",
      description: "What plan shows and what apply checks.",
      url: "https://goateddev.com/es/centrex/docs/writing-safely/",
      inLanguage: "es",
      author: { name: "Alexis Bermúdez" },
      datePublished: "2026-12-06",
      about: { name: "Centrex" },
    });
    const crumbs = typed(data, "BreadcrumbList").itemListElement as Node[];
    expect(crumbs.map((crumb) => crumb.item)).toEqual([
      "https://goateddev.com/es/centrex/",
      "https://goateddev.com/es/centrex/docs/",
      "https://goateddev.com/es/centrex/docs/writing-safely/",
    ]);
  });

  it("puts the documentation home right under Centrex", () => {
    const crumbs = typed(docStructuredData("index", "en", page), "BreadcrumbList").itemListElement as Node[];
    expect(crumbs.map((crumb) => crumb.item)).toEqual([
      "https://goateddev.com/centrex/",
      "https://goateddev.com/centrex/docs/",
    ]);
  });
});

describe("postStructuredData", () => {
  it("describes an article of the blog with its day and author", () => {
    const data = postStructuredData("create-queue-with-claude", "en", {
      title: "Create a queue",
      description: "How to create a queue by asking Claude.",
      date: new Date("2026-12-06T00:00:00Z"),
    });
    expect(typed(data, "BlogPosting")).toMatchObject({
      headline: "Create a queue",
      url: "https://goateddev.com/centrex/blog/create-queue-with-claude/",
      datePublished: "2026-12-06",
      dateModified: "2026-12-06",
      author: { "@type": "Person", name: "Alexis Bermúdez" },
    });
    const edited = postStructuredData("a-post", "en", {
      title: "A post",
      description: "An article that changed later.",
      date: new Date("2026-12-06T00:00:00Z"),
      updated: new Date("2026-12-20T00:00:00Z"),
    });
    expect(typed(edited, "BlogPosting")).toMatchObject({ datePublished: "2026-12-06", dateModified: "2026-12-20" });
    const crumbs = typed(data, "BreadcrumbList").itemListElement as Node[];
    expect(crumbs).toHaveLength(3);
    expect(crumbs[1]?.item).toBe("https://goateddev.com/centrex/blog/");
  });
});

describe("blogIndexStructuredData", () => {
  it("describes the list of articles as a blog, dated by its first and newest article", () => {
    const data = blogIndexStructuredData("en", {
      title: "Centrex blog",
      description: "Step-by-step articles.",
      dates: [new Date("2026-12-06T00:00:00Z"), new Date("2026-12-20T00:00:00Z")],
    });
    expect(typed(data, "Blog")).toMatchObject({
      name: "Centrex blog",
      url: "https://goateddev.com/centrex/blog/",
      datePublished: "2026-12-06",
      dateModified: "2026-12-20",
      author: { name: "Alexis Bermúdez" },
    });
  });

  it("carries no dates while there are no articles", () => {
    const blog = typed(blogIndexStructuredData("es", { title: "Blog", description: "Artículos.", dates: [] }), "Blog");
    expect(blog).not.toHaveProperty("datePublished");
    expect(blog.url).toBe("https://goateddev.com/es/centrex/blog/");
  });
});

describe("homeStructuredData", () => {
  it("describes the site and who is behind it", () => {
    const data = homeStructuredData("en", "Alexis Bermúdez builds tools.");
    expect(typed(data, "WebSite")).toMatchObject({
      name: "goateddev",
      url: "https://goateddev.com/",
      description: "Alexis Bermúdez builds tools.",
      inLanguage: "en",
    });
    expect(typed(data, "Person")).toMatchObject({ name: "Alexis Bermúdez", jobTitle: "Genesys Cloud consultant" });
    expect(typed(data, "Organization").name).toBe("goateddev");
    expect(typed(homeStructuredData("es", "x"), "WebSite").url).toBe("https://goateddev.com/es/");
  });
});
