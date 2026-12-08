// ABOUTME: /ai/summary.json: a short machine-readable summary of Centrex, in English, for AI assistants.
// ABOUTME: Built from the same facts as the Centrex landing page, so the two cannot disagree.
import { centrexLanding } from "../../centrex-pages.ts";
import { centrex, site } from "../../config.ts";

export function GET(): Response {
  return Response.json({
    name: "Centrex",
    description: centrexLanding.en.description,
    url: `${site.origin}/centrex/`,
    author: site.owner,
    datePublished: centrex.released,
    dateModified: centrex.landingUpdated,
    languages: ["en", "es"],
    links: {
      documentation: `${site.origin}/centrex/docs/`,
      npm: centrex.npm,
      issues: centrex.issues,
      llms: `${site.origin}/llms.txt`,
    },
  });
}
