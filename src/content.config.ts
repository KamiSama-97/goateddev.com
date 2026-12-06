// ABOUTME: Content collections of the site: the Centrex documentation, one Markdown file per page and language,
// ABOUTME: in src/content/docs/<en|es>/<slug>.md. English is copied from the public docs repository.
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const docs = defineCollection({
  loader: glob({ pattern: "{en,es}/*.md", base: "./src/content/docs" }),
  schema: z.object({
    /** The page's heading. */
    title: z.string(),
    description: z.string().max(160),
    /** Position in the documentation menu. */
    order: z.number(),
    /** The <title> when it should say more than the heading. */
    headTitle: z.string().optional(),
    /** The file of the public docs repository this page is copied from. */
    source: z.string(),
  }),
});

export const collections = { docs };
