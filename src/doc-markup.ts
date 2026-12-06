// ABOUTME: Markdown plugin for the documentation: gives its tables and its bold-led notes the same markup
// ABOUTME: the hand-written guide pages use, so one stylesheet (styles/article.css) dresses both.
import type { HastPluginDefinition } from "satteri";

type Wrapper = Parameters<Parameters<NonNullable<HastPluginDefinition["after"]>>[1]["wrapNode"]>[1];

function box(className: string): Wrapper {
  return { type: "element", tagName: "div", properties: { className: [className] }, children: [] };
}

/** Only top-level blocks change: a table or a note inside a list item stays as it is. */
export const docMarkup: HastPluginDefinition = {
  name: "doc-markup",
  element: {
    filter: ["table", "p"],
    visit(node, ctx) {
      if (ctx.parent(node).type !== "root") return;
      if (node.tagName === "table") {
        ctx.wrapNode(node, box("table-wrap"));
        return;
      }
      // A note is a paragraph that opens with a whole sentence in bold: "**Never allow-list apply.** Its ...".
      const first = node.children[0];
      if (first?.type === "element" && first.tagName === "strong" && ctx.textContent(first).trimEnd().endsWith(".")) {
        ctx.wrapNode(node, box("warning"));
      }
    },
  },
};
