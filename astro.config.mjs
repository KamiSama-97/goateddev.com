// ABOUTME: Astro configuration of goateddev.com: static output, English at the root, Spanish under /es/.
// ABOUTME: The sitemap lists every page with its other-language alternate.
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://goateddev.com",
  trailingSlash: "always",
  i18n: {
    defaultLocale: "en",
    locales: ["en", "es"],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      i18n: { defaultLocale: "en", locales: { en: "en", es: "es" } },
      filter: (page) => !page.endsWith("/404/"),
    }),
  ],
});
