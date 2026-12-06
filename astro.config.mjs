// ABOUTME: Astro configuration of goateddev.com: static output, English at the root, Spanish under /es/.
// ABOUTME: The sitemap lists every page with its other-language alternate.
import { satteri } from "@astrojs/markdown-satteri";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import { docMarkup } from "./src/doc-markup.ts";

export default defineConfig({
  site: "https://goateddev.com",
  trailingSlash: "always",
  i18n: {
    defaultLocale: "en",
    locales: ["en", "es"],
    routing: { prefixDefaultLocale: false },
  },
  markdown: { processor: satteri({ hastPlugins: [docMarkup] }) },
  integrations: [
    sitemap({
      i18n: { defaultLocale: "en", locales: { en: "en", es: "es" } },
      filter: (page) => !page.endsWith("/404/"),
    }),
  ],
});
