// ABOUTME: Tests of the documentation Markdown plugin, run through the real Markdown processor: which blocks
// ABOUTME: it wraps and which it leaves alone.
import { markdownToHtml } from "satteri";
import { expect, test } from "vitest";
import { docMarkup } from "../src/doc-markup.ts";

async function html(markdown: string): Promise<string> {
  return (await markdownToHtml(markdown, { hastPlugins: [docMarkup] })).html;
}

test("a table is wrapped so it can scroll inside a card", async () => {
  expect(await html("| a | b |\n|---|---|\n| 1 | 2 |")).toMatch(/^<div class="table-wrap"><table>[^]*<\/table><\/div>\s*$/);
});

test("a paragraph that opens with a bold sentence becomes a warning", async () => {
  expect(await html("**Never allow-list the `apply` tool.** Its prompt is the approval.")).toMatch(
    /^<div class="warning"><p><strong>Never allow-list the <code>apply<\/code> tool\.<\/strong> Its prompt is the approval\.<\/p><\/div>\s*$/,
  );
});

test("a bold label and bold in the middle of a paragraph stay plain paragraphs", async () => {
  expect(await html("**Website:** goateddev.com")).not.toContain("warning");
  expect(await html("The **method.** ships in the catalog.")).not.toContain("warning");
});

test("a bold sentence inside a list item stays as it is", async () => {
  expect(await html("- **No write without a plan.** `execute` refuses writes.\n\n- Second.")).not.toContain("warning");
});
