// ABOUTME: Tests for the structured data (JSON-LD) of the Centrex landing page: what Centrex is, who made
// ABOUTME: it and when, and the questions the page answers, in both languages.
import { describe, expect, it } from "vitest";
import { centrexFaq, centrexStructuredData } from "../src/centrex-schema.ts";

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
