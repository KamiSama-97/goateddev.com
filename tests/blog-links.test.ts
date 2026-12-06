// ABOUTME: Tests for the addresses of the Centrex articles: the list and each article, in both languages,
// ABOUTME: and the date an article shows.
import { describe, expect, it } from "vitest";
import { blogDate, blogPath } from "../src/blog-links.ts";

describe("blogPath", () => {
  it("puts the list of articles at /centrex/blog/ and its Spanish counterpart under /es/", () => {
    expect(blogPath("index", "en")).toBe("/centrex/blog/");
    expect(blogPath("index", "es")).toBe("/es/centrex/blog/");
  });

  it("gives an article the same slug in both languages", () => {
    expect(blogPath("create-queue-with-claude", "en")).toBe("/centrex/blog/create-queue-with-claude/");
    expect(blogPath("create-queue-with-claude", "es")).toBe("/es/centrex/blog/create-queue-with-claude/");
  });
});

describe("blogDate", () => {
  const day = new Date("2026-12-06T00:00:00Z");

  it("writes the day in the reader's language", () => {
    expect(blogDate(day, "en")).toBe("6 December 2026");
    expect(blogDate(day, "es")).toBe("6 de diciembre de 2026");
  });

  it("gives the machine-readable day for the time element", () => {
    expect(blogDate(day, "iso")).toBe("2026-12-06");
  });
});
