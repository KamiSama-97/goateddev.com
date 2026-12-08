// ABOUTME: Content collections of the site: the Centrex documentation and the Centrex articles, one Markdown
// ABOUTME: file per page and language, in src/content/<docs|blog>/<en|es>/<slug>.md.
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

/** Centrex articles, in src/content/blog/<en|es>/<slug>.md, with the same slug in both languages. */
const blog = defineCollection({
  loader: glob({ pattern: "{en,es}/*.md", base: "./src/content/blog" }),
  schema: z.object({
    /** The article's heading. */
    title: z.string(),
    description: z.string().max(160),
    /** The day it was published; articles are listed newest first. */
    date: z.coerce.date(),
    /** The day its content last changed, when that is after the day it was published. */
    updated: z.coerce.date().optional(),
    /** The <title> when it should say more than the heading. */
    headTitle: z.string().max(70).optional(),
  }),
});

export const collections = { docs, blog };
